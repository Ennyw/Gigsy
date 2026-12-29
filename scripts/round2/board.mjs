// Round 2's thread: its text, and what the bot remembers, hidden at the end.
// The website reads the same notes (src/utils/round2Board.ts).
import { cheapest, empty, howLong, phase, standing, target, thieves } from './crown.mjs';
import { ada } from './words.mjs';

export const SITE = 'https://gigsy-demo.vercel.app/challenges';
const REPO = 'https://github.com/Ennyw/Gigsy/blob/main', OWNER = 'Ennyw';
const NOTES = /<!-- gigsy-round-2 (\{.*\}) -->/;
export const read = (body) => {
  const m = NOTES.exec(body ?? '');
  // Scores that are there but can't be read must stop the bot. Starting again would wipe them.
  if (!m && /<!-- gigsy-round-2 /.test(body ?? '')) throw new Error('The saved scores are damaged. Fix the end of the thread by hand.');
  return m ? { ...empty(), ...JSON.parse(m[1]) } : empty();
};
// People's own words can end up in here, so nothing in it may close the comment it's hidden in.
const notes = (s) => `<!-- gigsy-round-2 ${JSON.stringify(s).replace(/[<>]/g, (c) => (c === '<' ? '\\u003c' : '\\u003e'))} -->`;

const link = (login) => `[${login}](https://github.com/${login})${login === OWNER ? ' (host)' : ''}`;
const day = (at) => new Date(at).toLocaleString('en-GB', { timeZone: 'Europe/London', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true }).replace(/ (am|pm)$/i, (m) => m.trim().toLowerCase()).replace(':00', '');

const headline = (s, round, at) => {
  const t = target(s), [thief] = thieves(s);
  if (phase(round, at) === 'over') {
    const [best] = standing(s);
    return `**Round 2 is over.** ${best ? `${link(best.login)} made the cheapest contract that nobody could rob, at ${ada(best.award)}.` : 'No contract survived it.'}${thief ? ` ${link(thief.login)} was the best thief, with ${thief.n} ${thief.n === 1 ? 'robbery' : 'robberies'}.` : ''}`;
  }
  if (s.crown?.fixBy) return `**${link(s.crown.login)} just robbed the crown,** and has until ${day(s.crown.fixBy)} UK time to post a version that can't be robbed the same way.`;
  if (t) return `**The crown is ${link(t.login)}'s, at ${ada(t.award)}.** Rob it, or beat it.`;
  return '**Nobody has the crown yet.** The first safe entry that beats our contract takes it.';
};

const text = (s, round, today, at) => {
  const less = (n) => `${((1 - n / today) * 100).toFixed(1)}%`, best = cheapest(s).slice(0, 15), crooks = thieves(s).slice(0, 15), last = [...s.thefts].reverse().slice(0, 10);
  return `Escrow is a contract that holds money until everyone has done their part. Here's the one Gigsy will use next. Round 1 found the holes in the last one, and most of the savings in this one.

It adds **${ada(today)}** to the fee of a payout. **Make it add less. If someone else's is cheaper, rob it.**

${headline(s, round, at)}

Entries close on **${day(round.ends)} UK time**. Then there are 24 hours left to rob what's still standing, and whoever is left wins.

**This is just for fun.** It's all on Cardano's test network, so there's no real money to win, only bragging rights. Nothing here has been audited, so please don't use any of it for real.

## Make it cheaper

Start from [the contract](${REPO}/bounty/round-2/validators/escrow.ak), check yours with \`npm run cheaper\`, and post it here:

\`\`\`
/cheaper
your compiledCode, which is one long line of numbers and letters
\`\`\`

It has to give the same answer as ours to more than 50,000 transactions, and cost at least 1% less than the crown.

## Rob it

Find one transaction where the crown contract gives a different answer from ours. Try ideas with \`npm run break\`, and post the one that works:

\`\`\`
/break
{
  "spend": [
    { "lock": 100, "poster": "alice", "do": { "award": "bob" } },
    { "wallet": "alice", "ada": 50 }
  ],
  "pay": [["bob", 100]],
  "signed": ["alice"]
}
\`\`\`

That one is an ordinary payout, so it won't work. [CHEAPER.md](${REPO}/CHEAPER.md) explains every part.

- **You take the crown,** and have an hour to post a fixed version. If you don't, it goes to the cheapest contract still standing.
- **Your attack joins the judge.** Every entry is checked against it straight away, and has to pass it from then on.
- **Win it back** by robbing theirs, or with a cheaper one that holds.
- Robbing your own entry scores nothing, but tell us anyway.

**With an AI agent:** [copy the prompt](${SITE}#start) into Claude Code, Codex or similar.

## Leading Cheap

${best.length ? `| | Player | Cost per payout | Cheaper by |\n| --- | --- | --- | --- |\n${best.map((e, i) => `| ${i + 1} | ${link(e.login)} | [${ada(e.award)}](${e.url}) | ${less(e.award)} |`).join('\n')}` : 'Nobody yet.'}

## Leading Thief

${crooks.length ? `| | Thief | Robberies | Fastest |\n| --- | --- | --- | --- |\n${crooks.map((t, i) => `| ${i + 1} | ${link(t.login)} | ${t.n} | ${howLong(t.fastest)} |`).join('\n')}` : 'Nobody yet.'}
${last.length ? `\n**Latest robberies**\n\n${last.map((t) => `- ${link(t.login)} [robbed](${t.url}) ${link(t.from)} of a ${ada(t.award)} crown after ${howLong(t.held)}`).join('\n')}\n` : ''}
Enter as often as you like. If somebody passes you or robs you, the bot tags you, so you know it's your move. Everything you post is public, and you agree it can be used under this repository's licence.`;
};

const ROOM = 64_000; // GitHub allows 65,536 characters
/** The whole thread. It forgets the oldest fallen contracts first, then the dearest, if it's running out of room. */
export const write = (s, round, today, at = new Date().toISOString()) => {
  for (;;) {
    const body = `${text(s, round, today, at)}\n\n${notes(s)}`;
    if (body.length <= ROOM) return body;
    const fallen = s.entries.findIndex((e) => e.down), drop = fallen >= 0 ? s.entries[fallen] : standing(s).filter((e) => e.id !== s.crown?.entry).at(-1);
    if (!drop) throw new Error('The thread is full.');
    s.entries = s.entries.filter((e) => e !== drop);
  }
};
