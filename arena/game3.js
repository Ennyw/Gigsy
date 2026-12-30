// Challenge 3 in the race: a new contract every evening, in any language, and clans if people want them.
// Everything comes from the bot's own replies and the board it keeps, so nobody can make a move up.
// A racer's cost is what every open contract costs them, added up, and one they haven't done counts at ours.
import { ROUND3 } from '../src/config/challenge.ts';
import { fromGitHub } from '../src/utils/github.ts';
import { isLogin } from './names.js';
import { fresh } from './thread.js';

/** Our own contracts run too, so there's always somebody to beat. */
export const PACER = '~ours', EMPTY = { levels: [], clans: {}, firsts: [], crowns: {} };
const n = (t) => (t === undefined ? null : +t.replace(/,/g, '')), short = (id) => id.toString(16).padStart(12, '0').slice(-12), low = (t) => t.toLowerCase();
/** What one of the bot's replies says happened, or null. */
export const read3 = (c, levels) => {
  const body = String(c.body ?? ''), who = /\*\*([^*\s]+)\*\*, /.exec(body)?.[1], find = (name) => levels.find((l) => low(l.name) === low(name ?? ''));
  const caught = /good catch, thank you\. (.+?): that transaction gets a wrong answer from your (.+?) contract/.exec(body);
  if (!isLogin(who)) return null;
  if (caught) return { kind: 'find', who, at: c.created_at, n: c.id, level: find(caught[2]), fell: [...caught[1].matchAll(/@([\w-]+)/g)].map((m) => m[1]) };
  const m = /, ([a-z][a-z0-9 -]{1,40}?) works(?: in (.{1,40}?))?: it agreed with ours on all ([\d,]+) transactions\. It costs \*\*([\d,]+) lovelace\*\* \((\d+) bytes, ([\d,]+) mem, ([\d,]+) cpu\)/i.exec(body);
  if (m) { const level = find(m[1]); return level ? { kind: /^# New crown/.test(body) ? 'crown' : 'safe', who, at: c.created_at, n: c.id, level, lang: m[2] ?? '', checks: n(m[3]), one: n(m[4]), bytes: +m[5], mem: n(m[6]), cpu: n(m[7]), better: !/nothing changes/.test(body), first: /That's the first/.test(body) } : null; }
  return /, not yet\. /.test(body) ? { kind: 'unsafe', who, at: c.created_at, n: c.id } : null;
};
/** The whole race, from every reply in order. */
export const fold = (list, s) => {
  const levels = s.levels ?? [], start = levels.reduce((t, l) => t + l.par, 0), best = {}, field = [{ who: PACER, cost: start, at: ROUND3.opens }], moves = [];
  const reigns = [{ id: short(0), who: PACER, at: ROUND3.opens, how: 'crown', cost: start, from: '', fixBy: '', url: '' }], total = (who) => levels.reduce((t, l) => t + Math.min(l.par, best[who]?.[l.id] ?? Infinity), 0);
  const latest = () => { const out = {}; for (const e of field) out[e.who] = e; return Object.values(out).sort((a, b) => a.cost - b.cost || Date.parse(a.at) - Date.parse(b.at)); };
  for (const c of list) {
    const m = read3(c, levels); if (!m) continue; const top = reigns.at(-1);
    if (m.kind === 'find') { for (const who of m.fell) if (best[who]?.[m.level?.id] !== undefined) { delete best[who][m.level.id]; field.push({ who, cost: total(who), at: m.at }); } }
    if ((m.kind === 'crown' || m.kind === 'safe') && m.better) { (best[m.who] ??= {})[m.level.id] = m.one; m.cost = total(m.who); field.push({ who: m.who, cost: m.cost, at: m.at }); } else if (m.kind === 'safe') m.cost = total(m.who);
    moves.push(m);
    const [first] = latest(); if (first.who !== top.who ? first.cost < (field.findLast((e) => e.who === top.who)?.cost ?? Infinity) : first.cost < top.cost) { const lead = { ...m, id: short(m.n), who: first.who, at: m.at, how: 'crown', cost: first.cost, from: '', fixBy: '', url: `https://github.com/Ennyw/Gigsy/issues/${ROUND3.thread}#issuecomment-${m.n}` }; if (m.who === first.who) m.leads = true; reigns.push(lead); }
    else if (first.cost > top.cost) top.cost = first.cost;
  }
  const crowns = {}; for (const l of levels) { const [e] = (s.entries ?? []).filter((x) => x.id === l.id && x.cost < l.par).sort((a, b) => a.cost - b.cost || a.at.localeCompare(b.at)); if (e && isLogin(e.login)) crowns[l.id] = e; }
  return { reigns, field, moves, levels, crowns, clans: Object.fromEntries(Object.entries(s.clans ?? {}).filter(([, c]) => c?.clan).map(([k, c]) => [k, String(c.clan)])), firsts: Object.values(s.firsts ?? {}).filter((f) => isLogin(f.login)), entries: (s.entries ?? []).filter((e) => isLogin(e.login)), start };
};
let last = null;
/** { reigns, field, moves, levels, crowns, clans, firsts }. Asked for twice at once, it only reads the thread once. */
export const readGame3 = (now = false) => (last && Date.now() - last.at < 1500 ? last.p : (last = { at: Date.now(), p: (async () => {
  const get = (path) => (now ? fresh(path) : fromGitHub(path, true)), body = String((await get(`issues/${ROUND3.thread}`)).body ?? ''), m = /<!-- gigsy-round-3 (\{.*\}) -->/.exec(body), s = m ? JSON.parse(m[1]) : {}, all = [];
  for (let page = 1; page <= 12; page++) { const list = await get(`issues/${ROUND3.thread}/comments?per_page=100&page=${page}`); all.push(...list.filter((c) => c.user?.login === 'github-actions[bot]')); if (list.length < 100) break; }
  return fold(all, s);
})() }).p);
/** Everybody's cost at a moment. */
export const costsAt = (field, t) => { const out = {}; for (const e of field) if (Date.parse(e.at) <= t || e.who === PACER) out[e.who] = e.cost; return out; };
/** Each clan, by the best its members have for each contract. */
export const clansOf = (g, entries) => { const by = {}; for (const e of entries) { const c = g.clans[low(e.login)]; if (!c || !g.levels.some((l) => l.id === e.id)) continue; const q = (by[low(c)] ??= { name: c, best: {}, who: new Set() }); q.best[e.id] = Math.min(q.best[e.id] ?? Infinity, e.cost); q.who.add(e.login); } return Object.values(by).map((c) => ({ name: c.name, members: c.who.size, total: g.levels.reduce((t, l) => t + Math.min(l.par, c.best[l.id] ?? Infinity), 0) })).sort((a, b) => a.total - b.total); };
/** When the next contract opens, or null once they all have. */
export const nextDrop = (t = Date.now(), count = 8) => { for (let i = 0; i < count; i++) { const at = Date.parse(ROUND3.opens) + i * 864e5; if (at > t) return { n: i + 1, at }; } return null; };
