/**
 * Balance reading for the floating bubble.
 *
 * Kept out of the plugin entry so it can be exercised without a Host context:
 * the entry registers a route, this module owns the credential lookup, the
 * request and the formatting.
 *
 * The API key never leaves the Host. The browser only ever sees a formatted
 * string over a loopback route, which is the whole reason this lives here and
 * not in the client half.
 */
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/** DeepSeek's balance endpoint: the same numbers the platform console shows. */
const BALANCE_ENDPOINT = 'https://api.deepseek.com/user/balance';

/** Where the app keeps provider credentials. */
const CREDENTIALS = join(homedir(), '.dsh', '.credentials.yaml');

/** How long a read stays fresh. Balance moves slowly; the console is not realtime either. */
export const BALANCE_TTL_MS = 120_000;

/**
 * Find the DeepSeek API key in the credential store.
 *
 * The file holds several unrelated secrets, so this looks for the key's shape
 * rather than a field name, and takes the first match.
 * @param path - credential file path.
 * @returns the key, or null when it cannot be found or read.
 */
export function readApiKey(path = CREDENTIALS) {
  try {
    const match = readFileSync(path, 'utf8').match(/sk-[A-Za-z0-9]{16,}/);
    return match === null ? null : match[0];
  } catch {
    return null;
  }
}

/**
 * Format an amount the way the app's account page does: two decimals, floored,
 * with a marker for crumbs below one cent.
 * @param amount - decimal string from the API.
 * @param currency - `CNY` or `USD`.
 * @returns display text, or null when unreadable.
 */
export function formatAmount(amount, currency) {
  const symbol = currency === 'CNY' ? '\u00a5' : '$';
  const value = Number.parseFloat(String(amount));
  if (!Number.isFinite(value)) return null;
  if (value === 0) return symbol + '0.00';
  if (value < 0) return '-' + symbol + (value > -0.01 ? '0.01' : Math.abs(value).toFixed(2));
  if (value < 0.01) return '<' + symbol + '0.01';
  return symbol + (Math.floor(value * 100) / 100).toFixed(2);
}

/**
 * Read the account balance with the stored API key.
 *
 * Every failure is a state, not an exception: the bubble has to be able to say
 * why it has no number.
 * @param options - `path` to the credential file, `endpoint` override, `fetch`
 * implementation, and a timeout in milliseconds.
 * @returns `{ text, state }` — `text` is display-ready when `state` is `ready`.
 */
export async function readBalance(options = {}) {
  const {
    path = CREDENTIALS,
    endpoint = BALANCE_ENDPOINT,
    fetch: fetchImpl = globalThis.fetch,
    timeoutMs = 15_000,
  } = options;

  const key = readApiKey(path);
  if (key === null) return { text: null, state: 'no-key' };
  if (typeof fetchImpl !== 'function') return { text: null, state: 'no-fetch' };

  let response;
  try {
    response = await fetchImpl(endpoint, {
      headers: { authorization: 'Bearer ' + key, accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    return { text: null, state: 'unreachable' };
  }
  if (!response.ok) return { text: null, state: 'http-' + String(response.status) };

  let body;
  try {
    body = await response.json();
  } catch {
    return { text: null, state: 'bad-json' };
  }

  const wallets = Array.isArray(body?.balance_infos) ? body.balance_infos : [];
  const wallet = wallets.find((item) => item?.currency === 'CNY') ?? wallets[0];
  if (wallet === undefined) return { text: null, state: 'no-wallet' };
  const text = formatAmount(wallet.total_balance, wallet.currency);
  return text === null ? { text: null, state: 'bad-amount' } : { text, state: 'ready' };
}

/**
 * A cache that never makes a request wait: it answers with the last read and
 * refreshes in the background once that read is stale.
 * @param options - forwarded to {@link readBalance}, plus `now` for tests.
 * @returns a reader returning `{ text, state }`.
 */
export function createBalanceCache(options = {}) {
  const { now = Date.now, ttlMs = BALANCE_TTL_MS } = options;
  let snapshot = { text: null, state: 'loading', at: 0 };
  let pending = null;

  /** Start a read, sharing one in flight between callers. */
  const begin = () => {
    pending = readBalance(options)
      .catch(() => ({ text: null, state: 'error' }))
      .then((next) => {
        snapshot = { ...next, at: now() };
      })
      .finally(() => {
        pending = null;
      });
    return pending;
  };

  /**
   * Read the current snapshot, starting a refresh when it is stale.
   * @returns the snapshot in hand.
   */
  const balance = () => {
    if (now() - snapshot.at > ttlMs && pending === null) void begin();
    return snapshot;
  };

  /**
   * Read live, ignoring the cache.
   *
   * Used after the API key changes: the key is read from disk on every request,
   * so a forced read is what makes a switched account show its own balance
   * immediately instead of up to a TTL later.
   * @returns the fresh snapshot once the request settles.
   */
  balance.fresh = async () => {
    await (pending ?? begin());
    return snapshot;
  };

  return balance;
}
