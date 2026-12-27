import { CHEAPER } from '../config/challenge';
import { isLogin, useThread } from './thread';

export interface Entry { login: string; award: number; url: string }
/** One entry that was safe and cheaper than our contract. */
export interface Effort extends Entry { at: string; record: boolean }
export interface CheaperBoard { entries: Entry[]; records: Entry[]; efforts: Effort[] }

const sound = (e: Entry) => isLogin(e.login) && Number.isFinite(e.award) && e.award > 0 && /^https:\/\/github\.com\//.test(e.url);

/** The scores the bot keeps (scripts/cheaper/board.mjs). */
export const parseCheaper = (body: string): CheaperBoard => {
  const m = /<!-- gigsy-cheaper (\{.*\}) -->/.exec(body);
  const s = m ? JSON.parse(m[1]) : {};
  return {
    entries: Object.entries<any>(s.players ?? {})
      .filter(([, p]) => p.best)
      .sort(([, a], [, b]) => a.best - b.best || String(a.at).localeCompare(b.at))
      .map(([login, p]) => ({ login, award: p.best, url: p.url })).filter(sound),
    records: (s.records ?? []).filter(sound),
    efforts: (s.history ?? []).filter((e: Effort) => sound(e) && !Number.isNaN(Date.parse(e.at))),
  };
};
export const useCheaper = () => useThread(CHEAPER.thread, parseCheaper);

export const ada = (lovelace: number) => `${(lovelace / 1e6).toFixed(4)} ₳`;
export const cheaperBy = (lovelace: number) => `${((1 - lovelace / CHEAPER.today) * 100).toFixed(1)}%`;
