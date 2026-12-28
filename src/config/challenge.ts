// The challenges on /challenges. Each has a GitHub issue, where its bot keeps the results.

/** "Break our escrow": test ADA in the real contract on Preprod. It's an ordinary bounty, so private reports come in as applications. */
export const CHALLENGE = {
  /** What was locked, in test ADA. Change it with lockTx and bounty when there's a new lock. */
  ada: 5000,
  lockTx: '7b3adeb96e951954d90d8a39818bb4a73b9fee93e9f8844dd54b2a73f9de77fc',
  bounty: '/bounties/814a4f2a-af38-4db9-afcf-ebd31ba81ecd',
  /** Earlier prizes, still in there. */
  earlier: ['/bounties/dab3a3f6-1a24-462f-9bf3-e369029e82f5'],
  /** The poster's payment key hash, from the lock's datum. */
  posterKey: 'cf2433027286c1a5b77b52e533a7852833c01646c69b55d330a77f09',
  thread: 16,
};

/** "Make it cheaper". `thread` is its GitHub issue: 0 until it opens, and nothing links to it before then. */
export const CHEAPER = {
  thread: 20,
  /** What today's contract adds to the fee of an award, in lovelace (scripts/cheaper/judge.mjs). */
  today: 63486,
};

/** Both challenges run in rounds. What people find goes into a better contract, and the next round is about that one. */
export const ROUND = { n: 1, ends: '2026-12-28T20:00:00Z' };

/**
 * "Get robbed? Rob it back." The one challenge in Round 2: make the escrow cheaper, or rob the cheapest one.
 * `thread` is its GitHub issue. It's 0 until the round is launched, and nothing on the site links to it before then.
 */
export const ROUND2 = {
  n: 2,
  // The setting is only for looking at the page before then.
  thread: Number(process.env.REACT_APP_ROUND2_THREAD ?? 0),
  opens: '2026-12-30T20:00:00Z',
  /** When entries close. There are 24 hours of robberies after that. */
  ends: '2027-01-06T20:00:00Z',
  /** What our own contract adds to the fee of a payout, in lovelace (scripts/round2/judge.mjs). */
  today: 25818,
};

/** Whose challenges these are. Their entries count, and are marked as ours. */
export const OWNER = 'Ennyw';
export const REPO_URL = 'https://github.com/Ennyw/Gigsy';
