import { useEffect, useState } from 'react';
import { CHALLENGE } from '../config/challenge';

export interface BoardPlayer { login: string; gaps: number; attacks: number }
export interface BoardBreak { by: string | null; kind: 'chain' | 'practice'; proof: string }
export interface Board { players: BoardPlayer[]; breaks: BoardBreak[] }

const LOGIN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;

/** The scores the challenge bot keeps in the GitHub thread (scripts/challenge/board.mjs). */
export const parseBoard = (body: string): Board => {
  const m = /<!-- gigsy-scores (\{.*\}) -->/.exec(body);
  if (!m) return { players: [], breaks: [] };
  const s = JSON.parse(m[1]);
  return {
    players: Object.entries<any>(s.players ?? {})
      .filter(([login, p]) => LOGIN.test(login) && p.gaps?.length)
      .sort(([, a], [, b]) => b.gaps.length - a.gaps.length || a.n - b.n || String(a.at).localeCompare(b.at))
      .map(([login, p]) => ({ login, gaps: p.gaps.length, attacks: p.n })),
    breaks: (s.breaks ?? []).filter((b: any) => /^https:\/\/(github\.com|preprod\.cexplorer\.io)\//.test(b.proof) && (!b.by || LOGIN.test(b.by))),
  };
};

/** null until it has loaded, and if GitHub can't be reached. */
export const useBoard = () => {
  const [board, setBoard] = useState<Board | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`https://api.github.com/repos/Ennyw/Gigsy/issues/${CHALLENGE.thread}`, { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((issue) => { if (live) setBoard(parseBoard(issue.body ?? '')); })
      .catch(() => {});
    return () => { live = false; };
  }, []);
  return board;
};
