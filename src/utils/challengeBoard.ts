import { useEffect, useState } from 'react';
import { CHALLENGE } from '../config/challenge';

export interface BoardPlayer { login: string; gaps: number; attacks: number }
export interface BoardBreak { by: string | null; kind: 'chain' | 'practice'; proof: string }
export interface Board { players: BoardPlayer[]; breaks: BoardBreak[]; attacks: number; people: number }

const LOGIN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;

/** The scores the challenge bot keeps in the GitHub thread (scripts/challenge/board.mjs). */
export const parseBoard = (body: string): Board => {
  const m = /<!-- gigsy-scores (\{.*\}) -->/.exec(body);
  if (!m) return { players: [], breaks: [], attacks: 0, people: 0 };
  const s = JSON.parse(m[1]);
  const everyone = Object.values<any>(s.players ?? {}).filter((p) => p.n > 0);
  return {
    attacks: everyone.reduce((sum, p) => sum + p.n, 0),
    people: everyone.length,
    players: Object.entries<any>(s.players ?? {})
      .filter(([login, p]) => LOGIN.test(login) && p.gaps?.length)
      .sort(([, a], [, b]) => b.gaps.length - a.gaps.length || a.n - b.n || String(a.at).localeCompare(b.at))
      .map(([login, p]) => ({ login, gaps: p.gaps.length, attacks: p.n })),
    breaks: (s.breaks ?? []).filter((b: any) => /^https:\/\/(github\.com|preprod\.cexplorer\.io)\//.test(b.proof) && (!b.by || LOGIN.test(b.by))),
  };
};

let once: Promise<Board> | null = null;
const load = () => (once ??= fetch(`https://api.github.com/repos/Ennyw/Gigsy/issues/${CHALLENGE.thread}`, { headers: { Accept: 'application/vnd.github+json' } })
  .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
  .then((issue) => parseBoard(issue.body ?? ''))
  .catch((e) => { once = null; throw e; }));

/** null until it has loaded, and if GitHub can't be reached. */
export const useBoard = () => {
  const [board, setBoard] = useState<Board | null>(null);
  useEffect(() => {
    let live = true;
    load().then((b) => { if (live) setBoard(b); }).catch(() => {});
    return () => { live = false; };
  }, []);
  return board;
};
