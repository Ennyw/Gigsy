import type { Break } from '../../utils/challengeBoard';
import { ada, cheaperBy, type CheaperBoard } from '../../utils/cheaperBoard';
import type { Community } from '../../utils/community';

export interface Win { id: string; big: string; title: string; says: string; to: string }
const same = (a: string | null | undefined, b: string) => !!a && a.toLowerCase() === b.toLowerCase();
const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

/** What someone has done in the challenges, by the GitHub name they've connected. Best first. */
export const winsOf = (login: string, breaks: Break[] | null, board: CheaperBoard | null, set: Community[] | null | undefined): Win[] => {
  const wins: Win[] = [];
  const at = board?.entries.findIndex((e) => same(e.login, login)) ?? -1;
  if (board && at >= 0) {
    const e = board.entries[at], holds = same(board.records[board.records.length - 1]?.login, login);
    wins.push({ id: 'cheaper', big: holds ? '♛' : nth(at + 1), title: holds ? 'Holds the record' : 'Make it cheaper', says: `${ada(e.award)} a payout, ${cheaperBy(e.award)} off`, to: '/make-it-cheaper' });
  }
  const broke = breaks?.findIndex((b) => same(b.by, login)) ?? -1;
  if (broke >= 0) wins.push({ id: 'broke', big: nth(broke + 1), title: 'Broke the escrow', says: broke === 0 ? 'The first person to get in' : `Number ${broke + 1} to get in`, to: '/break-our-escrow' });
  for (const c of set ?? []) if (same(c.winner, login)) wins.push({ id: `c${c.n}`, big: '♛', title: c.title, says: `Won ${c.by}'s challenge`, to: `/challenges/${c.n}` });
  return wins.sort((a, b) => Number(b.big === '♛') - Number(a.big === '♛'));
};
