import { ROUND2 } from '../config/challenge';
import { isLogin, useThread } from './thread';

export interface Entry { login: string; award: number; at: string; url: string; down?: string }
/** Someone holding the crown, from `at` until the next one. `award` is null for a thief who hasn't posted a fix yet. */
export interface Reign { login: string; award: number | null; at: string; how: 'cheaper' | 'robbery' | 'standing' }
export interface Theft { login: string; from: string; award: number; held: number; at: string; url: string }
export interface Round2Board {
  /** Everyone's cheapest contract that nobody has robbed, cheapest first. */
  cheapest: Entry[];
  thieves: { login: string; n: number; fastest: number }[];
  /** Newest first. */
  thefts: Theft[];
  /** Oldest first. The last one has it now, unless `crown` is null. */
  reigns: Reign[];
  crown: { login: string; award: number | null; since: string; fixBy: string | null; url: string | null } | null;
  /** Failed robberies of the contract under the crown. */
  tries: number;
}

const date = (s: unknown) => typeof s === 'string' && !Number.isNaN(Date.parse(s));
const link = (s: unknown) => typeof s === 'string' && /^https:\/\/github\.com\//.test(s);
const cost = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0;

/** The scores the bot keeps (scripts/round2/board.mjs). */
export const parseRound2 = (body: string): Round2Board => {
  const m = /<!-- gigsy-round-2 (\{.*\}) -->/.exec(body), s = m ? JSON.parse(m[1]) : {};
  const entries: any[] = (s.entries ?? []).filter((e: any) => isLogin(e.login) && cost(e.award) && date(e.at) && link(e.url));
  const thefts: Theft[] = (s.thefts ?? []).filter((t: any) => isLogin(t.login) && isLogin(t.from) && cost(t.award) && date(t.at) && link(t.url) && Number.isFinite(t.held));
  const seen = new Set<string>(), by = new Map<string, { login: string; n: number; fastest: number; last: string }>();
  for (const t of thefts) {
    const p = by.get(t.login) ?? { login: t.login, n: 0, fastest: Infinity, last: '' };
    by.set(t.login, { login: t.login, n: p.n + 1, fastest: Math.min(p.fastest, t.held), last: t.at });
  }
  const c = s.crown, under = c?.entry ? entries.find((e) => e.id === c.entry) : null;
  return {
    cheapest: entries.filter((e) => !e.down).sort((a, b) => a.award - b.award || String(a.at).localeCompare(b.at)).filter((e) => !seen.has(e.login) && seen.add(e.login)),
    thieves: Array.from(by.values()).sort((a, b) => b.n - a.n || a.last.localeCompare(b.last)),
    thefts: [...thefts].reverse(),
    reigns: (s.reigns ?? []).filter((r: any) => isLogin(r.login) && date(r.at) && (r.award === null || cost(r.award))),
    crown: c && isLogin(c.login) && date(c.since) ? { login: c.login, award: under?.award ?? null, since: c.since, fixBy: date(c.fixBy) ? c.fixBy : null, url: under?.url ?? null } : null,
    tries: Number.isInteger(s.tries) ? s.tries : 0,
  };
};
export const useRound2 = () => useThread(ROUND2.thread, parseRound2, 61_000);

export const ada = (lovelace: number) => `${(lovelace / 1e6).toFixed(4)} ₳`;
export const cheaperBy = (lovelace: number) => `${((1 - lovelace / ROUND2.today) * 100).toFixed(1)}%`;
/** "3 hours 12 minutes" */
export const howLong = (ms: number) => {
  const m = Math.floor(ms / 60_000), h = Math.floor(m / 60), d = Math.floor(h / 24), some = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  return m < 1 ? 'under a minute' : h < 1 ? some(m, 'minute') : d < 1 ? `${some(h, 'hour')}${m % 60 ? ` ${some(m % 60, 'minute')}` : ''}` : `${some(d, 'day')}${h % 24 ? ` ${some(h % 24, 'hour')}` : ''}`;
};

const opens = Date.parse(ROUND2.opens), ends = Date.parse(ROUND2.ends);
export const LAST = ends + 24 * 3_600_000; // when the robberies stop too
export type Phase = 'soon' | 'open' | 'attack' | 'over';
export const phaseAt = (t: number): Phase => (t < opens ? 'soon' : t < ends ? 'open' : t < LAST ? 'attack' : 'over');
