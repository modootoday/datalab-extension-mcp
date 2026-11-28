import { describe, expect, it } from "vitest";

import { detectHosts, filterByRequestedHosts } from "../src/run/detect.js";
import { createMemIo } from "./helpers.js";

const DESKTOP_CONFIG =
  "/home/user/Library/Application Support/Claude/claude_desktop_config.json";

const ids = async (setup: Parameters<typeof createMemIo>[0]) =>
  (await detectHosts(createMemIo(setup).io)).map((d) => d.id);

describe("Claude Desktop Code tab", () => {
  it("writes the home config beside the desktop config", async () => {
    const detected = await detectHosts(
      createMemIo({ platform: "darwin", files: { [DESKTOP_CONFIG]: "{}" } }).io,
    );
    const code = detected.find((d) => d.id === "claude-desktop-code");
    expect(detected.map((d) => d.id)).toContain("claude-desktop");
    expect(code?.configPath).toBe("/home/user/.claude.json");
  });

  it("leaves the home config to the claude CLI when it responds", async () => {
    const found = await ids({
      platform: "darwin",
      files: { [DESKTOP_CONFIG]: "{}" },
      cliBins: ["claude"],
    });
    expect(found).toContain("claude-desktop");
    expect(found).not.toContain("claude-desktop-code");
  });

  it("rides along when only Claude Desktop is requested", async () => {
    const detected = await detectHosts(
      createMemIo({ platform: "darwin", files: { [DESKTOP_CONFIG]: "{}" } }).io,
    );
    const kept = filterByRequestedHosts(detected, ["claude-desktop"]);
    expect(kept.map((d) => d.id).sort()).toEqual([
      "claude-desktop",
      "claude-desktop-code",
    ]);
  });

  it("never writes the home config without Claude Desktop", async () => {
    const found = await ids({
      platform: "darwin",
      files: { "/home/user/.claude.json": "{}" },
    });
    expect(found).not.toContain("claude-desktop-code");
  });
});
