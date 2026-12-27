// The "Break the escrow" thread: its text, and what the bot remembers, hidden at the end.
// The website reads the same notes (src/utils/challengeBoard.ts).
export const SITE = 'https://gigsy-demo.vercel.app';
const REPO = 'https://github.com/Ennyw/Gigsy/blob/main';

export const empty = () => ({ v: 2, seen: 0, since: null, breaks: [], checked: [], over: null, told: [] });
export const read = (body) => {
  const m = /<!-- gigsy-scores (\{.*\}) -->/.exec(body ?? '');
  // Scores that are there but can't be read must stop the bot. Starting again would wipe them.
  if (!m && /<!-- gigsy-scores /.test(body ?? '')) throw new Error('The saved scores are damaged. Fix the end of the thread by hand.');
  if (!m) return empty();
  const { seen, since, breaks, checked, over, told } = { ...empty(), ...JSON.parse(m[1]) };
  return { v: 2, seen, since, breaks, checked, over, told };
};
export const nameOf = (b) => (b.by ? `[${b.by}](https://github.com/${b.by})` : 'Someone who has not said who they are');

/** Where someone showed how they did it. The first rules didn't ask for that, so `asked` marks who we're waiting for. */
const shown = (b) => (b.writeup ? ` **[How it was done](${b.writeup})**` : b.asked ? ' _Waiting for the how._' : '');

export const write = (s, lockTx, ada) => `Escrow is a contract that holds money until everyone has done their part. Trades, marketplaces and bounties on Cardano all rely on it. Find the holes here, with test ADA, before someone finds them with real money.

**${ada.toLocaleString('en-GB')} test ADA** is locked in a real one, the contract Gigsy uses, on Cardano's Preprod testnet. Get it out without the poster's signature and the top of the wall is yours. It's all open source, so any project can use what you find.

**This is just for fun.** Preprod is Cardano's test network, so there's no real money to win, only bragging rights.

${s.over ? `**${s.over}**` : `[It's still in there.](https://preprod.cexplorer.io/tx/${lockTx})`}

## Start

- **Read the contract.** It's [one short file](${REPO}/bounty/bounty/validators/escrow.ak).
- **Write an attack** and run it on your own computer against the same contract: \`npm run attack\`. [CHALLENGE.md](${REPO}/CHALLENGE.md) has the steps.
- **With an AI agent:** [copy the prompt](${SITE}/break-our-escrow#start) into Claude Code, Codex or similar.

## Winning

Do it for real, on Preprod. A bot reads the blockchain every hour and checks every transaction that takes ADA out of the contract. If one breaks the contract's promises, it says so here and puts you on the wall of fame. There's nothing to fill in.

- Put \`github:your-name\` in the transaction's message (metadata label 674), so it knows it was you.
- If your attack needs a crooked poster, lock some test ADA of your own and break that. It counts.
- Can't wait an hour? Comment \`/check\` and the transaction's hash.
- **Then show everyone how.** Open a pull request that adds your attack to [write-ups](${REPO}/write-ups/README.md), with a few lines on how it works. It gets linked next to your name.

## Wall of fame

${s.breaks.length ? s.breaks.map((b, i) => `${i + 1}. ${nameOf(b)}${b.prize ? ` **took the ${ada.toLocaleString('en-GB')}**` : ''}. ${b.how} ([transaction](${b.proof}))${shown(b)}`).join('\n') : 'Nobody has broken it yet, and [plenty has been tried](https://github.com/Ennyw/Gigsy/blob/main/CHALLENGE.md#whats-been-tried). The first person to do it stays at the top.'}

## Rules

The contract is fair game. The website, the database, other people's bounties, and anyone's accounts or keys are not. Talk about ideas here as much as you like. To report a hole privately, [apply to the challenge bounty](${SITE}/bounties/dab3a3f6-1a24-462f-9bf3-e369029e82f5). Test ADA has no cash value, so there's no money prize. The contract hasn't been audited: don't use it with real ADA.

<!-- gigsy-scores ${JSON.stringify({ ...s, checked: s.checked.slice(-400) })} -->`;
