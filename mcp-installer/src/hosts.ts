export {
  buildEnv,
  buildFileEntry,
  buildUrlEntry,
  daemonMcpUrl,
  DEFAULT_EXTENSION_ID,
  DEFAULT_PORT,
  LEGACY_SERVER_NAMES,
  packageSpec,
  SERVER_NAME,
  SERVER_PACKAGE,
  type FileServerEntry,
  type ServerEntryOptions,
  type StdioFileEntry,
  type UrlFileEntry,
} from "./hosts/entries.js";
export { isOurEntry, isOurTomlTable } from "./hosts/ownership.js";
export { resolveHostPath, type HostPathSpec } from "./hosts/paths.js";
export {
  buildEntryForHost,
  CLI_HOSTS,
  CODEX_CHATGPT_NOTE,
  FILE_HOSTS,
  INSTALLABLE_CLIS,
  SKILL_HOSTS,
  SNIPPET_HOSTS,
  SUPPORTED_APPS,
  type CliHost,
  type FileHost,
  type InstallableCli,
  type SnippetContext,
  type SnippetHost,
} from "./hosts/index.js";
export {
  CATALOG_SERVER_NAME,
  CATALOG_URL,
  catalogCommand,
  catalogGuide,
  catalogRemovalHint,
  type CatalogCommand,
} from "./hosts/catalog.js";
export {
  MARKETPLACE_NAME,
  MARKETPLACE_PLUGIN,
  MARKETPLACE_PLUGIN_SPEC,
  MARKETPLACE_REPO,
  MARKETPLACE_URL,
  marketplaceCommand,
  marketplaceGuide,
  type MarketplaceCommand,
} from "./hosts/marketplace.js";
