// The open challenge on /try-to-break-it: real test ADA in the real contract on Preprod.
// It is an ordinary bounty: `lockTx` is the transaction that locked it, and reports come
// in as applications, which only the poster and the sender can read.
// While `lockTx` is empty the page says the challenge hasn't opened yet.
export const CHALLENGE = {
  lockTx: '10b38e2b52c940a29f18ef8bcc41e3ffc13c054a3c0d1fb87e8450a736cef251',
  bounty: '/bounties/dab3a3f6-1a24-462f-9bf3-e369029e82f5',
  /** The poster's payment key hash, from the lock's datum. */
  posterKey: 'cf2433027286c1a5b77b52e533a7852833c01646c69b55d330a77f09',
  /** The GitHub issue people attack from. scripts/challenge/bot.mjs answers there and keeps the scores. */
  thread: 16,
};

/** "Make it cheaper". `thread` is its GitHub issue: 0 until it opens, and nothing links to it before then. */
export const CHEAPER = {
  thread: 0,
  /** What today's contract adds to the fee of an award, in lovelace (scripts/cheaper/judge.mjs). */
  today: 63486,
};

export const REPO_URL = 'https://github.com/Ennyw/Gigsy';
