import { describe, expect, it } from "vitest";

import {
  MARKETPLACE_PLUGIN_SPEC,
  MARKETPLACE_REPO,
  marketplaceCommand,
} from "../src/hosts.js";
import { detectHosts, runInstall } from "../src/run.js";
import { VALID_EXTENSION_ID, createMemIo } from "./helpers.js";

const OPTS = {
  version: "1.18.7",
  extensionId: VALID_EXTENSION_ID,
  yes: true,
};

describe("installer compatibility upgrades", () => {
  it("installs the codex plugin marketplace by default when codex CLI is present", async () => {
    expect(marketplaceCommand("codex")?.addMarketplace?.()).toEqual([
      "plugin",
      "marketplace",
      "add",
      MARKETPLACE_REPO,
      "--ref",
      "main",
    ]);
    const h = createMemIo({
      platform: "linux",
      home: "/home/user",
      cliBins: ["codex"],
    });
    const code = await runInstall(OPTS, h.io);
    expect(code).toBe(0);
    expect(h.spawns).toContainEqual({
      command: "codex",
      args: ["plugin", "marketplace", "add", MARKETPLACE_REPO, "--ref", "main"],
      shell: false,
      inheritStdio: false,
    });
    expect(h.spawns).toContainEqual({
      command: "codex",
      args: ["plugin", "add", MARKETPLACE_PLUGIN_SPEC],
      shell: false,
      inheritStdio: false,
    });
  });

  it("prefers agy CLI over the Tier-2 file host when both exist for Antigravity", async () => {
    const h = createMemIo({
      platform: "linux",
      home: "/home/user",
      cliBins: ["agy"],
      files: { "/home/user/.gemini/config/mcp_config.json": "{}\n" },
    });
    const detected = await detectHosts(h.io);
    const agyHosts = detected.filter((d) => d.id === "antigravity");
    expect(agyHosts).toHaveLength(1);
    expect(agyHosts[0]?.tier).toBe(1);

    const code = await runInstall(OPTS, h.io);
    expect(code).toBe(0);
    expect(h.spawns).toContainEqual({
      command: "agy",
      args: [
        "mcp",
        "add",
        "--env",
        `DATALAB_MCP_EXTENSION_ID=${VALID_EXTENSION_ID}`,
        "datalab-extension-mcp",
        "--",
        "npx",
        "-y",
        "@modootoday/datalab-extension-mcp@1.18.7",
      ],
      shell: false,
      inheritStdio: false,
    });
  });

  it("uses code --add-mcp on POSIX and falls back to the snippet host on Windows", async () => {
    const posix = createMemIo({
      platform: "linux",
      home: "/home/user",
      cliBins: ["code"],
      files: { "/home/user/.config/Code/User/mcp.json": "{}\n" },
    });
    const posixHosts = (await detectHosts(posix.io)).filter(
      (d) => d.id === "vscode",
    );
    expect(posixHosts).toHaveLength(1);
    expect(posixHosts[0]?.tier).toBe(1);
    expect(await runInstall(OPTS, posix.io)).toBe(0);
    const addCall = posix.spawns.find(
      (s) => s.command === "code" && s.args[0] === "--add-mcp",
    );
    expect(addCall).toBeDefined();
    expect(JSON.parse(addCall!.args[1]!)).toMatchObject({
      name: "datalab-extension-mcp",
      type: "stdio",
      command: "npx",
    });

    const win = createMemIo({
      platform: "win32",
      home: "C:\\Users\\alice",
      env: { APPDATA: "C:\\Users\\alice\\AppData\\Roaming" },
      cliBins: ["code"],
      files: {
        "C:\\Users\\alice\\AppData\\Roaming\\Code\\User\\mcp.json": "{}\n",
      },
    });
    const winHosts = (await detectHosts(win.io)).filter(
      (d) => d.id === "vscode",
    );
    expect(winHosts).toHaveLength(1);
    expect(winHosts[0]?.tier).toBe(3);
  });

  it("writes LM Studio ~/.lmstudio/mcp.json directly as a Tier-2 host", async () => {
    const path = "/home/user/.lmstudio/mcp.json";
    const h = createMemIo({
      platform: "linux",
      home: "/home/user",
      files: { [path]: "{}\n" },
    });
    const detected = await detectHosts(h.io);
    const lm = detected.find((d) => d.id === "lmstudio");
    expect(lm?.tier).toBe(2);
    expect(await runInstall(OPTS, h.io)).toBe(0);
    const written = JSON.parse(h.files.get(path) ?? "{}");
    expect(written.mcpServers["datalab-extension-mcp"]).toBeDefined();
  });

  it("detects Cline via its CLI settings path as well as VS Code globalStorage", async () => {
    const cliHarness = createMemIo({
      platform: "linux",
      home: "/home/user",
      files: {
        "/home/user/.cline/data/settings/cline_mcp_settings.json": "{}\n",
      },
    });
    expect(
      (await detectHosts(cliHarness.io)).some((d) => d.id === "cline"),
    ).toBe(true);

    const vsHarness = createMemIo({
      platform: "linux",
      home: "/home/user",
      files: {
        "/home/user/.config/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json":
          "{}\n",
      },
    });
    expect(
      (await detectHosts(vsHarness.io)).some((d) => d.id === "cline"),
    ).toBe(true);
  });
});
