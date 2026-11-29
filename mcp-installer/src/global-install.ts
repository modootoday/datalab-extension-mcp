/**
 * Installs the connector as a global npm package and resolves the absolute
 * paths a host runs it by. Every failure returns a reason instead of throwing:
 * the caller keeps the package-runner launch, which is slower but works.
 */
import { packageSpec, SERVER_PACKAGE } from "./hosts/entries.js";
import type { DirectLaunch } from "./hosts/entries.js";
import { joinPath } from "./hosts/paths.js";
import type { Io } from "./types.js";
import { isLaunchPath, VERSION_RE } from "./validate.js";

export type GlobalInstallOutcome =
  | { ok: true; launch: DirectLaunch }
  | {
      ok: false;
      reason: "unsupported" | "install-failed" | "not-found" | "path";
    };

/** Where npm places this package under its global root. */
export function globalPackageDir(io: Io, root: string): string {
  const [scope, name] = SERVER_PACKAGE.split("/") as [string, string];
  return joinPath(io, root, scope, name);
}

const REDACTED_MARKER = "***";
const MAX_REDACTED_SEGMENTS = 2;
const MAX_EXPANDED_CANDIDATES = 64;

interface ParsedPath {
  anchor: string;
  segments: string[];
}

function splitAbsolutePath(raw: string, win32: boolean): ParsedPath | null {
  if (win32) {
    const norm = raw.replace(/\//g, "\\");
    let anchor: string;
    let rest: string;
    if (/^[a-zA-Z]:\\/.test(norm)) {
      anchor = norm.slice(0, 3);
      rest = norm.slice(3);
    } else if (norm.startsWith("\\\\")) {
      const parts = norm.slice(2).split("\\");
      if (parts.length < 2 || parts[0] === "" || parts[1] === "") return null;
      anchor = `\\\\${parts[0]}\\${parts[1]}\\`;
      rest = parts.slice(2).join("\\");
    } else {
      return null;
    }
    return { anchor, segments: rest.split("\\").filter((s) => s.length > 0) };
  }
  if (!raw.startsWith("/")) return null;
  return {
    anchor: "/",
    segments: raw
      .slice(1)
      .split("/")
      .filter((s) => s.length > 0),
  };
}

function segmentMatchesMasked(
  candidate: string,
  masked: string,
  win32: boolean,
): boolean {
  if (!masked.includes(REDACTED_MARKER)) {
    return win32
      ? candidate.toLowerCase() === masked.toLowerCase()
      : candidate === masked;
  }
  const escaped = masked
    .split(REDACTED_MARKER)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join(".+");
  return new RegExp(`^${escaped}$`, win32 ? "i" : "").test(candidate);
}

function pathMatchesMasked(
  candidate: string,
  masked: string,
  win32: boolean,
): boolean {
  const cand = splitAbsolutePath(candidate, win32);
  const mask = splitAbsolutePath(masked, win32);
  if (cand === null || mask === null) return false;
  const anchorOk = win32
    ? cand.anchor.toLowerCase() === mask.anchor.toLowerCase()
    : cand.anchor === mask.anchor;
  if (!anchorOk || cand.segments.length !== mask.segments.length) return false;
  return cand.segments.every((seg, i) =>
    segmentMatchesMasked(seg, mask.segments[i]!, win32),
  );
}

function envGlobalRoot(io: Io): string | null {
  for (const [key, value] of Object.entries(io.env)) {
    if (key.toLowerCase() === "npm_config_prefix" && value !== undefined) {
      const trimmed = value.trim().replace(/[\\/]+$/, "");
      if (trimmed === "") return null;
      return io.platform === "win32"
        ? joinPath(io, trimmed, "node_modules")
        : joinPath(io, trimmed, "lib", "node_modules");
    }
  }
  return null;
}

function substituteHomePrefix(io: Io, masked: string): string | null {
  const win32 = io.platform === "win32";
  const mask = splitAbsolutePath(masked, win32);
  const home = splitAbsolutePath(io.homedir(), win32);
  if (mask === null || home === null) return null;
  const anchorOk = win32
    ? home.anchor.toLowerCase() === mask.anchor.toLowerCase()
    : home.anchor === mask.anchor;
  if (!anchorOk || home.segments.length > mask.segments.length) return null;
  for (let i = 0; i < home.segments.length; i++) {
    if (!segmentMatchesMasked(home.segments[i]!, mask.segments[i]!, win32)) {
      return null;
    }
  }
  const sep = win32 ? "\\" : "/";
  const combined = [
    ...home.segments,
    ...mask.segments.slice(home.segments.length),
  ];
  return home.anchor + combined.join(sep);
}

async function expandMaskedRoot(io: Io, masked: string): Promise<string[]> {
  const win32 = io.platform === "win32";
  const parsed = splitAbsolutePath(masked, win32);
  if (parsed === null) return [];
  const maskedCount = parsed.segments.filter((s) =>
    s.includes(REDACTED_MARKER),
  ).length;
  if (maskedCount === 0) return [masked];
  if (maskedCount > MAX_REDACTED_SEGMENTS) return [];
  let dirs: string[] = [parsed.anchor];
  for (const seg of parsed.segments) {
    if (!seg.includes(REDACTED_MARKER)) {
      dirs = dirs.map((d) =>
        d === parsed.anchor ? d + seg : joinPath(io, d, seg),
      );
      continue;
    }
    const next: string[] = [];
    for (const dir of dirs) {
      const entries = await io.listDir(dir);
      for (const entry of entries) {
        if (!segmentMatchesMasked(entry, seg, win32)) continue;
        next.push(
          dir === parsed.anchor ? dir + entry : joinPath(io, dir, entry),
        );
        if (next.length >= MAX_EXPANDED_CANDIDATES) break;
      }
      if (next.length >= MAX_EXPANDED_CANDIDATES) break;
    }
    dirs = next;
    if (dirs.length === 0) return [];
  }
  return dirs;
}

/**
 * npm 12 redacts UUID-like substrings in npm root -g output to three asterisks.
 * Recover the real path from NPM_CONFIG_PREFIX, homedir, or directory scan.
 */
async function candidateGlobalRoots(io: Io): Promise<string[]> {
  if (io.npmRootGlobal === undefined) return [];
  const raw = await io.npmRootGlobal();
  if (raw === "") return [];
  if (!raw.includes(REDACTED_MARKER)) return [raw];
  const win32 = io.platform === "win32";
  const fromEnv = envGlobalRoot(io);
  if (fromEnv !== null && pathMatchesMasked(fromEnv, raw, win32)) {
    return [fromEnv];
  }
  const fromHome = substituteHomePrefix(io, raw);
  if (fromHome !== null && !fromHome.includes(REDACTED_MARKER)) {
    return [fromHome];
  }
  return expandMaskedRoot(io, fromHome ?? raw);
}

async function inspectGlobalRoot(
  io: Io,
  root: string,
  version: string,
): Promise<GlobalInstallOutcome> {
  const dir = globalPackageDir(io, root);
  let installed: unknown;
  try {
    installed = JSON.parse(
      await io.readFile(joinPath(io, dir, "package.json")),
    );
  } catch {
    return { ok: false, reason: "not-found" };
  }
  if ((installed as { version?: unknown } | null)?.version !== version) {
    return { ok: false, reason: "not-found" };
  }
  const cli = joinPath(io, dir, "dist", "cli.js");
  if (!(await io.exists(cli))) return { ok: false, reason: "not-found" };
  if (io.execPath === undefined) return { ok: false, reason: "unsupported" };
  if (!isLaunchPath(io.execPath) || !isLaunchPath(cli)) {
    return { ok: false, reason: "path" };
  }
  return { ok: true, launch: { node: io.execPath, cli } };
}

/** Resolves the launch of an installed copy at exactly this version, if any. */
export async function resolveGlobalLaunch(
  io: Io,
  version: string,
): Promise<GlobalInstallOutcome> {
  if (io.execPath === undefined || io.npmRootGlobal === undefined) {
    return { ok: false, reason: "unsupported" };
  }
  const roots = await candidateGlobalRoots(io);
  if (roots.length === 0) return { ok: false, reason: "not-found" };
  if (roots.length === 1) {
    return inspectGlobalRoot(io, roots[0]!, version);
  }
  const matches: GlobalInstallOutcome[] = [];
  for (const root of roots) {
    const outcome = await inspectGlobalRoot(io, root, version);
    if (outcome.ok) matches.push(outcome);
  }
  return matches.length === 1
    ? matches[0]!
    : { ok: false, reason: "not-found" };
}

/** npm install -g at exactly this version, then resolve its launch. */
export async function installGlobally(
  io: Io,
  version: string,
  opts: { inheritStdio: boolean },
): Promise<GlobalInstallOutcome> {
  if (!VERSION_RE.test(version)) return { ok: false, reason: "install-failed" };
  if (io.execPath === undefined || io.npmRootGlobal === undefined) {
    return { ok: false, reason: "unsupported" };
  }
  let code = -1;
  try {
    const result = await io.spawn(
      "npm",
      ["install", "-g", packageSpec(version)],
      { shell: io.platform === "win32", inheritStdio: opts.inheritStdio },
    );
    code = result.code;
  } catch {
    code = -1;
  }
  if (code !== 0) return { ok: false, reason: "install-failed" };
  return resolveGlobalLaunch(io, version);
}

/** Removes the global copy. A missing copy or a failure is not an error. */
export async function uninstallGlobally(
  io: Io,
  opts: { inheritStdio: boolean },
): Promise<boolean> {
  if (io.npmRootGlobal === undefined) return false;
  const roots = await candidateGlobalRoots(io);
  let found = false;
  for (const root of roots) {
    if (await io.exists(globalPackageDir(io, root))) {
      found = true;
      break;
    }
  }
  if (!found) return false;
  try {
    const result = await io.spawn("npm", ["uninstall", "-g", SERVER_PACKAGE], {
      shell: io.platform === "win32",
      inheritStdio: opts.inheritStdio,
    });
    return result.code === 0;
  } catch {
    return false;
  }
}
