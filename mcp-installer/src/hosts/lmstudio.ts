import type { FileHost, SkillPlacement } from "./types.js";
import { resolveHostPath, type HostPathSpec } from "./paths.js";

const LMSTUDIO_PATH: HostPathSpec = {
  kind: "home",
  segments: [".lmstudio", "mcp.json"],
};

export const lmstudioFileHost: FileHost = {
  id: "lmstudio",
  tier: 2,
  displayName: "LM Studio",
  configKey: "mcpServers",
  entryKind: "stdio",
  configPath(io) {
    return resolveHostPath(io, LMSTUDIO_PATH);
  },
};

export const lmstudioSkills: SkillPlacement = {
  tier: 3,
  reason: "LM Studio 는 스킬(SKILL.md) 개념이 없어요.",
  instruction: "MCP 서버 연결만 지원돼요.",
};
