// The one question both the bot and `npm run attack` ask about a transaction: did ADA leave
// the escrow in a way the contract promises it can't?
//
//   signers  payment key hashes the transaction required
//   spent    the locks it spent: { lovelace, creator, deadline }
//   outputs  { cred, lovelace }
//   from     when the transaction becomes valid (ms), or null if it doesn't say

/** What went wrong, in words, or null if this is the contract doing its job. */
export const broken = ({ signers, spent, outputs, from }) => {
  const [lock] = spent;
  if (!lock) return null;
  if (!lock.creator || !signers.includes(lock.creator)) return "It left without the poster's signature.";
  if (spent.length > 1) return 'One transaction emptied more than one lock.';
  const paid = outputs.some((o) => o.cred !== lock.creator && o.lovelace >= lock.lovelace);
  const late = from !== null && from > lock.deadline;
  return paid || late ? null : 'The poster got it out before the deadline without paying anyone in full.';
};
