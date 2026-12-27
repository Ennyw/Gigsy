import { useEffect, useState } from 'react';
import { CHEAPER } from '../config/challenge';

export interface Entry { login: string; award: number; url: string }
export interface Record extends Entry { date: string }
export interface CheaperBoard { entries: Entry[]; records: Record[] }

const sound = (e: Entry) => /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(e.login) && Number.isFinite(e.award) && e.award > 0 && /^https:\/\/github\.com\//.test(e.url);

/** The scores the bot keeps in the GitHub thread (scripts/cheaper/board.mjs). */
export const parseCheaper = (body: string): CheaperBoard => {
  const m = /<!-- gigsy-cheaper (\{.*\}) -->/.exec(body);
  if (!m) return { entries: [], records: [] };
  const s = JSON.parse(m[1]);
  return {
    entries: Object.entries<any>(s.players ?? {})
      .filter(([, p]) => p.best)
      .sort(([, a], [, b]) => a.best - b.best || String(a.at).localeCompare(b.at))
      .map(([login, p]) => ({ login, award: p.best, url: p.url })).filter(sound),
    records: (s.records ?? []).filter(sound),
  };
};

/** null until it has loaded, and if GitHub can't be reached. */
export const useCheaper = () => {
  const [board, setBoard] = useState<CheaperBoard | null>(null);
  useEffect(() => {
    if (!CHEAPER.thread) return undefined;
    let live = true;
    fetch(`https://api.github.com/repos/Ennyw/Gigsy/issues/${CHEAPER.thread}`, { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((issue) => { if (live) setBoard(parseCheaper(issue.body ?? '')); })
      .catch(() => {});
    return () => { live = false; };
  }, []);
  return board;
};
