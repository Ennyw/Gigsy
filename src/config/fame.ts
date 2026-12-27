// People who have broken the real escrow (see /try-to-break-it). Add someone only once the
// break is proven: the transaction that took the ADA, or a test that fails before the fix.
export interface Legend {
  name: string;
  /** Their site or profile, if they want it linked. */
  url?: string;
  /** What they did, in one plain sentence. */
  how: string;
  /** Proof: a transaction or pull request. */
  proof: string;
  /** YYYY-MM-DD */
  date: string;
}

export const LEGENDS: Legend[] = [];
