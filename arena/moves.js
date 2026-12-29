// Everything anybody has really done: Round 1's record, and Round 2's thread. Round 2's moves come from
// the bot's verdicts, never from what people say about themselves, so nobody can make one up.
import { ROUND2 } from '../src/config/challenge.ts';
import { fromGitHub } from '../src/utils/github.ts';
import { isLogin } from './names.js';
import { fresh } from './thread.js';
import ROUND1 from './round-1.json';

/** What a move is worth. Trying counts too. */
export const POINTS = { robbery: 6, crown: 4, fix: 4, find: 3, safe: 2, unsafe: 1, held: 1 };
export const LEVEL = (n) => (n * (n - 1)) / 2, levelOf = (p) => Math.floor((1 + Math.sqrt(1 + 8 * Math.max(0, p))) / 2);

const KINDS = [[/^# New crown/, 'crown'], [/^# Fixed/, 'fix'], [/^# ROBBED/, 'robbery'], [/, it's safe: /, 'safe'], [/, no score this time\./, 'unsafe'], [/, the crown holds\./, 'held']];
/** One verdict from the bot, as a move. Null if it wasn't one: a question, a typo, or somebody over the limit. */
export const verdict = (c) => {
  const body = String(c.body ?? ''), who = /\*\*([^*\s]+)\*\*/.exec(body)?.[1], kind = KINDS.find(([r]) => r.test(body))?.[1];
  if (!kind || !isLogin(who)) return null;
  const n = (r) => { const m = r.exec(body); return m ? +m[1].replace(/,/g, '') : null; };
  return { round: 2, n: c.id, kind, who, at: c.created_at, cost: n(/, or ([\d,]+) lovelace/), needs: n(/The crown needs ([\d,]+) lovelace/), place: n(/It's number (\d+) of/),
    from: /robbed \*\*([^*]+)\*\*/.exec(body)?.[1] ?? /the crown holds\. (\S+)'s contract/.exec(body)?.[1] ?? '', held: /robbed \*\*[^*]+\*\* after ([^.]+)\./.exec(body)?.[1] ?? '' };
};
const OLD = { take: 'crown', self: 'crown', break: 'robbery', miss: 'safe', note: 'find' };
export const round1 = ROUND1.filter((e) => OLD[e.kind] && e.who).map((e, i) => ({ round: 1, n: i, kind: OLD[e.kind], who: e.who, cost: e.price ?? null, title: e.t, line: e.s }));

/** Round 2's moves, oldest first. Throws if GitHub can't be reached. */
export const readMoves = async (now = false) => {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const path = `issues/${ROUND2.thread}/comments?per_page=100&page=${page}`, list = await (now ? fresh(path) : fromGitHub(path, true));
    for (const c of list) { const m = c.user?.login === 'github-actions[bot]' ? verdict(c) : null; if (m) out.push(m); }
    if (list.length < 100) break;
  }
  return out;
};
export const pointsOf = (moves) => { const out = {}; for (const m of moves) out[m.who] = (out[m.who] ?? 0) + POINTS[m.kind]; return out; };
