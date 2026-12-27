// The "Make it cheaper" thread: its text, and the scores hidden in it.
import { ada } from './entry.mjs';

const SITE = 'https://gigsy-demo.vercel.app/make-it-cheaper';
const REPO = 'https://github.com/Ennyw/Gigsy/blob/main';
export const empty = () => ({ v: 1, seen: 0, since: null, players: {}, records: [], used: [], history: [] });
export const read = (body) => {
  const m = /<!-- gigsy-cheaper (\{.*\}) -->/.exec(body ?? '');
  // Scores that are there but can't be read must stop the bot. Starting again would wipe them.
  if (!m && /<!-- gigsy-cheaper /.test(body ?? '')) throw new Error('The saved scores are damaged. Fix the end of the thread by hand.');
  return m ? { ...empty(), ...JSON.parse(m[1]) } : empty();
};
export const ranked = (s) => Object.entries(s.players).filter(([, p]) => p.best)
  .map(([login, p]) => ({ login, ...p })).sort((a, b) => a.best - b.best || a.at.localeCompare(b.at));
const OWNER = 'Ennyw'; // plays by the same rules, but people should know whose challenge it is
const link = (login) => `[${login}](https://github.com/${login})${login === OWNER ? ' (host)' : ''}`;

export const write = (s, today) => {
  const top = ranked(s).slice(0, 25), record = s.records.at(-1);
  const less = (n) => `${((1 - n / today) * 100).toFixed(1)}%`;
  return `Escrow is a contract that holds money until everyone has done their part. Trades, marketplaces and bounties on Cardano all rely on it. A smaller contract means lower fees for everyone who uses one.

This one, the contract Gigsy uses, adds **${ada(today)}** to the fee of every payout. Make it add less, without making it any less safe. It's all open source, so any project can learn from your entry.

**Round 1 ends on Monday 28 December 2026 at 8pm UK time (3pm in New York).** Then the holes and savings people have found go into a better contract, and Round 2 starts on that one. Round 1's contract has a known hole, and entries have to behave exactly like it, so please don't use any of them for real.

**This is just for fun.** Preprod is Cardano's test network, so there's no real money to win, only bragging rights.

${record ? `**The record is ${ada(record.award)}, ${less(record.award)} cheaper, held by ${link(record.login)}.**` : '**Nobody has beaten it yet, so the first safe entry that does takes the record.**'}

## Enter

1. Start from [the contract](${REPO}/bounty/bounty/validators/escrow.ak). Write yours in Aiken, or anything else that compiles to Plutus V3.
2. Check it on your own computer: \`npm run cheaper -- my-escrow/plutus.json\`. [CHEAPER.md](${REPO}/CHEAPER.md) has the steps.
3. Comment here with the \`compiledCode\`. A bot replies in a minute or two.

\`\`\`
/cheaper
your compiledCode, which is one long line of numbers and letters
\`\`\`

**With an AI agent:** [copy the prompt](${SITE}#start) into Claude Code, Codex or similar.

## How it's judged

- **Safe:** it has to give the same answer as the real contract to more than 250 transactions, from simple thefts to awkward edge cases. One wrong answer and it doesn't score.
- **Cheap:** the score is what it adds to the fee of an award, from its size and running time at Preprod's prices. Refunds can't cost more than they do today.
- **The record** has to be beaten by 1% or more. Everyone keeps their best score on the board.

## Leaderboard

${top.length ? `| | Player | Cost per award | Cheaper by |\n| --- | --- | --- | --- |\n${top.map((p, i) => `| ${i + 1} | ${link(p.login)} | [${ada(p.best)}](${p.url}) | ${less(p.best)} |`).join('\n')}` : 'Nobody is on it yet.'}
${s.records.length ? `\n**Records so far**\n\n${[...s.records].reverse().map((r) => `- ${ada(r.award)} by ${link(r.login)}, ${r.date}`).join('\n')}\n` : ''}
Enter as often as you like. Passing these checks isn't a security audit, so please don't use an entry with real ADA. There's no money prize.

<!-- gigsy-cheaper ${JSON.stringify(s)} -->`;
};
