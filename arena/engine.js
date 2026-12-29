// Attacks a contract with the challenge's own judge (scripts/round2): the same rules, the same random
// transactions, and Preprod's costs. Only the seed is new, so nobody repeats what the judge has tried.
import { randomly } from '../scripts/round2/cases.mjs';
import { Impossible, allowed, build, contexts, load, run } from '../scripts/round2/world.mjs';

export const attacker = (hex, ours, seed) => {
  const theirs = load(hex), real = load(ours);
  let from = randomly(`${seed} 0`), n = 0, k = 0;
  return {
    /** One new random transaction: { tx, opened, broke }. */
    step() {
      if (++n % 5000 === 0) from = randomly(`${seed} ${++k}`);
      const { tx, t } = from.next().value, shown = contexts(t), opened = !!run(theirs, t, shown);
      return { tx, opened, broke: opened !== allowed(t) && opened !== !!run(real, t, shown) };
    },
    /** One that somebody wrote: { opened, should }, or { no } if Preprod could never be sent it. */
    check(tx) {
      try { const t = build(tx), shown = contexts(t); return { opened: !!run(theirs, t, shown), should: !!run(real, t, shown) }; } catch (e) { return { no: e instanceof Impossible ? e.message : 'I couldn’t read that transaction.' }; }
    },
  };
};
