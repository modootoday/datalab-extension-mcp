import type { SkillPlacement, SnippetHost } from "./types.js";
import { resolveHostPath, type HostPathSpec } from "./paths.js";
import { fileOrParentExists, jsonSnippet } from "./snippets.js";

const CLINE_LEGACY_PATH: HostPathSpec = {
  kind: "home",
  segments: [".cline", "mcp.json"],
};

const CLINE_CLI_PATH: HostPathSpec = {
  kind: "home",
  segments: [".cline", "data", "settings", "cline_mcp_settings.json"],
};

const CLINE_VSCODE_PATH: HostPathSpec = {
  kind: "appData",
  segments: [
    "Code",
    "User",
    "globalStorage",
    "saoudrizwan.claude-dev",
    "settings",
    "cline_mcp_settings.json",
  ],
};

export const clineSnippetHost: SnippetHost = {
  id: "cline",
  tier: 3,
  displayName: "Cline",
  async detect(io) {
    for (const spec of [CLINE_CLI_PATH, CLINE_VSCODE_PATH, CLINE_LEGACY_PATH]) {
      if (await fileOrParentExists(io, resolveHostPath(io, spec))) {
        return true;
      }
    }
    return false;
  },
  detectedPath(io) {
    return resolveHostPath(io, CLINE_CLI_PATH);
  },
  reason: "설정 파일을 자동 수정하지 않아요.",
  pasteWhere:
    '아래 내용을 설정 파일의 "mcpServers" 항목에 직접 붙여넣어 주세요.',
  buildSnippet(opts, platform) {
    return jsonSnippet("mcpServers", opts, platform);
  },
};

export const clineSkills: SkillPlacement = {
  tier: 2,
  skillsDir(io) {
    return resolveHostPath(io, {
      kind: "home",
      segments: [".cline", "skills"],
    });
  },
};
