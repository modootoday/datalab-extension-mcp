/**
 * The unified datalab-extension-mcp marketplace on one program: installed via
 * the program's measured CLI where available, otherwise a guide card.
 */
import { marketplaceCommand, marketplaceGuide } from "../hosts.js";
import {
  DETAIL,
  SURFACE,
  UNINSTALL_ROW,
  marketplaceGuideTitle,
} from "../strings.js";
import type { Io } from "../types.js";
import type { DetectedHost } from "./detect.js";
import type { Outcome } from "./report.js";

export interface MarketplaceContext {
  readonly io: Io;
  readonly verbose: boolean;
  /** Colours an address inside a card line. */
  readonly link: (text: string) => string;
}

export async function installMarketplace(
  ctx: MarketplaceContext,
  host: DetectedHost,
): Promise<Outcome> {
  const command = marketplaceCommand(host.id);
  if (command === null) {
    const lines = marketplaceGuide().map((line) =>
      line.replace(/https:\/\/\S+/u, (url) => ctx.link(url)),
    );
    return {
      row: {
        status: "직접",
        label: SURFACE.marketplace,
        detail: DETAIL.seeGuide,
      },
      card: {
        tone: "attention",
        title: marketplaceGuideTitle(host.displayName),
        lines,
      },
    };
  }
  const shell = ctx.io.platform === "win32";
  if (command.addMarketplace !== undefined) {
    // Best-effort: an already-added marketplace may return non-zero; install
    // below is the authoritative check.
    await ctx.io.spawn(command.bin, command.addMarketplace(), { shell });
  }
  const result = await ctx.io.spawn(command.bin, command.install(), { shell });
  if (result.code === 0) {
    return { row: { status: "완료", label: SURFACE.marketplace } };
  }
  const code = ctx.verbose ? ` (종료 코드 ${String(result.code)})` : "";
  return {
    row: {
      status: "실패",
      label: SURFACE.marketplace,
      detail: `${DETAIL.commandFailed}${code}`,
    },
  };
}

/** Null when this program has no CLI-managed marketplace entry. */
export async function removeMarketplace(
  io: Io,
  host: DetectedHost,
): Promise<Outcome | null> {
  const command = marketplaceCommand(host.id);
  if (command === null) return null;
  const result = await io.spawn(command.bin, command.uninstall(), {
    shell: io.platform === "win32",
  });
  if (result.code !== 0) {
    return {
      row: {
        status: "건너뜀",
        label: UNINSTALL_ROW.marketplace,
        detail: DETAIL.notRegistered,
      },
    };
  }
  return { row: { status: "완료", label: UNINSTALL_ROW.marketplace } };
}
