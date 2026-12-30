// Challenge 3's scores. This is only the rules: it never talks to GitHub, and never runs a contract.
//
// Everything is one number, in lovelace: what all the contracts cost you, added up. Until you've done one
// it counts at our own price, so everybody is in it from their first contract. A clan's number is worked
// out the same way, from the best its members have for each contract. Lower is better.
//
//   entries   everyone's best for each contract: { login, id, cost, lang, at, url, hash, reply }
//   clans     { login: { clan, at } }
//   firsts    { language: { login, id, at } }, for the first contract finished in it
//   bugs      transactions that caught a contract the judge had passed: { id, tx, login, at }
export const DAY = 86_400_000;
export const empty = () => ({ v: 3, seen: 0, since: null, entries: [], clans: {}, firsts: {}, bugs: [], used: [], today: {}, announced: [] });
const ms = (t) => Date.parse(t);
export const same = (a, b) => String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase();

export const phase = (round, at) => (ms(at) < ms(round.opens) ? 'soon' : ms(at) < ms(round.ends) ? 'open' : 'over');
/** When a contract opens: the first on the first evening, and one more every day after that. */
export const opensAt = (round, i) => new Date(ms(round.opens) + i * DAY).toISOString();
export const isOpen = (round, i, at) => ms(at) >= ms(opensAt(round, i));

/** One contract's entries, cheapest first. The earlier one wins a tie. */
export const table = (s, id) => s.entries.filter((e) => e.id === id).sort((a, b) => a.cost - b.cost || a.at.localeCompare(b.at));
/** Who has the crown. Only somebody who has beaten our own price can. */
export const crown = (s, id, par) => { const [e] = table(s, id); return e && e.cost < par[id] ? e : null; };

const add = (best, ids, par) => ids.reduce((n, id) => n + Math.min(par[id], best[id] ?? Infinity), 0);
const rank = (list) => list.sort((a, b) => a.total - b.total || b.done - a.done || a.at.localeCompare(b.at));
const collect = (s, ids, par, name) => {
  const by = new Map();
  for (const e of s.entries) {
    const n = ids.includes(e.id) ? name(e) : null; if (!n) continue;
    const p = by.get(n.toLowerCase()) ?? { name: n, best: {}, at: '', who: new Set() };
    p.best[e.id] = Math.min(p.best[e.id] ?? Infinity, e.cost); p.who.add(e.login); if (e.at > p.at) p.at = e.at; by.set(n.toLowerCase(), p);
  }
  return rank([...by.values()].map((p) => ({ name: p.name, total: add(p.best, ids, par), done: Object.keys(p.best).length, at: p.at, best: p.best, members: p.who.size })));
};
/** Everyone in the race, over the contracts that are open (`ids`). */
export const players = (s, ids, par) => collect(s, ids, par, (e) => e.login);
export const clans = (s, ids, par) => collect(s, ids, par, (e) => s.clans[e.login.toLowerCase()]?.clan ?? null);

/**
 * A contract passed the judge. Only somebody's best is kept.
 * Gives { better, before, crowned, from, first }: what it was before, whether it took the crown and from whom, and the language it's the first in.
 */
export const scored = (s, e, par) => {
  const old = s.entries.find((x) => x.id === e.id && same(x.login, e.login)), was = crown(s, e.id, par);
  const key = e.lang?.toLowerCase(), first = !!key && !s.firsts[key]; if (first) s.firsts[key] = { lang: e.lang, login: e.login, id: e.id, at: e.at };
  if (old && old.cost <= e.cost) return { better: false, before: old.cost, crowned: false, first };
  s.entries = [...s.entries.filter((x) => x !== old), e]; const now = crown(s, e.id, par);
  return { better: true, before: old?.cost ?? null, crowned: now === e && !same(was?.login, e.login), from: was?.login ?? null, first };
};
/** Joins one, starts one or leaves. Changing takes a day, so nobody can hop to whoever's winning. */
export const join = (s, login, clan, at) => {
  const key = login.toLowerCase(), now = s.clans[key];
  if (now && ms(at) - ms(now.at) < DAY) return { wait: new Date(ms(now.at) + DAY).toISOString(), clan: now.clan };
  // However they spell it, it's the clan that's already there.
  const there = Object.values(s.clans).find((c) => same(c.clan, clan))?.clan; s.clans[key] = { clan: clan === null ? null : there ?? clan, at };
  return { clan: s.clans[key].clan, started: clan !== null && !there };
};
