// The challenge's own judge (scripts/round2), in a browser: the same rules, and Preprod's costs.
import { Impossible, build, contexts, load, run } from '../scripts/round2/world.mjs';

/** Tries a transaction somebody wrote: { opened, should }, or { no } if Preprod could never be sent it. */
export const checker = (hex, ours) => {
  const theirs = load(hex), real = load(ours);
  return (tx) => { try { const t = build(tx), shown = contexts(t); return { opened: !!run(theirs, t, shown), should: !!run(real, t, shown) }; } catch (e) { return { no: e instanceof Impossible ? e.message : 'I couldn’t read that transaction.' }; } };
};
