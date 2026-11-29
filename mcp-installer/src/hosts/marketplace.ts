/**
 * The unified datalab-extension-mcp marketplace (MCP server + 32 skills),
 * registered automatically where a program's CLI command was measured and
 * shown as a guide card everywhere else.
 */
export const MARKETPLACE_REPO = "modootoday/datalab-extension-mcp";
export const MARKETPLACE_URL =
  "https://github.com/modootoday/datalab-extension-mcp";
export const MARKETPLACE_NAME = "modootoday";
export const MARKETPLACE_PLUGIN = "datalab-extension-mcp";
export const MARKETPLACE_PLUGIN_SPEC = `${MARKETPLACE_PLUGIN}@${MARKETPLACE_NAME}`;

export interface MarketplaceCommand {
  readonly bin: string;
  /** Registers the marketplace before installing the plugin when required. */
  addMarketplace?(): string[];
  install(): string[];
  uninstall(): string[];
}

const COMMANDS: Readonly<Record<string, MarketplaceCommand>> = {
  claude: {
    bin: "claude",
    addMarketplace: () => ["plugin", "marketplace", "add", MARKETPLACE_REPO],
    install: () => [
      "plugin",
      "install",
      MARKETPLACE_PLUGIN_SPEC,
      "--scope",
      "user",
    ],
    uninstall: () => [
      "plugin",
      "uninstall",
      MARKETPLACE_PLUGIN_SPEC,
      "--scope",
      "user",
    ],
  },
  codex: {
    bin: "codex",
    addMarketplace: () => [
      "plugin",
      "marketplace",
      "add",
      MARKETPLACE_REPO,
      "--ref",
      "main",
    ],
    install: () => ["plugin", "add", MARKETPLACE_PLUGIN_SPEC],
    uninstall: () => ["plugin", "remove", MARKETPLACE_PLUGIN_SPEC],
  },
  gemini: {
    bin: "gemini",
    install: () => [
      "extensions",
      "install",
      MARKETPLACE_URL,
      "--auto-update",
      "--consent",
    ],
    uninstall: () => ["extensions", "uninstall", MARKETPLACE_PLUGIN],
  },
};

/** The command that installs the marketplace plugin, or null for a guide. */
export function marketplaceCommand(hostId: string): MarketplaceCommand | null {
  return COMMANDS[hostId] ?? null;
}

/** Manual marketplace install instructions for hosts without a measured CLI. */
export function marketplaceGuide(): readonly string[] {
  return [
    "플러그인 또는 마켓플레이스 설정에서 아래 저장소를 추가해 주세요.",
    `저장소  ${MARKETPLACE_URL}`,
  ];
}
