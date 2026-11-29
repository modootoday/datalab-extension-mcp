import { mkdir, mkdtemp, rm, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { homedir } from "node:os";
import { createServer, type AddressInfo } from "node:net";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { runDaemon } from "../src/daemon.js";
import { logDir } from "../src/log-file.js";
import { writeApprovedApps } from "../src/pairing/index.js";
import { REQUIRED_BROWSER_CAPABILITIES } from "@modootoday/datalab-extension-app-mcp-core";

const TEST_APP = "TestApp";

/**
 * Booting the daemon writes to a directory. Left unnamed that is the
 * operator's own, so a test that boots one reads and writes real state and
 * what it finds there depends on the machine it runs on.
 */
const ENV = {
  DATALAB_MCP_EXTENSION_ID: "a".repeat(32),
  DATALAB_MCP_PORT: "",
};

/**
 * A port of its own per test: the daemon takes it as a singleton lock. A fixed
 * number may already be held by any outgoing connection on a busy host; one
 * the kernel just handed out is free.
 */
async function freePort(): Promise<string> {
  const probe = createServer();
  await new Promise<void>((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const { port } = probe.address() as AddressInfo;
  await new Promise<void>((resolve) => probe.close(() => resolve()));
  return String(port);
}

beforeEach(async () => {
  ENV.DATALAB_MCP_PORT = await freePort();
});
let running: { http: { close: () => Promise<void> } } | null = null;
let home = "";

/**
 * Resolves once the daemon holds its port: the bind completes after runDaemon
 * returns, and under load a fetch sent at once is refused.
 */
async function start(
  env: typeof ENV,
  deps: Omit<NonNullable<Parameters<typeof runDaemon>[1]>, "log" | "exit">,
): Promise<NonNullable<ReturnType<typeof runDaemon>>> {
  let listening = (): void => {};
  let taken = (): void => {};
  const ready = new Promise<void>((resolve, reject) => {
    listening = resolve;
    taken = () => reject(new Error(`port ${env.DATALAB_MCP_PORT} is taken`));
  });
  const daemon = runDaemon(env, {
    ...deps,
    log: (line: string) => {
      if (line.startsWith("listening on")) listening();
    },
    exit: taken,
  });
  expect(daemon).not.toBeNull();
  await ready;
  return daemon!;
}

afterEach(async () => {
  await running?.http.close();
  running = null;
  if (home) await rm(home, { recursive: true, force: true });
  home = "";
});

describe("데몬이 자기 상태를 두는 곳", () => {
  it("준 홈 아래에만 쓴다", async () => {
    home = await mkdtemp(join(tmpdir(), "daemon-home-"));
    writeApprovedApps(
      [{ name: TEST_APP, approvedAt: new Date(0).toISOString() }],
      home,
    );
    running = await start(ENV, { home });

    // The root is chosen lazily, so booting alone proves nothing about it.
    // Only a real write says which directory the daemon actually picked.
    const res = await fetch(`http://127.0.0.1:${ENV.DATALAB_MCP_PORT}/mcp`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-datalab-mcp-app": TEST_APP,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "media_stage_begin",
          arguments: {
            blogId: "b",
            runId: "r",
            slot: "s",
            actionId: "a",
            fence: 1,
            jobId: "j",
            declaredBytes: 4,
          },
        },
      }),
    });
    expect(res.status).toBe(200);
    expect(await readdir(join(home, ".datalab-mcp", "media"))).toContain(
      "ledger",
    );
  });

  // A seam that silently changed the default would move every operator's
  // state on upgrade, and nothing else in this suite would notice.
  it("주지 않으면 오늘과 같은 경로다", () => {
    expect(logDir()).toBe(join(homedir(), ".datalab-mcp"));
  });
});

/**
 * Each browser profile pairs with a key of its own. This boots the real daemon
 * and asks what the credential model turns on: do two profiles get two
 * sessions, and does a bound profile refuse a key that is not its own.
 */
describe("프로필마다 자기 키로 붙는가", () => {
  // A port of its own: the singleton lock is held for the life of a daemon, and
  // reusing the one above would make this read as a boot that failed.
  const ATTACH_ENV = { ...ENV };
  beforeEach(async () => {
    ATTACH_ENV.DATALAB_MCP_PORT = await freePort();
  });

  const KEY_A = "t".repeat(64);
  const KEY_B = "u".repeat(64);

  const hello = (
    key: string,
    browserId: string,
    browserLabel?: string,
  ): string =>
    JSON.stringify({
      t: "hello",
      protocolVersions: [1],
      extensionVersion: "1.1.32",
      token: key,
      extensionId: ENV.DATALAB_MCP_EXTENSION_ID,
      browserId,
      ...(browserLabel === undefined ? {} : { browserLabel }),
      capabilities: [...REQUIRED_BROWSER_CAPABILITIES],
    });

  const shake = async (
    key: string,
    browserId: string,
    browserLabel?: string,
  ): Promise<{ t: string; sessionId?: string; reason?: string }> =>
    fetch(`http://127.0.0.1:${ATTACH_ENV.DATALAB_MCP_PORT}/bridge/hello`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: hello(key, browserId, browserLabel),
    }).then(
      (res) =>
        res.json() as Promise<{
          t: string;
          sessionId?: string;
          reason?: string;
        }>,
    );

  const openStream = async (
    key: string,
    sessionId: string,
  ): Promise<Response> =>
    fetch(
      `http://127.0.0.1:${ATTACH_ENV.DATALAB_MCP_PORT}/bridge/events?session=${sessionId}`,
      {
        headers: {
          origin: `chrome-extension://${ENV.DATALAB_MCP_EXTENSION_ID}`,
          authorization: `Bearer ${key}`,
        },
      },
    );

  const boot = async (): Promise<void> => {
    home = await mkdtemp(join(tmpdir(), "daemon-attach-"));
    await mkdir(join(home, ".datalab-mcp"), { recursive: true });
    writeApprovedApps(
      [{ name: TEST_APP, approvedAt: new Date(0).toISOString() }],
      home,
    );
    running = await start(ATTACH_ENV, {
      home,
      // The HTTP client holds a stream until something is written to it, so at
      // the real interval this would wait out the whole test rather than read.
      heartbeatMs: 25,
    });
  };

  it("두 프로필이 각자의 키로 각자의 슬롯을 받는다", async () => {
    await boot();

    const a = await shake(KEY_A, "brw-a", "업무용");
    const b = await shake(KEY_B, "brw-b", "미나고");
    expect(a.t).toBe("hello_ack");
    expect(b.t).toBe("hello_ack");
    expect(a.sessionId).not.toBe(b.sessionId);

    const streamA = await openStream(KEY_A, a.sessionId!);
    const streamB = await openStream(KEY_B, b.sessionId!);
    expect(streamA.status).toBe(200);
    expect(streamB.status).toBe(200);

    const rpc = (await fetch(
      `http://127.0.0.1:${ATTACH_ENV.DATALAB_MCP_PORT}/mcp`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-datalab-mcp-app": TEST_APP,
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 9,
          method: "tools/call",
          params: { name: "datalab_browsers", arguments: {} },
        }),
      },
    ).then((res) => res.json())) as {
      result: { content: Array<{ text: string }> };
    };
    // Self-reported names, and nothing else: there is no registration row to
    // carry a label or a status.
    expect(JSON.parse(rpc.result.content[0]!.text)).toEqual({
      browsers: [
        {
          id: "brw-a",
          name: "업무용",
          browser: null,
          label: "업무용",
          blogId: null,
          primary: true,
        },
        {
          id: "brw-b",
          name: "미나고",
          browser: null,
          label: "미나고",
          blogId: null,
          primary: false,
        },
      ],
    });

    await streamA.body?.cancel();
    await streamB.body?.cancel();
  });

  it("이미 짝지은 프로필은 다른 키로 붙지 못한다", async () => {
    await boot();
    expect((await shake(KEY_A, "brw-c")).t).toBe("hello_ack");
    expect(await shake("z".repeat(64), "brw-c")).toMatchObject({
      t: "hello_nack",
      reason: "paired_elsewhere",
    });
  });

  it("너무 짧은 키는 짝짓지 않는다", async () => {
    await boot();
    expect(await shake("z".repeat(8), "brw-d")).toMatchObject({
      t: "hello_nack",
      reason: "unauthorized",
    });
  });

  // A handshake that names nothing cannot be addressed by datalab_browsers, so
  // admitting it would put a session where no call could ever land.
  it("이름 없는 악수는 받지 않는다", async () => {
    await boot();
    const nameless = await fetch(
      `http://127.0.0.1:${ATTACH_ENV.DATALAB_MCP_PORT}/bridge/hello`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          t: "hello",
          protocolVersions: [1],
          extensionVersion: "1.1.32",
          token: KEY_A,
          extensionId: ENV.DATALAB_MCP_EXTENSION_ID,
          capabilities: [...REQUIRED_BROWSER_CAPABILITIES],
        }),
      },
    ).then((res) => res.json());
    expect(nameless).toMatchObject({ t: "hello_nack", reason: "unauthorized" });
  });
});

describe("예전 설정에 남은 DATALAB_MCP_TOKEN", () => {
  it("무시하고 한 번 알린 뒤 프로필 짝짓기로 뜬다", async () => {
    home = await mkdtemp(join(tmpdir(), "daemon-leftover-"));
    const lines: string[] = [];
    let listening = (): void => {};
    const ready = new Promise<void>((resolve) => {
      listening = resolve;
    });
    const env = { ...ENV, DATALAB_MCP_TOKEN: "t".repeat(64) };
    running = runDaemon(env, {
      home,
      log: (line) => {
        lines.push(line);
        if (line.startsWith("listening on")) listening();
      },
      exit: () => {},
    });
    await ready;

    expect(lines.filter((l) => l.includes("DATALAB_MCP_TOKEN"))).toHaveLength(
      1,
    );
    // A fixed token would refuse any other key; pairing admits a new profile's.
    const ack = await fetch(
      `http://127.0.0.1:${env.DATALAB_MCP_PORT}/bridge/hello`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          t: "hello",
          protocolVersions: [1],
          extensionVersion: "1.1.32",
          token: "u".repeat(64),
          extensionId: ENV.DATALAB_MCP_EXTENSION_ID,
          browserId: "brw-new",
          capabilities: [...REQUIRED_BROWSER_CAPABILITIES],
        }),
      },
    ).then((res) => res.json());
    expect(ack).toMatchObject({ t: "hello_ack" });
  });
});
