// Challenge 3's thread: its text, and what the bot remembers, hidden at the end.
import { clans, crown, empty, isOpen, opensAt, phase, players } from './game.mjs';
import { COUNT, LEVELS } from './levels.mjs';

const REPO = 'https://github.com/Ennyw/Gigsy/blob/main', SITE = 'https://gigsy-demo.vercel.app/arena';
const NOTES = /<!-- gigsy-round-3 (\{.*\}) -->/;
export const read = (body) => {
  const m = NOTES.exec(body ?? '');
  if (!m && /<!-- gigsy-round-3 /.test(body ?? '')) throw new Error('The saved scores are damaged. Fix the end of the thread by hand.');
  return m ? { ...empty(), ...JSON.parse(m[1]) } : empty();
};
const notes = (s) => `<!-- gigsy-round-3 ${JSON.stringify(s).replace(/[<>]/g, (c) => (c === '<' ? '\\u003c' : '\\u003e'))} -->`;
export const num = (n) => n.toLocaleString('en-GB');
export const when = (at) => new Date(at).toLocaleString('en-GB', { timeZone: 'Europe/London', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true }).replace(/ (am|pm)$/i, (m) => m.trim().toLowerCase()).replace(':00', '');
const link = (login) => `[${login}](https://github.com/${login})`;

const text = (s, round, par, at) => {
  const open = LEVELS.filter((_, i) => isOpen(round, i, at)), ids = open.map((l) => l.id), all = players(s, ids, par), teams = clans(s, ids, par), over = phase(round, at) === 'over', start = ids.reduce((n, id) => n + par[id], 0);
  const flags = Object.values(s.firsts), next = Array.from({ length: COUNT }, (_, i) => i).find((i) => !isOpen(round, i, at)) ?? -1;
  return `**A new Cardano smart contract every evening. Write it in any language you like, then make it cheaper than everyone else's.**

${over ? `**It's over.** ${all[0] ? `${link(all[0].name)} won, with ${num(all[0].total)} lovelace for all ${ids.length}.` : ''}${teams[0] ? ` The best clan was **${teams[0].name}**.` : ''}` : next < 0 ? 'Every contract is open now.' : `${open.length ? `${open.length} of ${COUNT} are open. ` : ''}**The ${open.length ? 'next' : 'first'} one opens on ${when(opensAt(round, next))} UK time.**`} ${over ? '' : `It all ends on ${when(round.ends)}.`}

**This is just for fun.** It's all on Cardano's test network, so there's no real money to win, only bragging rights. Nothing here has been audited, so please don't use any of it for real.

## The contracts

${open.length ? `| | Contract | What it does | Ours costs | Crown |\n| --- | --- | --- | --- | --- |\n${open.map((l, i) => { const c = crown(s, l.id, par); return `| ${i + 1} | **${l.name}** | ${l.does} | ${num(par[l.id])} | ${c ? `${link(c.login)}, [${num(c.cost)}](${c.url})${c.lang ? ` in ${c.lang}` : ''}` : 'Nobody yet'} |`; }).join('\n')}\n\nCosts are in lovelace, a millionth of an ADA: what the contract adds to the fee each time it's used.` : 'The first one is still locked.'}

## Enter

\`\`\`
/cheaper 1 in Rust
your compiled contract, which is one long line of numbers and letters
\`\`\`

- **1 is the contract's number.** Its name works too.
- **Any language that compiles to Plutus V3 counts.** Leave out "in Rust" if you'd rather not say.
- **Share your source** in the same comment, or link to it, so others can learn from it.
- Your number is what all the open contracts cost you, added up. One you haven't done yet counts at our price. **Lowest wins.**
- The cheapest version of each contract holds its crown.
- [How to write one, and test it first](${REPO}/ANY-LANGUAGE.md)

**Clans are optional.** Join or start one with \`/clan Rust\`, or any name you like. A clan's number is the best its members have for each contract, so a small clan can beat a big one.

## The race

${all.length ? `| | Player | Clan | Done | Total | Saved |\n| --- | --- | --- | --- | --- | --- |\n${all.slice(0, 30).map((p, i) => `| ${i + 1} | ${link(p.name)} | ${s.clans[p.name.toLowerCase()]?.clan ?? ''} | ${p.done} of ${ids.length} | ${num(p.total)} | ${((1 - p.total / start) * 100).toFixed(1)}% |`).join('\n')}` : 'Nobody yet. The first contract in takes the lead.'}
${teams.length ? `\n## Clans\n\n| | Clan | Members | Done | Total |\n| --- | --- | --- | --- | --- |\n${teams.slice(0, 15).map((c, i) => `| ${i + 1} | **${c.name}** | ${c.members} | ${c.done} of ${ids.length} | ${num(c.total)} |`).join('\n')}\n` : ''}${flags.length ? `\n## Languages\n\nThe first person to finish a contract in each one:\n\n${flags.map((f) => `- **${f.lang}:** ${link(f.login)}, with ${LEVELS.find((l) => l.id === f.id)?.name.toLowerCase()}`).join('\n')}\n` : ''}
Watch it live in [the race](${SITE}). Everything you post is public, and you agree it can be used under this repository's licence. Found a contract here that gives a wrong answer? Tell us with \`/bug\`, and it comes off the board.`;
};
const ROOM = 64_000; // GitHub allows 65,536 characters
export const write = (s, round, par, at = new Date().toISOString()) => {
  for (;;) {
    const body = `${text(s, round, par, at)}\n\n${notes(s)}`; if (body.length <= ROOM) return body;
    // Out of room: forget the dearest one that isn't holding a crown.
    const drop = s.entries.filter((e) => crown(s, e.id, par) !== e).sort((a, b) => b.cost / par[b.id] - a.cost / par[a.id])[0]; if (!drop) throw new Error('The thread is full.'); s.entries = s.entries.filter((e) => e !== drop);
  }
};
