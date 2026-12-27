// The challenge thread: what its text says, and the scores hidden in it. The bot rewrites the
// whole text each time, and the website reads the same scores (src/utils/challengeBoard.ts).
import { GAPS } from './judge.mjs';

export const SITE = 'https://gigsy-demo.vercel.app/try-to-break-it';
const SOURCE = 'https://github.com/Ennyw/Gigsy/blob/main/bounty/bounty/validators/escrow.ak';

export const empty = () => ({ v: 1, seen: 0, since: null, players: {}, first: {}, breaks: [], over: null });
export const read = (body) => {
  const m = /<!-- gigsy-scores (\{.*\}) -->/.exec(body ?? '');
  return m ? { ...empty(), ...JSON.parse(m[1]) } : empty();
};
export const ranked = (s) => Object.entries(s.players)
  .map(([login, p]) => ({ login, ...p }))
  .sort((a, b) => b.gaps.length - a.gaps.length || a.n - b.n || a.at.localeCompare(b.at));

const link = (login) => `[${login}](https://github.com/${login})`;
const total = Object.keys(GAPS).length;

export const write = (s, lockTx) => {
  // Keep the thread well under GitHub's size limit.
  const top = ranked(s).slice(0, 300);
  const kept = { ...s, players: Object.fromEntries(top.map(({ login, ...p }) => [login, p])) };
  return `There's **500 test ADA** locked in Gigsy's escrow contract on Cardano's Preprod testnet. Take it out without the poster's signature and it's yours. ${s.over ? `**${s.over}**` : `[It's still in there.](https://preprod.cexplorer.io/tx/${lockTx})`}

The contract is [one short file](${SOURCE}). You can also [play in your browser](${SITE}#safes), no account needed.

## Attack it from here

Comment on this thread and a bot runs your attack against the real contract on a practice chain, then replies in about a minute.

- **Easiest:** [pick the words on the website](${SITE}#attack) and it writes the comment for you.
- **With an AI agent:** [copy the prompt](${SITE}#agent) into Claude Code, Codex or similar.
- **By hand:** change the words below and paste it as a comment.

\`\`\`
/attack
signs: thief
for: award to thief
pays: thief 100
when: before
bounties: 1
\`\`\`

| Line | What you can write |
| --- | --- |
| \`signs\` | \`poster\`, \`thief\` or \`nobody\` |
| \`for\` | \`award to poster\`, \`award to builder\`, \`award to thief\`, \`refund\`, or \`redeemer\` and your own CBOR in hex |
| \`pays\` | \`poster\`, \`builder\`, \`thief\` or \`contract\`, then an amount. Add \`datum\` and CBOR in hex if you like. Up to five of these lines. |
| \`when\` | \`before\` the deadline, \`after\` it, or \`unstated\` |
| \`bounties\` | \`1\`, or \`2\` to settle two bounties with one transaction |

## How to score

Your attack also runs against five faulty copies of the contract, each missing one rule. Get into one and you've found that gap. Find all ${total}, in as few attacks as you can.

${top.length ? `| | Player | Gaps found | Attacks |\n| --- | --- | --- | --- |\n${top.slice(0, 25).map((p, i) => `| ${i + 1} | ${link(p.login)} | ${p.gaps.length} of ${total} | ${p.n} |`).join('\n')}` : 'Nobody has scored yet.'}

**First to find each gap**

${Object.entries(GAPS).map(([id, name]) => `- ${name}: ${s.first[id] ? link(s.first[id]) : 'still open'}`).join('\n')}

## Wall of fame

${s.breaks.length ? s.breaks.map((b, i) => `${i + 1}. ${b.by ? link(b.by) : 'Someone who has not said who they are'} ${b.kind === 'chain' ? 'took the real test ADA' : 'broke the real contract on the practice chain'} ([proof](${b.proof}))`).join('\n') : 'Nobody has broken the real contract yet. The first person to do it stays at the top.'}

## Going for the real 500

Write your own Preprod transaction. The bot checks the chain every hour and will notice by itself. Put \`github:your-name\` in the transaction's message (metadata label 674) and it will know it was you.

**Rules:** the contract is fair game. The website, the database, other people's bounties, and anyone's accounts or keys are not. Everything here is public, so if you'd rather report a hole privately, [apply to the challenge bounty](https://gigsy-demo.vercel.app/bounties/dab3a3f6-1a24-462f-9bf3-e369029e82f5) instead. Test ADA has no cash value, so there's no money prize. The contract hasn't been audited: don't use it with real ADA.

<!-- gigsy-scores ${JSON.stringify(kept)} -->`;
};
