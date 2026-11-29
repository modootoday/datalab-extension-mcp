import { describe, expect, it } from "vitest";

import {
  MARKETPLACE_PLUGIN,
  MARKETPLACE_PLUGIN_SPEC,
  MARKETPLACE_REPO,
  MARKETPLACE_URL,
  marketplaceCommand,
} from "../src/hosts.js";
import { runInstall, runUninstall } from "../src/run.js";
import { VALID_EXTENSION_ID, createMemIo } from "./helpers.js";

const BASE_OPTS = {
  version: "1.18.7",
  extensionId: VALID_EXTENSION_ID,
  yes: true,
};

describe("marketplace commands", () => {
  it("exposes measured CLI commands for claude and gemini only", () => {
    expect(marketplaceCommand("claude")?.addMarketplace?.()).toEqual([
      "plugin",
      "marketplace",
      "add",
      MARKETPLACE_REPO,
    ]);
    expect(marketplaceCommand("claude")?.install()).toEqual([
      "plugin",
      "install",
      MARKETPLACE_PLUGIN_SPEC,
      "--scope",
      "user",
    ]);
    expect(marketplaceCommand("gemini")?.install()).toEqual([
      "extensions",
      "install",
      MARKETPLACE_URL,
      "--auto-update",
      "--consent",
    ]);
    expect(marketplaceCommand("cursor")).toBeNull();
  });
});

describe("marketplace install and uninstall flow", () => {
  it("installs the marketplace by default on claude without --skills", async () => {
    const h = createMemIo({
      platform: "linux",
      home: "/home/user",
      cliBins: ["claude"],
    });
    const code = await runInstall(BASE_OPTS, h.io);
    expect(code).toBe(0);
    expect(h.spawns).toContainEqual({
      command: "claude",
      args: ["plugin", "marketplace", "add", MARKETPLACE_REPO],
      shell: false,
      inheritStdio: false,
    });
    expect(h.spawns).toContainEqual({
      command: "claude",
      args: ["plugin", "install", MARKETPLACE_PLUGIN_SPEC, "--scope", "user"],
      shell: false,
      inheritStdio: false,
    });
    expect(h.spawns.some((s) => s.args.includes("modoo-today-skills"))).toBe(
      false,
    );
  });

  it("installs the extension bundle by default on gemini", async () => {
    const h = createMemIo({
      platform: "linux",
      home: "/home/user",
      cliBins: ["gemini"],
    });
    const code = await runInstall(BASE_OPTS, h.io);
    expect(code).toBe(0);
    expect(h.spawns).toContainEqual({
      command: "gemini",
      args: [
        "extensions",
        "install",
        MARKETPLACE_URL,
        "--auto-update",
        "--consent",
      ],
      shell: false,
      inheritStdio: false,
    });
  });

  it("shows a marketplace guide card for hosts without a measured CLI", async () => {
    const h = createMemIo({
      platform: "linux",
      home: "/home/user",
      files: { "/home/user/.cursor/mcp.json": "{}\n" },
    });
    const code = await runInstall(BASE_OPTS, h.io);
    expect(code).toBe(0);
    const out = h.out.join("\n");
    expect(out).toContain("Cursor 에 데이터랩툴즈 마켓플레이스 추가하기");
    expect(out).toContain(MARKETPLACE_URL);
  });

  it("keeps --skills as an opt-in third surface beside extension and marketplace", async () => {
    const h = createMemIo({
      platform: "linux",
      home: "/home/user",
      cliBins: ["claude"],
    });
    const code = await runInstall({ ...BASE_OPTS, skills: true }, h.io);
    expect(code).toBe(0);
    expect(h.spawns).toContainEqual({
      command: "claude",
      args: ["plugin", "install", MARKETPLACE_PLUGIN_SPEC, "--scope", "user"],
      shell: false,
      inheritStdio: false,
    });
    expect(h.spawns.some((s) => s.args.includes("modoo-today-skills"))).toBe(
      true,
    );
  });

  it("uninstalls the marketplace plugin on claude and gemini", async () => {
    const h = createMemIo({
      platform: "linux",
      home: "/home/user",
      cliBins: ["claude", "gemini"],
    });
    const code = await runUninstall(BASE_OPTS, h.io);
    expect(code).toBe(0);
    expect(h.spawns).toContainEqual({
      command: "claude",
      args: ["plugin", "uninstall", MARKETPLACE_PLUGIN_SPEC, "--scope", "user"],
      shell: false,
      inheritStdio: false,
    });
    expect(h.spawns).toContainEqual({
      command: "gemini",
      args: ["extensions", "uninstall", MARKETPLACE_PLUGIN],
      shell: false,
      inheritStdio: false,
    });
  });
});
