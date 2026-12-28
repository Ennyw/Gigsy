// The challenge on /challenges. It has a GitHub issue, where its bot keeps the results.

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
