// How Round 1 ended. It's finished, so this is all there is: no bot, and nothing to load.
import { REPO_URL } from './challenge';

/** What the old contract added to the fee of a payout, in lovelace. */
export const BEFORE = 63486;
export const WINNER = 'ramosn';
export const CHEAPER_THREAD = `${REPO_URL}/issues/20`, BREAK_THREAD = `${REPO_URL}/issues/16`;

export interface Effort { login: string; award: number; at: string; url: string; record: boolean }
/** Every safe entry, oldest first: when, who, what a payout cost, its comment, and 1 if it took the record. */
const ALL: [string, string, number, number, (0 | 1)][] = [
  ['2026-12-27T15:23:36Z', 'Ennyw', 50002, 8123716259, 1],
  ['2026-12-27T15:30:11Z', 'MoFayaz', 61314, 8123846060, 0],
  ['2026-12-27T16:08:42Z', 'MoFayaz', 34101, 8124617168, 1],
  ['2026-12-27T16:20:14Z', 'Ennyw', 28786, 8124851584, 1],
  ['2026-12-27T16:20:21Z', 'MoFayaz', 30381, 8124853611, 0],
  ['2026-12-27T18:09:47Z', 'ramosn', 24090, 8127046179, 1],
  ['2026-12-27T18:17:37Z', 'ramosn', 23557, 8127204289, 1],
  ['2026-12-27T18:18:40Z', 'ramosn', 22884, 8127225560, 1],
  ['2026-12-27T18:27:55Z', 'ramosn', 21163, 8127407814, 1],
  ['2026-12-27T18:55:23Z', 'ramosn', 20360, 8127949768, 1],
  ['2026-12-27T21:08:30Z', 'Ennyw', 18360, 8130510701, 1],
  ['2026-12-27T22:20:37Z', 'iamwilco', 17547, 8131903476, 1],
  ['2026-12-27T23:37:44Z', 'Ennyw', 14862, 8133362400, 1],
  ['2026-12-27T23:57:24Z', 'ramosn', 14443, 8133717747, 1],
  ['2026-12-28T00:12:37Z', 'Posada-bot', 14001, 8134016919, 1],
  ['2026-12-28T00:51:28Z', 'ramosn', 13859, 8134806183, 1],
  ['2026-12-28T01:06:35Z', 'Ennyw', 13710, 8135104971, 1],
  ['2026-12-28T02:30:06Z', 'ramosn', 13572, 8136769998, 1],
  ['2026-12-28T09:08:41Z', 'iamwilco', 13295, 8145250577, 1],
  ['2026-12-28T13:53:07Z', 'Ryun1', 13053, 8152487884, 1],
  ['2026-12-28T17:29:01Z', 'Ryun1', 12856, 8158556950, 1],
  ['2026-12-28T18:20:15Z', 'Ryun1', 13157, 8159935336, 0],
  ['2026-12-28T18:42:26Z', 'ramosn', 13002, 8160557332, 0],
  ['2026-12-28T19:31:34Z', 'Ryun1', 12755, 8161858577, 0],
  ['2026-12-28T19:41:36Z', 'ramosn', 12701, 8162120222, 1],
  ['2026-12-28T19:53:38Z', 'kenerik', 18269, 8162431545, 0],
  ['2026-12-28T19:54:26Z', 'thenic95', 12715, 8162452570, 0],
  ['2026-12-28T19:57:10Z', 'Ryun1', 12701, 8162523205, 0],
  ['2026-12-28T19:58:20Z', 'ramosn', 12588, 8162553254, 1],
  ['2026-12-28T19:58:43Z', 'Ryun1', 12464, 8162563015, 0],
  ['2026-12-28T19:58:48Z', 'Ryun1', 12702, 8162565169, 0],
];
export const EFFORTS: Effort[] = ALL.map(([at, login, award, comment, record]) => ({ at, login, award, url: `${CHEAPER_THREAD}#issuecomment-${comment}`, record: !!record }));

/**
 * These refuse one payout that the real contract allows: to a script whose hash is the same as the poster's key.
 * That's stricter, not riskier, and nobody knew until Ryun1 pointed it out. But the rule was the same answer every time.
 */
const STRICTER = new Set([8130510701, 8131903476, 8133362400, 8134016919, 8135104971, 8145250577, 8152487884, 8158556950, 8162563015].map((c) => `${CHEAPER_THREAD}#issuecomment-${c}`));
const best = (list: Effort[]) => { const seen = new Set<string>(); return [...list].sort((a, b) => a.award - b.award || a.at.localeCompare(b.at)).filter((e) => !seen.has(e.login) && seen.add(e.login)); };
/** Everyone's best entry that gave the same answer every time. */
export const PLACES = best(EFFORTS.filter((e) => !STRICTER.has(e.url)));
/** Anyone whose cheapest entry was one of the stricter ones. */
export const CLOSE = best(EFFORTS).filter((e) => STRICTER.has(e.url));

/** Someone who got past the contract, and the transaction that shows it. */
export interface Break { by: string; proof: string }
const tx = (hash: string) => `https://preprod.cexplorer.io/tx/${hash}`;
export const BREAKS: Break[] = [
  { by: 'MoFayaz', proof: tx('3808c7d9bcfcf7dacc85761ec998427faa91bae575d039b2cc95fe9344e56ed3') },
  { by: 'ItsDaveB', proof: tx('e9cc92613d1db2ca4ce62bd5bd85d80da5c5d11ede2e957516c053901b016f66') },
];
/** Test ADA the host put in the old contract for people to take. Nobody did. These are ordinary bounties. */
export const PRIZES = ['/bounties/814a4f2a-af38-4db9-afcf-ebd31ba81ecd', '/bounties/dab3a3f6-1a24-462f-9bf3-e369029e82f5'];
/** The payment key hash of whoever put it there. */
export const POSTER_KEY = 'cf2433027286c1a5b77b52e533a7852833c01646c69b55d330a77f09';

export const ada = (lovelace: number) => `${(lovelace / 1e6).toFixed(4)} ₳`;
export const off = (lovelace: number) => `${((1 - lovelace / BEFORE) * 100).toFixed(1)}%`;
