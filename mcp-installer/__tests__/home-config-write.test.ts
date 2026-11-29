import { mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { buildFileEntry, SERVER_NAME } from "../src/hosts/entries.js";
import { createNodeIo } from "../src/io.js";
import { removeServerKey, upsertServerKey } from "../src/write-json.js";
import { createMemIo } from "./helpers.js";

const PATH = "/home/user/.claude.json";
const entry = buildFileEntry(
  { version: "1.18.6", extensionId: "b".repeat(32) },
  "darwin",
);

const claudeState = {
  numStartups: 41,
  theme: "dark",
  projects: { "/work/app": { allowedTools: [], history: [{ display: "hi" }] } },
  mcpServers: { other: { command: "other-server", args: ["--x"] } },
  oauthAccount: { emailAddress: "someone@example.invalid" },
};
const original = `${JSON.stringify(claudeState, null, 2)}\n`;

describe("the Claude Code home config", () => {
  it("keeps every other key byte for byte and gives them back on uninstall", async () => {
    const harness = createMemIo({ files: { [PATH]: original } });
    const added = await upsertServerKey(harness.io, PATH, entry);
    expect(added.ok).toBe(true);
    const expected = {
      ...claudeState,
      mcpServers: { ...claudeState.mcpServers, [SERVER_NAME]: entry },
    };
    expect(harness.files.get(PATH)).toBe(
      `${JSON.stringify(expected, null, 2)}\n`,
    );
    const removed = await removeServerKey(harness.io, PATH);
    expect(removed.ok).toBe(true);
    expect(harness.files.get(PATH)).toBe(original);
  });

  it("merges again when Claude Code writes between our read and our write", async () => {
    const harness = createMemIo({ files: { [PATH]: original } });
    let reads = 0;
    const io = {
      ...harness.io,
      async readFile(path: string): Promise<string> {
        const raw = await harness.io.readFile(path);
        reads += 1;
        if (reads === 1) {
          harness.files.set(
            path,
            `${JSON.stringify({ ...claudeState, numStartups: 42 }, null, 2)}\n`,
          );
        }
        return raw;
      },
    };
    const outcome = await upsertServerKey(io, PATH, entry);
    expect(outcome.ok).toBe(true);
    const after = JSON.parse(harness.files.get(PATH) ?? "{}");
    expect(after.numStartups).toBe(42);
    expect(after.mcpServers[SERVER_NAME]).toEqual(entry);
  });

  it("gives up rather than write over a file that keeps changing", async () => {
    const harness = createMemIo({ files: { [PATH]: original } });
    let n = 0;
    const io = {
      ...harness.io,
      async readFile(path: string): Promise<string> {
        const raw = await harness.io.readFile(path);
        n += 1;
        harness.files.set(path, `${JSON.stringify({ n }, null, 2)}\n`);
        return raw;
      },
    };
    const outcome = await upsertServerKey(io, PATH, entry);
    expect(outcome.ok).toBe(false);
    expect(JSON.parse(harness.files.get(PATH) ?? "{}").mcpServers).toBe(
      undefined,
    );
  });

  it("leaves a file that does not parse untouched and backs nothing up", async () => {
    const broken = '{ "numStartups": 41,';
    const harness = createMemIo({ files: { [PATH]: broken } });
    const outcome = await upsertServerKey(harness.io, PATH, entry);
    expect(outcome).toMatchObject({ ok: false, reason: "parse" });
    expect(harness.files.get(PATH)).toBe(broken);
    expect(harness.writes).toEqual([]);
  });

  it.skipIf(process.platform === "win32")(
    "leaves the config private on disk",
    async () => {
      const dir = mkdtempSync(join(tmpdir(), "home-config-"));
      try {
        const file = join(dir, ".claude.json");
        writeFileSync(file, original, { mode: 0o600 });
        const outcome = await upsertServerKey(createNodeIo(), file, entry);
        expect(outcome.ok).toBe(true);
        expect(statSync(file).mode & 0o777).toBe(0o600);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
  );
});
