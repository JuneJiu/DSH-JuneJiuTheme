/**
 * One-shot question answering for the widget's popover.
 *
 * Deliberately stateless: a single user message, no system prompt, no history.
 * Nothing is stored, nothing is resumed, and the answer never enters a session's
 * transcript — which is the whole point of having it beside the chat instead of
 * inside it.
 *
 * The API key stays in the Host, as everywhere else in this bundle.
 */
import { readApiKey } from './balance.mjs';
import { join } from 'node:path';
import { homedir } from 'node:os';

/** Where the app keeps provider credentials. */
const CREDENTIALS = join(homedir(), '.dsh', '.credentials.yaml');

/** Chat endpoint; the same host the balance call uses. */
const CHAT_ENDPOINT = 'https://api.deepseek.com/chat/completions';

/** The model the app itself runs, so answers match what the session produces. */
const DEFAULT_MODEL = 'deepseek-flash';

/**
 * Ask one question, get one answer, remember nothing.
 * @param options - `question` (required), plus overrides for the endpoint, model,
 * credential path, fetch implementation, token cap and timeout.
 * @returns `{ ok: true, text }` or `{ ok: false, error }`.
 */
export async function askOnce(options = {}) {
  const {
    question,
    path = CREDENTIALS,
    endpoint = CHAT_ENDPOINT,
    model = DEFAULT_MODEL,
    fetch: fetchImpl = globalThis.fetch,
    maxTokens = 800,
    timeoutMs = 60_000,
  } = options;

  const trimmed = String(question ?? '').trim();
  if (trimmed === '') return { ok: false, error: 'empty-question' };

  const key = readApiKey(path);
  if (key === null) return { ok: false, error: 'no-key' };
  if (typeof fetchImpl !== 'function') return { ok: false, error: 'no-fetch' };

  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + key,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        model,
        /* One message, and no system prompt: there is nothing here to carry
           state, and nothing for a prompt to bias. */
        messages: [{ role: 'user', content: trimmed }],
        max_tokens: maxTokens,
        /* Thinking is on by default with effort `high`, which for a two-line
           question means the whole budget goes into reasoning and `content`
           comes back empty. A quick answer wants the direct reply. */
        thinking: { type: 'disabled' },
        stream: false,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    return { ok: false, error: 'unreachable' };
  }

  if (!response.ok) return { ok: false, error: 'http-' + String(response.status) };

  let body;
  try {
    body = await response.json();
  } catch {
    return { ok: false, error: 'bad-json' };
  }

  const text = body?.choices?.[0]?.message?.content;
  if (typeof text !== 'string' || text.trim() === '') return { ok: false, error: 'empty-answer' };
  return { ok: true, text: text.trim() };
}
