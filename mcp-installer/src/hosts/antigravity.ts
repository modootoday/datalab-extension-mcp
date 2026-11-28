import type { FileHost, SkillPlacement } from "./types.js";
import { resolveHostPath } from "./paths.js";
import { agentsSkillsDir } from "./skills-dir.js";

export const antigravityFileHost: FileHost = {
  // The documented global file, read by the app, the IDE and the CLI. An older
  // ~/.gemini/antigravity/mcp_config.json is often a link to it; writing there
  // would replace the link with a copy the app no longer reads.
  id: "antigravity",
  tier: 2,
  displayName: "Antigravity",
  configKey: "mcpServers",
  entryKind: "stdio",
  configPath(io) {
    return resolveHostPath(io, {
      kind: "home",
      segments: [".gemini", "config", "mcp_config.json"],
    });
  },
};

export const antigravitySkills: SkillPlacement = {
  tier: 2,
  skillsDir(io) {
    return agentsSkillsDir(io);
  },
};
