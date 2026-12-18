/**
 * Host half of the June Nine theme bundle.
 *
 * The palette, the artwork and the folder icons are all browser-side concerns,
 * but one surface is not: the boot screen the shell draws while plugins load.
 * It exists before any plugin JavaScript has run, so it cannot be a client
 * module. The Host does have one lever on it — structured rows in every index
 * response — and that is all this half needs to do. See `src/boot.css` for the
 * splash itself, `src/boot.js` for how long it stays up, and `build.mjs` for the
 * generated pair.
 *
 * Everything is read from disk on each render rather than imported as modules.
 * The Host process caches loaded modules, so anything compiled into JavaScript
 * here would keep whatever value it had at process start and need a restart for
 * every artwork swap, layout tweak or timing change; a file read picks the
 * current files up on the next page load. The reads are guarded by an mtime
 * check, and a missing or unreadable file keeps the last good text rather than
 * failing the index response over a decoration.
 *
 * `config.json` holds the one knob the settings panel cannot own: how long the
 * splash stays up. It is decided before any plugin runs, so the browser has no
 * say in it — the Host reads it here and publishes it as a custom property that
 * `boot.js` picks up.
 *
 * @module @local/june-nine-theme
 */
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createBalanceCache } from './balance.mjs';
import { askOnce } from './ask.mjs';
import { talkToFish } from './fish.mjs';
import { deleteArchived, listArchived } from './archive.mjs';

/** The generated files, as [row kind, absolute path]. */
const ROWS = [
  ['style', fileURLToPath(new URL('./boot.css', import.meta.url))],
  ['script', fileURLToPath(new URL('./boot.js', import.meta.url))],
];

/** The authored configuration file. */
const CONFIG = fileURLToPath(new URL('./config.json', import.meta.url));

/** Splash dwell used when the configuration is missing or unreadable. */
const DEFAULT_DWELL_MS = 3600;

/** Loopback route the mascot's bubble reads the account balance from. */
const BALANCE_ROUTE = '/june-nine/balance';

/** Loopback route behind the widget's one-shot question popover. */
const ASK_ROUTE = '/june-nine/ask';

/** Largest question body accepted, so a stray POST cannot buffer the process. */
const ASK_BODY_LIMIT_BYTES = 8_192;

/** Loopback route behind the big-blue-fish companion window. */
const FISH_ROUTE = '/june-nine/fish';

/** Archived-session housekeeping: what is there, and deleting it. */
const ARCHIVED_ROUTE = '/june-nine/archived';
const ARCHIVED_DELETE_ROUTE = '/june-nine/archived/delete';

/**
 * Required services.
 *
 * `webServer` is what the balance route mounts on. Both halves are web-only
 * (the client declares `platform: "web"`), so a composition without the web
 * server has no GUI for any of this to decorate.
 */
export const inject = ['webServer'];

/** Last text read successfully per path; also what an unreadable file falls back to. */
const cached = new Map();
/** mtime behind each cached entry, so a steady file is read only once. */
const cachedAt = new Map();

/**
 * Current text of one generated file.
 * @param ctx - Host context, used to report a read failure.
 * @param path - absolute path of the file.
 * @returns its text, or the last good one when it cannot be read.
 */
function read(ctx, path) {
  try {
    const { mtimeMs } = statSync(path);
    if (cachedAt.get(path) !== mtimeMs) {
      cached.set(path, readFileSync(path, 'utf8'));
      cachedAt.set(path, mtimeMs);
    }
  } catch (error) {
    ctx.logger?.warn?.(`june-nine: cannot read ${path}: ${String(error)}`);
  }
  return cached.get(path) ?? '';
}

/**
 * Splash dwell from `config.json`, clamped to something a person would wait for.
 * @param ctx - Host context, used to report a read failure.
 * @returns milliseconds.
 */
function bootDwell(ctx) {
  try {
    const config = JSON.parse(read(ctx, CONFIG));
    const dwell = Number(config?.boot?.dwellMs);
    if (Number.isFinite(dwell) && dwell >= 0) return Math.min(60000, Math.round(dwell));
  } catch {
    /* Missing or malformed: the default is the answer. */
  }
  return DEFAULT_DWELL_MS;
}

/**
 * Contribute the boot-screen stylesheet and dwell script to every rendered index.
 * @param ctx - this plugin's Host context.
 */
export function apply(ctx) {
  ctx.on('webserver/index-inject', (table) => {
    // The dwell travels as a custom property so the script row can stay a plain
    // file on disk; it is emitted first so it is in the head before the script.
    table.push({ kind: 'style', text: `:root{--jn-boot-dwell:${String(bootDwell(ctx))}}` });
    for (const [kind, path] of ROWS) {
      const text = read(ctx, path);
      if (text === '') continue;
      // A script row carries its own placement; the shell's splash node lives in
      // the body's mount point, so this has to be parsed before that mount happens.
      if (kind === 'script') table.push({ kind, placement: 'body', text });
      else table.push({ kind, text });
    }
  });

  /* The one thing this half does that is not a decoration: it reads the account
     balance with the stored API key and hands the browser a number. The key
     stays here — the page only ever sees `{ text, state }`. The read is cached
     and refreshed in the background, so a route hit never waits on the network
     and a burst of page loads costs one request. */
  const balance = createBalanceCache();
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: BALANCE_ROUTE,
    handler: async (request, response) => {
      if ((request.method ?? 'GET') !== 'GET') {
        response.writeHead(405);
        response.end();
        return;
      }
      /* `?fresh=1` waits for a live read instead of serving the cache. The
         widget asks for it right after a key switch, which is the one moment a
         two-minute-old number is actively misleading. */
      const fresh = new URL(request.url ?? '/', 'http://x').searchParams.get('fresh') === '1';
      const snapshot = fresh ? await balance.fresh() : balance();
      response.writeHead(200, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      });
      response.end(JSON.stringify(snapshot));
    },
  }), 'june-nine: balance route');

  /* A one-shot question endpoint for the widget's popover. Stateless by design:
     the body is one question, the answer is one string, and nothing is kept.
     A JSON content type is required because cross-origin requests carrying it
     are preflighted, and this route answers no preflight — so another page
     cannot spend the account's tokens through it. */
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ASK_ROUTE,
    handler: async (request, response) => {
      const reply = (status, payload) => {
        response.writeHead(status, {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        });
        response.end(JSON.stringify(payload));
      };

      if ((request.method ?? 'GET') !== 'POST') {
        reply(405, { ok: false, error: 'method' });
        return;
      }
      if (!String(request.headers['content-type'] ?? '').includes('application/json')) {
        reply(415, { ok: false, error: 'content-type' });
        return;
      }

      let raw = '';
      for await (const chunk of request) {
        raw += chunk;
        if (raw.length > ASK_BODY_LIMIT_BYTES) {
          reply(413, { ok: false, error: 'too-large' });
          return;
        }
      }

      let question = '';
      try {
        question = String(JSON.parse(raw)?.question ?? '').trim();
      } catch {
        reply(400, { ok: false, error: 'bad-json' });
        return;
      }
      if (question === '') {
        reply(400, { ok: false, error: 'empty-question' });
        return;
      }

      reply(200, await askOnce({ question }));
    },
  }), 'june-nine: ask route');

  /* The fish is a companion, not a work surface: its own route, its own state
     file, its own persona. Nothing it does touches a session. */
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: FISH_ROUTE,
    handler: async (request, response) => {
      const reply = (status, payload) => {
        response.writeHead(status, {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        });
        response.end(JSON.stringify(payload));
      };

      if ((request.method ?? 'GET') !== 'POST') {
        reply(405, { ok: false, error: 'method' });
        return;
      }
      if (!String(request.headers['content-type'] ?? '').includes('application/json')) {
        reply(415, { ok: false, error: 'content-type' });
        return;
      }

      let raw = '';
      for await (const chunk of request) {
        raw += chunk;
        if (raw.length > ASK_BODY_LIMIT_BYTES) {
          reply(413, { ok: false, error: 'too-large' });
          return;
        }
      }

      let message = '';
      try {
        message = String(JSON.parse(raw)?.message ?? '').trim();
      } catch {
        reply(400, { ok: false, error: 'bad-json' });
        return;
      }
      if (message === '') {
        reply(400, { ok: false, error: 'empty-message' });
        return;
      }

      const answer = await talkToFish(message);
      reply(answer.ok === true ? 200 : 502, answer);
    },
  }), 'june-nine: fish route');

  /* Archived-session housekeeping. Deleting is the only destructive action this
     bundle offers, so it is a separate route that requires the ids to be named
     explicitly — no "delete everything" parameter exists to be misused. */
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ARCHIVED_ROUTE,
    handler: async (request, response) => {
      const listed = await listArchived();
      response.writeHead(200, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      });
      response.end(JSON.stringify(listed));
    },
  }), 'june-nine: archived list route');

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ARCHIVED_DELETE_ROUTE,
    handler: async (request, response) => {
      const reply = (status, payload) => {
        response.writeHead(status, {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        });
        response.end(JSON.stringify(payload));
      };

      if ((request.method ?? 'GET') !== 'POST') {
        reply(405, { ok: false, error: 'method' });
        return;
      }
      if (!String(request.headers['content-type'] ?? '').includes('application/json')) {
        reply(415, { ok: false, error: 'content-type' });
        return;
      }

      let raw = '';
      for await (const chunk of request) {
        raw += chunk;
        if (raw.length > 65_536) {
          reply(413, { ok: false, error: 'too-large' });
          return;
        }
      }

      let ids;
      try {
        const parsed = JSON.parse(raw);
        ids = Array.isArray(parsed?.ids) ? parsed.ids.filter((id) => typeof id === 'string') : [];
      } catch {
        reply(400, { ok: false, error: 'bad-json' });
        return;
      }
      if (ids.length === 0) {
        reply(400, { ok: false, error: 'no-ids' });
        return;
      }

      const result = await deleteArchived(ids);
      reply(200, { ok: result.error === undefined, ...result });
    },
  }), 'june-nine: archived delete route');
}
