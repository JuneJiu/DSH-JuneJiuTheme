/**
 * Deleting archived sessions.
 *
 * The app has no session-delete API — only archive/unarchive — so this module
 * does the two things a delete actually needs, both reversible:
 *
 *   1. move the session directory into a trash folder instead of removing it;
 *   2. drop its references from the Workspace store (archived, pinned, and the
 *      owning workspace's session list) so it stops being offered anywhere.
 *
 * It never touches a session that is not archived, and it reports what it moved
 * so a mistake is recoverable by hand.
 */
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';

/** The Workspace registry the app keeps its archive list in. */
const STORE_PATH = join(homedir(), '.dsh', 'storages', 'workspace.json');

/** Session directories live here, one encoded-workspace folder per workspace. */
const SESSIONS_DIR = join(homedir(), '.dsh', 'sessions');

/** Where deleted sessions go; nothing is unlinked, so a wrong click is recoverable. */
const TRASH_DIR = join(homedir(), '.dsh', 'sessions-trash');

/**
 * Read the Workspace registry.
 * @param path - store path.
 * @returns the parsed store, or null when it cannot be read.
 */
export async function readStore(path = STORE_PATH) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Write the registry back atomically.
 * @param store - the store document.
 * @param path - store path.
 */
async function writeStore(store, path = STORE_PATH) {
  const temporary = path + '.june-nine.tmp';
  await writeFile(temporary, JSON.stringify(store, null, 2), 'utf8');
  await rename(temporary, path);
}

/**
 * Find the directory holding one session.
 * @param id - session id.
 * @param sessionsDir - the sessions root.
 * @returns the absolute path, or null when no workspace folder holds it.
 */
export async function locateSession(id, sessionsDir = SESSIONS_DIR) {
  let workspaces;
  try {
    const { readdir } = await import('node:fs/promises');
    workspaces = await readdir(sessionsDir);
  } catch {
    return null;
  }
  for (const folder of workspaces) {
    const candidate = join(sessionsDir, folder, id);
    try {
      const info = await stat(candidate);
      if (info.isDirectory()) return candidate;
    } catch {
      /* Not in this workspace folder. */
    }
  }
  return null;
}

/**
 * Total bytes one session directory occupies.
 * @param path - session directory.
 * @returns bytes, or 0 when it cannot be measured.
 */
async function directoryBytes(path) {
  const { readdir } = await import('node:fs/promises');
  let total = 0;
  try {
    for (const entry of await readdir(path, { withFileTypes: true })) {
      const child = join(path, entry.name);
      if (entry.isDirectory()) total += await directoryBytes(child);
      else {
        try {
          total += (await stat(child)).size;
        } catch {
          /* A file that vanished mid-walk contributes nothing. */
        }
      }
    }
  } catch {
    return total;
  }
  return total;
}

/**
 * Which workspace a session belongs to, per the registry.
 * @param store - the registry document.
 * @param id - session id.
 * @returns the workspace entry, or undefined.
 */
function workspaceOf(store, id) {
  for (const entry of Object.values(store?.tables?.workspaces ?? {})) {
    if (Array.isArray(entry?.sessionIds) && entry.sessionIds.includes(id)) return entry;
  }
  return undefined;
}

/**
 * List the archived sessions, with enough detail to decide about deleting them.
 * @param options - `storePath` and `sessionsDir` overrides, for tests.
 * @returns `{ count, totalBytes, sessions }`.
 */
export async function listArchived(options = {}) {
  const { storePath = STORE_PATH, sessionsDir = SESSIONS_DIR } = options;
  const store = await readStore(storePath);
  if (store === null) return { count: 0, totalBytes: 0, sessions: [], error: 'no-store' };

  const ids = Array.isArray(store?.global?.archivedSessionIds) ? store.global.archivedSessionIds : [];
  const sessions = [];
  for (const id of ids) {
    const path = await locateSession(id, sessionsDir);
    const workspace = workspaceOf(store, id);
    sessions.push({
      id,
      workspace: workspace?.title ?? null,
      path,
      bytes: path === null ? 0 : await directoryBytes(path),
    });
  }
  const totalBytes = sessions.reduce((sum, session) => sum + session.bytes, 0);
  return { count: sessions.length, totalBytes, sessions };
}

/**
 * Move the given archived sessions to the trash and forget them.
 *
 * Only ids that are actually archived are accepted: a stale client list must not
 * be able to delete a live session.
 * @param ids - session ids the user confirmed.
 * @param options - `storePath`, `sessionsDir` and `trashRoot` overrides.
 * @returns `{ deleted, skipped, trash }`.
 */
export async function deleteArchived(ids, options = {}) {
  const { storePath = STORE_PATH, sessionsDir = SESSIONS_DIR, trashRoot = TRASH_DIR } = options;
  const store = await readStore(storePath);
  if (store === null) return { deleted: [], skipped: [...ids], error: 'no-store' };

  const archived = new Set(Array.isArray(store?.global?.archivedSessionIds) ? store.global.archivedSessionIds : []);
  const stamp = new Date().toISOString().replace(/[:.]/gu, '-');
  const deleted = [];
  const skipped = [];

  for (const id of ids) {
    if (!archived.has(id)) {
      skipped.push(id);
      continue;
    }
    const path = await locateSession(id, sessionsDir);
    if (path === null) {
      /* Registered as archived but already gone from disk: just forget it. */
      deleted.push({ id, moved: null });
      continue;
    }
    const target = join(trashRoot, stamp, path.split('/').slice(-2).join('/'));
    try {
      await mkdir(dirname(target), { recursive: true });
      await rename(path, target);
      deleted.push({ id, moved: target });
    } catch (error) {
      skipped.push(id + ':' + String(error?.code ?? error));
    }
  }

  const removed = new Set(deleted.map((entry) => entry.id));
  store.global.archivedSessionIds = (store.global.archivedSessionIds ?? []).filter((id) => !removed.has(id));
  store.global.pinnedSessionIds = (store.global.pinnedSessionIds ?? []).filter((id) => !removed.has(id));
  for (const entry of Object.values(store.tables?.workspaces ?? {})) {
    if (Array.isArray(entry?.sessionIds)) {
      entry.sessionIds = entry.sessionIds.filter((id) => !removed.has(id));
    }
  }
  try {
    await writeStore(store, storePath);
  } catch (error) {
    return { deleted, skipped, trash: join(trashRoot, stamp), error: 'store-write:' + String(error?.code ?? error) };
  }
  return { deleted, skipped, trash: join(trashRoot, stamp) };
}
