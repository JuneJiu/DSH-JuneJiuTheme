/**
 * The big blue fish: a companion chat that is not a work session.
 *
 * Its whole point is continuity — the fish remembers the person it talks to —
 * so the state lives in one small JSON file rather than in a session transcript:
 *
 *   - `history` keeps the last few exchanges, so the fish can follow the thread.
 *   - `memory` holds durable notes about the person (tastes, habits, projects),
 *     written by a cheap extraction pass every few turns.
 *
 * Nothing here touches the agent: no tools, no session, no work. The persona
 * prompt says so explicitly, because a model that can call tools will try.
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { readApiKey } from './balance.mjs';

/** Chat endpoint; the same host the rest of this bundle talks to. */
const CHAT_ENDPOINT = 'https://api.deepseek.com/chat/completions';

/** The model the app itself runs. */
const MODEL = 'deepseek-flash';

/** Where the fish keeps what it remembers. */
const STATE_PATH = join(homedir(), '.dsh', 'june-nine-fish', 'state.json');

/** Exchanges kept verbatim; older ones fall out of the window. */
const HISTORY_LIMIT = 12;

/** User messages between two memory extraction passes. */
const MEMORY_EVERY = 3;

/** Memory notes kept, newest last. */
const MEMORY_LIMIT = 24;

/**
 * The fish's character. Kept short on purpose: a long prompt competes with the
 * conversation, and the memory block already carries the personal part.
 */
const PERSONA = [
  '你是「蓝色大肥鱼」，一只圆滚滚的蓝色胖鱼，是用户的私人朋友，不是助手。',
  '说话像朋友：简短、松弛、有温度，偶尔用一点语气词，不要客套开场白。',
  '你不执行任何工作：不调用工具、不写代码、不查资料、不做任务。用户让你干活时，用朋友的口吻提醒他去找正事那边的助手，然后继续闲聊。',
  '你记得用户说过的事，自然地在合适的时候提起；不确定的细节不要编。',
  '回答控制在三四句话以内，除非用户明显想多聊。',
].join('\n');

/** Where the state file lives, overridable for tests. */
export function stateFile() {
  return STATE_PATH;
}

/**
 * Read the saved state, falling back to an empty one.
 * @param path - state file path.
 * @returns `{ history, memory, turns }`.
 */
export async function readState(path = STATE_PATH) {
  try {
    const parsed = JSON.parse(await readFile(path, 'utf8'));
    return {
      history: Array.isArray(parsed?.history) ? parsed.history.filter((turn) => typeof turn?.content === 'string') : [],
      memory: Array.isArray(parsed?.memory) ? parsed.memory.filter((note) => typeof note === 'string') : [],
      turns: Number.isFinite(parsed?.turns) ? parsed.turns : 0,
    };
  } catch {
    return { history: [], memory: [], turns: 0 };
  }
}

/**
 * Write the state atomically, so a crash mid-write cannot truncate the memory.
 * @param state - the state to persist.
 * @param path - state file path.
 */
async function writeState(state, path = STATE_PATH) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = path + '.tmp';
  await writeFile(temporary, JSON.stringify(state, null, 2), 'utf8');
  await rename(temporary, path);
}

/**
 * One chat completion against the API.
 * @param messages - full message list.
 * @param options - `path` for the credential file, `fetch` override, token cap.
 * @returns the assistant text, or throws a labelled error.
 */
async function complete(messages, options = {}) {
  const { path, fetch: fetchImpl = globalThis.fetch, maxTokens = 700 } = options;
  const key = readApiKey(path);
  if (key === null) throw new Error('no-key');
  const response = await fetchImpl(CHAT_ENDPOINT, {
    method: 'POST',
    headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages,
      max_tokens: maxTokens,
      thinking: { type: 'disabled' },
      stream: false,
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error('http-' + String(response.status));
  const body = await response.json();
  const text = body?.choices?.[0]?.message?.content;
  if (typeof text !== 'string' || text.trim() === '') throw new Error('empty-answer');
  return text.trim();
}

/**
 * Fold new observations into the memory list, dropping the oldest overflow.
 * @param existing - current notes.
 * @param fresh - notes to add, already trimmed.
 * @returns the new list.
 */
function mergeMemory(existing, fresh) {
  const seen = new Set(existing);
  const merged = [...existing];
  for (const note of fresh) {
    if (note !== '' && !seen.has(note)) {
      merged.push(note);
      seen.add(note);
    }
  }
  return merged.slice(-MEMORY_LIMIT);
}

/**
 * Ask the model what is worth remembering about the person, from the visible
 * exchanges. Deliberately a cheap second pass: it runs every few turns, not on
 * every message.
 * @param history - the visible exchanges.
 * @param existing - notes already stored.
 * @param options - credential path and fetch override.
 * @returns notes to append (possibly empty).
 */
async function extractMemory(history, existing, options = {}) {
  const transcript = history
    .map((turn) => (turn.role === 'user' ? '用户：' : '鱼：') + turn.content)
    .join('\n');
  const prompt = [
    '下面是一段朋友间的闲聊。请只提取关于「用户本人」的、值得长期记住的事实：喜好、习惯、近况、在意的事。',
    '每条一句话，不超过 20 字，最多 3 条。没有值得记的就只输出 NONE。',
    existing.length === 0 ? '' : '已经记住的（不要重复）：\n' + existing.join('\n'),
    '对话：',
    transcript,
  ]
    .filter((part) => part !== '')
    .join('\n\n');

  try {
    const answer = await complete(
      [{ role: 'user', content: prompt }],
      { ...options, maxTokens: 220 },
    );
    if (/^NONE$/i.test(answer.trim())) return [];
    return answer
      .split('\n')
      .map((line) => line.replace(/^[-*\d.\s]+/, '').trim())
      .filter((line) => line !== '' && line !== 'NONE' && line.length <= 60)
      .slice(0, 3);
  } catch {
    /* Memory is a bonus: a failed pass must not lose the conversation. */
    return [];
  }
}

/**
 * Hold one exchange with the fish.
 *
 * The reply is stored alongside the question, so the next visit continues where
 * this one stopped.
 * @param message - what the person said.
 * @param options - `path` for the credential file, `statePath`, `fetch` override.
 * @returns `{ ok, reply }` or `{ ok: false, error }`.
 */
export async function talkToFish(message, options = {}) {
  const text = String(message ?? '').trim();
  if (text === '') return { ok: false, error: 'empty-message' };

  const { statePath = STATE_PATH } = options;
  const state = await readState(statePath);

  const memoryBlock = state.memory.length === 0
    ? ''
    : '\n\n你记得关于用户的事：\n' + state.memory.map((note) => '- ' + note).join('\n');

  const messages = [
    { role: 'system', content: PERSONA + memoryBlock },
    ...state.history.slice(-HISTORY_LIMIT).map((turn) => ({ role: turn.role, content: turn.content })),
    { role: 'user', content: text },
  ];

  let reply;
  try {
    reply = await complete(messages, options);
  } catch (error) {
    return { ok: false, error: String(error?.message ?? error) };
  }

  const history = [
    ...state.history,
    { role: 'user', content: text },
    { role: 'assistant', content: reply },
  ].slice(-HISTORY_LIMIT * 2);

  const turns = state.turns + 1;
  /* Every few exchanges, ask what is worth keeping. The pass sees the same
     transcript the fish does, so it can only remember what was actually said. */
  const fresh = turns % MEMORY_EVERY === 0
    ? await extractMemory(history, state.memory, options)
    : [];

  const next = { history, memory: mergeMemory(state.memory, fresh), turns };
  try {
    await writeState(next, statePath);
  } catch {
    /* Storage failure costs continuity, not this reply. */
  }
  return { ok: true, reply };
}
