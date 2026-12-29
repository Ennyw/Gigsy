// Who holds the crown, and what changes it. This is only the rules: it never talks to GitHub, and never
// runs a contract. bot.mjs does both, and asks this what happens next.
//
// The state is what's hidden in the thread:
//   entries   every contract that scored: { login, award, at, url, id, reply, down? }. `down` says when it fell
//   crown     { login, entry, since, how }, or while a thief is fixing it { login, entry: null, since, how, fixBy }
//   reigns    everyone who has held it, oldest first: { login, award, at, how }
//   thefts    every robbery that counted: { login, from, award, held, at, url, also }
//   attacks   the transactions behind them, which every entry has to pass from then on
//   tries     how many honest attempts the crown contract has survived

export const CHEAPER = 0.99; // a new record has to be at least 1% cheaper
export const FIX_MS = 3_600_000;
export const WINDOW_MS = 24 * 3_600_000;

export const empty = () => ({ v: 2, seen: 0, since: null, entries: [], crown: null, reigns: [], thefts: [], attacks: [], used: [], today: {}, tries: 0 });
const ms = (at) => Date.parse(at);
export const same = (a, b) => String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase();

/** Contracts nobody has beaten, cheapest first. The earlier one wins a tie. */
export const standing = (s) => s.entries.filter((e) => !e.down).sort((a, b) => a.award - b.award || a.at.localeCompare(b.at));
export const entryOf = (s, id) => s.entries.find((e) => e.id === id) ?? null;
/** The contract people are trying to rob, or null if there isn't one right now. */
export const target = (s) => (s.crown?.entry ? entryOf(s, s.crown.entry) : null);

/** What part of the round it is: "soon", "open", "attack" (entries closed, robberies still on) or "over". */
export const phase = (round, at) => {
  const t = ms(at), ends = ms(round.ends);
  return t < ms(round.opens) ? 'soon' : t < ends ? 'open' : t < ends + WINDOW_MS ? 'attack' : 'over';
};

const crown = (s, login, entry, at, how, extra = {}) => {
  s.crown = { login, entry: entry?.id ?? null, since: at, how, ...extra };
  s.reigns.push({ login, award: entry?.award ?? null, at, how });
  s.tries = 0;
};
/** Hands it to the cheapest contract still standing, or to nobody. */
const inherit = (s, at) => {
  const [next] = standing(s);
  if (next) { crown(s, next.login, next, at, 'standing'); return next; }
  s.crown = null; s.tries = 0;
  return null;
};

/** The thief's hour is up. Gives { from, next } if that just happened, or null. */
export const tick = (s, at) => {
  if (!s.crown?.fixBy || ms(at) <= ms(s.crown.fixBy)) return null;
  const from = s.crown.login, when = s.crown.fixBy;
  return { from, next: inherit(s, when) };
};

/** What a contract has to cost to take the crown right now, or null if it can't be taken by being cheaper. */
export const needs = (s, login, today) => {
  if (s.crown?.fixBy) return same(s.crown.login, login) ? (standing(s)[0]?.award ?? today) - 1 : null;
  const t = target(s);
  return t ? Math.floor(t.award * CHEAPER) : today - 1;
};

/** A contract passed the judge. Gives { took, fixed } and adds it to the board. */
export const scored = (s, e, today) => {
  const limit = needs(s, e.login, today), fixed = !!s.crown?.fixBy && same(s.crown.login, e.login);
  s.entries.push(e);
  if (limit === null || e.award > limit) return { took: false, limit };
  if (fixed) {
    // Same reign: they've held it since the robbery.
    s.crown = { login: e.login, entry: e.id, since: s.crown.since, how: 'robbery' };
    s.reigns.at(-1).award = e.award; s.tries = 0;
  } else crown(s, e.login, e, e.at, 'cheaper');
  return { took: true, fixed, limit };
};

/**
 * The crown contract gave a wrong answer. `also` are the ids of other contracts that fell to the same attack.
 * Gives { own, held, fixBy, next }: `own` if they robbed themselves, which takes the crown off them but scores nothing.
 */
export const robbed = (s, { login, at, url, tx, also = [] }, open, now = at) => {
  const victim = target(s), from = s.crown.login, held = Math.max(0, ms(at) - ms(s.crown.since)), own = same(login, from);
  for (const id of [victim.id, ...also]) { const e = entryOf(s, id); if (e) e.down = at; }
  s.attacks.push(tx);
  if (!own) s.thefts.push({ login, from, award: victim.award, held, at, url, also: also.length });
  // Once entries have closed nobody can post a fix, so it goes straight to the next one standing.
  if (own || !open) return { own, held, next: inherit(s, at) };
  // The hour starts when the bot has answered, so a slow bot doesn't use it up.
  const fixBy = new Date(ms(now) + FIX_MS).toISOString();
  crown(s, login, null, at, 'robbery', { fixBy });
  return { own, held, fixBy };
};

/** Best thieves first: most robberies, then whoever got there first. */
export const thieves = (s) => {
  const by = new Map();
  for (const t of s.thefts) { const p = by.get(t.login) ?? { login: t.login, n: 0, last: '', fastest: Infinity }; p.n++; p.last = t.at; p.fastest = Math.min(p.fastest, t.held); by.set(t.login, p); }
  return [...by.values()].sort((a, b) => b.n - a.n || a.last.localeCompare(b.last));
};
/** Who a new entry goes past: [{ login, by }], the closest first. Whoever has the crown keeps their lead until it's taken. */
export const passed = (s, e, took) => {
  const best = cheapest({ entries: s.entries.filter((x) => x.id !== e.id) }), mine = best.find((x) => same(x.login, e.login));
  return best.filter((x) => !same(x.login, e.login) && x.award > e.award && (!mine || x.award < mine.award || (took && same(x.login, took))) && (took !== null || !same(x.login, s.crown?.login)))
    .map((x) => ({ login: x.login, by: x.award - e.award })).sort((a, b) => a.by - b.by);
};
/** Everyone's cheapest contract still standing. */
export const cheapest = (s) => { const seen = new Set(); return standing(s).filter((e) => !seen.has(e.login.toLowerCase()) && seen.add(e.login.toLowerCase())); };

export const howLong = (t) => {
  const m = Math.floor(t / 60_000), h = Math.floor(m / 60), d = Math.floor(h / 24), some = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  return m < 1 ? 'less than a minute' : h < 1 ? some(m, 'minute') : d < 1 ? `${some(h, 'hour')}${m % 60 ? ` ${some(m % 60, 'minute')}` : ''}` : `${some(d, 'day')}${h % 24 ? ` ${some(h % 24, 'hour')}` : ''}`;
};
