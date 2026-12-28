import { BREAKS, CLOSE, PLACES, ada, off } from '../../config/round1';
import type { Community } from '../../utils/community';
import type { Round2Board } from '../../utils/round2Board';

export interface Win { id: string; big: string; title: string; says: string; to: string }
const same = (a: string | null | undefined, b: string) => !!a && a.toLowerCase() === b.toLowerCase();
const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

/** What someone has done in the challenges, by the GitHub name they've connected. Best first. */
export const winsOf = (login: string, now: Round2Board | null, set: Community[] | null | undefined): Win[] => {
  const wins: Win[] = [];
  if (now) {
    const at = now.cheapest.findIndex((e) => same(e.login, login)), thief = now.thieves.find((t) => same(t.login, login)), holds = same(now.crown?.login, login);
    if (holds || at >= 0) wins.push({ id: 'cheap', big: holds ? '♛' : nth(at + 1), title: holds ? 'Has the crown' : 'Round 2, cheapest', says: at >= 0 ? `${ada(now.cheapest[at].award)} a payout` : 'Just robbed it', to: '/challenges' });
    if (thief) wins.push({ id: 'thief', big: `${thief.n}×`, title: 'Robbed the crown', says: `${thief.n} ${thief.n === 1 ? 'robbery' : 'robberies'} in Round 2`, to: '/challenges' });
  }
  const place = PLACES.findIndex((e) => same(e.login, login)), close = CLOSE.find((e) => same(e.login, login));
  if (place >= 0) wins.push({ id: 'round1', big: place ? nth(place + 1) : '♛', title: place ? 'Made escrow cheaper' : 'Won Round 1', says: `${ada(PLACES[place].award)} a payout, ${off(PLACES[place].award)} off`, to: '/round-1' });
  else if (close) wins.push({ id: 'round1', big: off(close.award), title: 'Made escrow cheaper', says: `${ada(close.award)} a payout in Round 1`, to: '/round-1' });
  const broke = BREAKS.findIndex((b) => same(b.by, login));
  if (broke >= 0) wins.push({ id: 'broke', big: nth(broke + 1), title: 'Broke the escrow', says: broke === 0 ? 'The first person to get in' : `Number ${broke + 1} to get in`, to: '/round-1' });
  for (const c of set ?? []) if (same(c.winner, login)) wins.push({ id: `c${c.n}`, big: '♛', title: c.title, says: `Won ${c.by}'s challenge`, to: `/challenges/${c.n}` });
  return wins.sort((a, b) => Number(b.big === '♛') - Number(a.big === '♛'));
};
