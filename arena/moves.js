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
/** Holding the crown is worth a point an hour. How long everybody has had it, from a list of { who, at } in order, until `end`. */
export const holding = (list, end) => { const out = {}; list.forEach((r, i) => { const ms = Math.max(0, (list[i + 1]?.at ?? end) - r.at); out[r.who] = (out[r.who] ?? 0) + ms; }); return out; };
export const hours = (ms) => Math.floor((ms ?? 0) / 3600e3);
export const add = (a, b) => { const out = { ...a }; for (const k of Object.keys(b)) out[k] = (out[k] ?? 0) + b[k]; return out; };
/** What everybody has, from what they've done and how long they've held the crown. */
export const pointsOf = (moves, held = {}) => { const out = {}; for (const m of moves) out[m.who] = (out[m.who] ?? 0) + POINTS[m.kind]; for (const n of Object.keys(held)) out[n] = (out[n] ?? 0) + hours(held[n]); return out; };
/** What winning one of the day's goals is worth. */
export const DAILY = 3;
const ukDay = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
/**
 * Two small goals a day, so there's something to win without leading. From everybody's entries, { who, cost, at, down }:
 *   jump    whoever cut the most off their own best that day, over all of it
 *   fresh   the cheapest first entry from somebody new
 * A contract that has been robbed doesn't count. The latest day comes last, and `done` is false until it's over.
 */
export const dailies = (entries, now, ends) => {
  const days = {}, today = ukDay(Math.min(now, ends)), best = {};
  for (const e of entries.filter((x) => !x.down && Date.parse(x.at) <= now).sort((a, b) => Date.parse(a.at) - Date.parse(b.at))) {
    const d = (days[ukDay(e.at)] ??= { from: {}, to: {}, fresh: null });
    if (best[e.who] === undefined) { if (!d.fresh || e.cost < d.fresh.cost) d.fresh = { who: e.who, cost: e.cost }; d.from[e.who] = e.cost; } else d.from[e.who] ??= best[e.who];
    best[e.who] = Math.min(best[e.who] ?? Infinity, e.cost); d.to[e.who] = best[e.who];
    if (d.fresh?.who === e.who) d.fresh.cost = best[e.who];
  }
  days[today] ??= { from: {}, to: {}, fresh: null };
  return Object.keys(days).sort().map((day) => {
    const { from, to, fresh } = days[day], jump = Object.keys(to).map((who) => ({ who, by: from[who] - to[who] })).filter((x) => x.by > 0).sort((a, b) => b.by - a.by)[0] ?? null;
    return { day, jump, fresh, done: day < today || now >= ends };
  });
};
/** The points from every day that's over. */
export const dailyPoints = (list) => { const out = {}; for (const d of list) if (d.done) for (const g of [d.jump, d.fresh]) if (g) out[g.who] = (out[g.who] ?? 0) + DAILY; return out; };
const time = (e) => { const [, d] = e.day.split(' '), [, h, mm, half] = /(\d+):(\d+)(am|pm)/.exec(e.at); return Date.UTC(2026, 11, +d, (h % 12) + (half === 'pm' ? 12 : 0), +mm); };
/** Who had the crown in Round 1, and until when. */
export const held1 = holding(ROUND1.filter((e) => e.kind === 'take' || e.kind === 'self').map((e) => ({ who: e.who, at: time(e) })), Date.UTC(2026, 11, 28, 20));
