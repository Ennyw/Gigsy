// The challenge on /challenges. It has a GitHub issue, where its bot keeps the results.

/**
 * "Get robbed? Rob it back." The one challenge in Round 2: make the escrow cheaper, or rob the cheapest one.
 * `thread` is its GitHub issue. At 0, nothing on the site links to the round.
 */
export const ROUND2 = {
  n: 2,
  // The setting is only for trying the page with another thread.
  thread: Number(process.env.REACT_APP_ROUND2_THREAD ?? 47),
  opens: '2026-12-28T21:55:00Z',
  /** When entries close. There are 24 hours of robberies after that. */
  ends: '2027-01-04T20:00:00Z',
  /** What our own contract adds to the fee of a payout, in lovelace (scripts/round2/judge.mjs). */
  today: 25818,
};

/**
 * "Write it in anything." Challenge 3: eight small contracts, in any language, and the cheapest
 * holds its crown. Clans are optional. `thread` is its GitHub issue. At 0, nothing links to it and its bot does nothing.
 */
export const ROUND3 = {
  n: 3,
  thread: Number(process.env.REACT_APP_ROUND3_THREAD ?? 0),
  /** Whether the site and the race have changed over to it. The thread can open before that. */
  on: Boolean(process.env.REACT_APP_ROUND3_THREAD),
  /** Says on the site that it's coming, and that Round 2 closes when it does. */
  next: true,
  /** When all eight contracts open. */
  opens: '2026-12-30T18:00:00Z',
  ends: '2027-01-09T20:00:00Z',
};

/** Whose challenges these are. Their entries count, and are marked as ours. */
export const OWNER = 'Ennyw';
export const REPO_URL = 'https://github.com/Ennyw/Gigsy';
