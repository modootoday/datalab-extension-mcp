import { envPairs, launchArgv, SERVER_NAME } from "./entries.js";
import type { CliHost, FileHost, SkillPlacement } from "./types.js";
import { resolveHostPath } from "./paths.js";
import { agentsSkillsDir } from "./skills-dir.js";

export const antigravityCliHost: CliHost = {
  id: "antigravity",
  tier: 1,
  displayName: "Antigravity",
  bin: "agy",
  buildAddArgs(opts) {
    const args = ["mcp", "add"];
    for (const pair of envPairs(opts)) {
      args.push("--env", pair);
    }
    args.push(SERVER_NAME, "--", ...launchArgv(opts));
    return args;
  },
  buildRemoveArgs(name = SERVER_NAME) {
    return ["mcp", "remove", name];
  },
};

export const antigravityFileHost: FileHost = {
  // The documented global file, read by the app, the IDE and the CLI. An older
  // ~/.gemini/antigravity/mcp_config.json is often a link to it; writing there
  // would replace the link with a copy the app no longer reads.
  id: "antigravity",
  tier: 2,
  displayName: "Antigravity",
  configKey: "mcpServers",
  entryKind: "stdio",
  supersededByCli: "antigravity",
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
