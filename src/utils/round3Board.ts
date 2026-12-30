import { ROUND3 } from '../config/challenge';
import { useThread } from './thread';

export type Entry3 = { login: string; id: string; cost: number; lang: string | null; at: string; url: string };
export type Level3 = { id: string; name: string; does: string; par: number; at: string };
export type Racer3 = { name: string; total: number; done: number; members: number; at: string };
export type Round3Board = { levels: Level3[]; start: number; players: Racer3[]; clans: Racer3[]; crowns: Record<string, Entry3 | undefined>; firsts: { lang: string; login: string; id: string }[]; clanOf: Record<string, string> };

const DAY = 86_400_000, OPENS = Date.parse(ROUND3.opens), isLogin = (s: unknown): s is string => typeof s === 'string' && /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(s), cost = (n: unknown): n is number => Number.isInteger(n) && (n as number) > 0, words = (s: unknown): s is string => typeof s === 'string' && s.length > 0 && s.length < 200;
export const COUNT = 8, ENDS = Date.parse(ROUND3.ends);
/** The next contract to open, or null once they all have. */
export const nextDrop = (t: number) => { for (let i = 0; i < COUNT; i++) if (OPENS + i * DAY > t) return { n: i + 1, at: OPENS + i * DAY }; return null; };
export const num = (n: number) => n.toLocaleString('en-GB');

/** The board the bot keeps, from the notes at the end of the thread. The same sums as scripts/round3/game.mjs. */
export const parseRound3 = (body: string): Round3Board | null => {
  const m = /<!-- gigsy-round-3 (\{.*\}) -->/.exec(body); if (!m) return null;
  const s = JSON.parse(m[1]), levels: Level3[] = (s.levels ?? []).filter((l: any) => words(l?.id) && words(l.name) && words(l.does) && cost(l.par)), par = Object.fromEntries(levels.map((l) => [l.id, l.par]));
  const entries: Entry3[] = (s.entries ?? []).filter((e: any) => isLogin(e?.login) && par[e.id] && cost(e.cost) && Number.isFinite(Date.parse(e.at)) && /^https:\/\/github\.com\//.test(e.url)).map((e: any) => ({ ...e, lang: words(e.lang) ? e.lang : null }));
  const clanOf: Record<string, string> = {}; for (const [k, c] of Object.entries<any>(s.clans ?? {})) if (words(c?.clan)) clanOf[k] = c.clan;
  const collect = (name: (e: Entry3) => string | undefined): Racer3[] => {
    const by = new Map<string, { name: string; best: Record<string, number>; at: string; who: Set<string> }>();
    for (const e of entries) { const n = name(e); if (!n) continue; const p = by.get(n.toLowerCase()) ?? { name: n, best: {}, at: '', who: new Set<string>() }; p.best[e.id] = Math.min(p.best[e.id] ?? Infinity, e.cost); p.who.add(e.login); if (e.at > p.at) p.at = e.at; by.set(n.toLowerCase(), p); }
    return Array.from(by.values()).map((p) => ({ name: p.name, total: levels.reduce((t, l) => t + Math.min(l.par, p.best[l.id] ?? Infinity), 0), done: Object.keys(p.best).length, members: p.who.size, at: p.at })).sort((a, b) => a.total - b.total || b.done - a.done || a.at.localeCompare(b.at));
  };
  const crowns: Record<string, Entry3 | undefined> = {}; for (const l of levels) crowns[l.id] = entries.filter((e) => e.id === l.id && e.cost < l.par).sort((a, b) => a.cost - b.cost || a.at.localeCompare(b.at))[0];
  return { levels, start: levels.reduce((t, l) => t + l.par, 0), players: collect((e) => e.login), clans: collect((e) => clanOf[e.login.toLowerCase()]), crowns, clanOf, firsts: Object.values<any>(s.firsts ?? {}).filter((f) => words(f?.lang) && isLogin(f.login)) };
};
export const useRound3 = () => useThread(ROUND3.thread, parseRound3, 61_000);
