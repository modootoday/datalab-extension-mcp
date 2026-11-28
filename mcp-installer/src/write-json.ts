/**
 * The hygiene floor for every direct config write.  Read immediately before
 * writing, since host apps rewrite their own configs while running; refuse
 * outright when the existing file does not parse; merge only our own key and
 * preserve every other byte; back up first; write a sibling temp file and
 * rename (a cross-device rename is not atomic); re-read to verify and restore
 * the backup if it fails. Expected refusals are reported, never thrown.
 */
import {
  isOurEntry,
  LEGACY_SERVER_NAMES,
  SERVER_NAME,
  type FileServerEntry,
} from "./hosts.js";
import type { Io } from "./types.js";

export const BACKUP_KEEP = 3;

export type WriteRefusal = "parse" | "verify" | "missing";

export interface WriteOutcome {
  ok: boolean;
  /** false when there was nothing to do (uninstall with no entry present). */
  changed: boolean;
  backupPath?: string;
  reason?: WriteRefusal;
}

interface JsonDocState {
  exists: boolean;
  raw: string;
  doc: Record<string, unknown> | null;
  parseError: boolean;
}

/** UTC, fixed width — rotation relies on it sorting lexicographically. */
export function formatBackupTimestamp(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, "0");
  return (
    String(date.getUTCFullYear()) +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds())
  );
}

function splitPath(filePath: string): { dir: string; base: string } {
  const cut = Math.max(filePath.lastIndexOf("/"), filePath.lastIndexOf("\\"));
  if (cut < 0) {
    return { dir: ".", base: filePath };
  }
  return { dir: filePath.slice(0, cut), base: filePath.slice(cut + 1) };
}

function joinDir(dir: string, name: string): string {
  if (dir.includes("\\") && !dir.includes("/")) {
    return `${dir}\\${name}`;
  }
  return `${dir}/${name}`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  return true;
}

async function readDoc(io: Io, filePath: string): Promise<JsonDocState> {
  if (!(await io.exists(filePath))) {
    return { exists: false, raw: "", doc: null, parseError: false };
  }
  const raw = await io.readFile(filePath);
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) {
      // A top-level array or scalar is valid JSON but not a config document we
      // understand, and merging into it would destroy it.
      return { exists: true, raw, doc: null, parseError: true };
    }
    return { exists: true, raw, doc: parsed, parseError: false };
  } catch {
    return { exists: true, raw, doc: null, parseError: true };
  }
}

function serialize(doc: Record<string, unknown>): string {
  return `${JSON.stringify(doc, null, 2)}\n`;
}

/** Merges retried when the host rewrote its file between our read and write. */
export const STALE_READ_RETRIES = 3;

/**
 * A running host (Claude Code's home config above all) may write while we
 * merge; writing our copy then would drop its change, so the merge starts over.
 */
async function stillAsRead(
  io: Io,
  filePath: string,
  state: JsonDocState,
): Promise<boolean> {
  if (!(await io.exists(filePath))) return !state.exists;
  if (!state.exists) return false;
  return (await io.readFile(filePath)) === state.raw;
}

async function withFreshRead(
  attempt: () => Promise<WriteOutcome | null>,
): Promise<WriteOutcome> {
  for (let tries = 0; tries < STALE_READ_RETRIES; tries += 1) {
    const outcome = await attempt();
    if (outcome !== null) return outcome;
  }
  return { ok: false, changed: false, reason: "verify" };
}

export async function atomicWrite(
  io: Io,
  filePath: string,
  content: string,
): Promise<void> {
  const tempPath = `${filePath}.tmp-${formatBackupTimestamp(io.now())}`;
  await io.writeFile(tempPath, content);
  await io.rename(tempPath, filePath);
}

/**
 * Copy the current bytes aside, then prune all but the newest BACKUP_KEEP.
 * Runs before the mutating write, so a crash mid-write still leaves the
 * original recoverable.
 */
export async function writeBackup(
  io: Io,
  filePath: string,
  raw: string,
): Promise<string> {
  const { dir, base } = splitPath(filePath);
  const timestamp = formatBackupTimestamp(io.now());
  const backupPath = joinDir(dir, `${base}.backup-${timestamp}`);
  await io.writeFile(backupPath, raw);

  const prefix = `${base}.backup-`;
  const names = await io.listDir(dir);
  const backups = names
    .filter((name) => {
      if (!name.startsWith(prefix)) {
        return false;
      }
      return /^\d{14}$/.test(name.slice(prefix.length));
    })
    .sort();
  const excess = backups.slice(0, Math.max(0, backups.length - BACKUP_KEEP));
  for (const name of excess) {
    await io.unlink(joinDir(dir, name));
  }
  return backupPath;
}

async function findNewestBackup(
  io: Io,
  filePath: string,
): Promise<string | null> {
  const { dir, base } = splitPath(filePath);
  const prefix = `${base}.backup-`;
  const names = await io.listDir(dir);
  const backups = names
    .filter((name) => {
      if (!name.startsWith(prefix)) {
        return false;
      }
      return /^\d{14}$/.test(name.slice(prefix.length));
    })
    .sort();
  const newest = backups[backups.length - 1];
  if (newest === undefined) {
    return null;
  }
  return joinDir(dir, newest);
}

export async function restoreNewestBackup(
  io: Io,
  filePath: string,
): Promise<boolean> {
  const backupPath = await findNewestBackup(io, filePath);
  if (backupPath === null) {
    return false;
  }
  const raw = await io.readFile(backupPath);
  await atomicWrite(io, filePath, raw);
  return true;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) {
    return true;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return false;
    }
    return a.every((item, i) => deepEqual(item, b[i]));
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) {
      return false;
    }
    return keysA.every((key) => deepEqual(a[key], b[key]));
  }
  return false;
}

/** Legacy keys in this server map whose entries this connector wrote. */
function ourLegacyKeys(servers: Record<string, unknown>): string[] {
  return LEGACY_SERVER_NAMES.filter(
    (name) => name !== SERVER_NAME && isOurEntry(servers[name]),
  );
}

/**
 * Install path: merge our own server key into the file. When the file does not
 * exist yet, a fresh minimal document is created, with no backup because there
 * is nothing to back up.
 */
export async function upsertServerKey(
  io: Io,
  filePath: string,
  entry: FileServerEntry,
): Promise<WriteOutcome> {
  return withFreshRead(() => upsertOnce(io, filePath, entry));
}

async function upsertOnce(
  io: Io,
  filePath: string,
  entry: FileServerEntry,
): Promise<WriteOutcome | null> {
  const state = await readDoc(io, filePath);
  if (state.parseError) {
    // Never write over a file we could not read, and never leave a backup
    // of a refusal: a refused host leaves the directory untouched.
    return { ok: false, changed: false, reason: "parse" };
  }

  let doc: Record<string, unknown>;
  if (state.doc !== null) {
    doc = state.doc;
  } else {
    doc = {};
  }

  const existingServers = doc["mcpServers"];
  let servers: Record<string, unknown>;
  if (existingServers === undefined) {
    servers = {};
  } else if (isPlainObject(existingServers)) {
    servers = existingServers;
  } else {
    // The key exists but is not an object, which is the same refusal class as
    // a parse failure: merging would destroy someone's data.
    return { ok: false, changed: false, reason: "parse" };
  }
  doc["mcpServers"] = servers;
  for (const name of ourLegacyKeys(servers)) delete servers[name];
  servers[SERVER_NAME] = entry;

  if (!(await stillAsRead(io, filePath, state))) return null;

  let backupPath: string | undefined;
  if (state.exists) {
    backupPath = await writeBackup(io, filePath, state.raw);
  }

  await atomicWrite(io, filePath, serialize(doc));

  const after = await readDoc(io, filePath);
  let verified = false;
  if (after.doc !== null) {
    const afterServers = after.doc["mcpServers"];
    if (isPlainObject(afterServers)) {
      verified = deepEqual(afterServers[SERVER_NAME], entry);
    }
  }
  if (!verified) {
    if (backupPath !== undefined) {
      await restoreNewestBackup(io, filePath);
    }
    if (backupPath !== undefined) {
      return { ok: false, changed: false, reason: "verify", backupPath };
    }
    return { ok: false, changed: false, reason: "verify" };
  }
  if (backupPath !== undefined) {
    return { ok: true, changed: true, backupPath };
  }
  return { ok: true, changed: true };
}

/**
 * Uninstall path: delete only our own server key.  An emptied container is
 * left in place, because removing it would touch a key we do not own.
 */
export async function removeServerKey(
  io: Io,
  filePath: string,
): Promise<WriteOutcome> {
  return withFreshRead(() => removeOnce(io, filePath));
}

async function removeOnce(
  io: Io,
  filePath: string,
): Promise<WriteOutcome | null> {
  const state = await readDoc(io, filePath);
  if (!state.exists) {
    return { ok: true, changed: false, reason: "missing" };
  }
  if (state.parseError || state.doc === null) {
    return { ok: false, changed: false, reason: "parse" };
  }

  const servers = state.doc["mcpServers"];
  if (!isPlainObject(servers)) {
    return { ok: true, changed: false, reason: "missing" };
  }
  const gone = ourLegacyKeys(servers);
  if (SERVER_NAME in servers) gone.push(SERVER_NAME);
  if (gone.length === 0) {
    return { ok: true, changed: false, reason: "missing" };
  }
  for (const name of gone) delete servers[name];

  if (!(await stillAsRead(io, filePath, state))) return null;

  const backupPath = await writeBackup(io, filePath, state.raw);
  await atomicWrite(io, filePath, serialize(state.doc));

  const after = await readDoc(io, filePath);
  let verified = false;
  if (after.doc !== null) {
    const afterServers = after.doc["mcpServers"];
    if (isPlainObject(afterServers)) {
      verified = gone.every((name) => !(name in afterServers));
    } else if (afterServers === undefined) {
      verified = true;
    }
  }
  if (!verified) {
    await restoreNewestBackup(io, filePath);
    return { ok: false, changed: false, reason: "verify", backupPath };
  }
  return { ok: true, changed: true, backupPath };
}
