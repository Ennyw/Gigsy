// The words the community bot writes, and what it remembers, hidden at the end of each.
// The list is one issue, which the website reads (src/utils/community.ts). Each challenge's
// entries are in the bot's first comment on it.
export const SITE = 'https://gigsy-demo.vercel.app';
const REPO = 'https://github.com/Ennyw/Gigsy';

const hide = (name, data) => `<!-- ${name} ${JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')} -->`;
const show = (name, body, blank) => {
  const m = new RegExp(`<!-- ${name} (\\{.*\\}) -->`).exec(body ?? '');
  // Damaged notes must stop the bot. Starting again would wipe them.
  if (!m) { if (body?.includes(`<!-- ${name} `)) throw new Error(`The saved ${name} is damaged. Fix it by hand.`); return blank; }
  return { ...blank, ...JSON.parse(m[1]) };
};

/** Someone else's words, so they can't make links, ping people or break a table. */
export const plain = (s) => String(s).replace(/[\\`*_[\]()|<>#~!]/g, (c) => `\\${c}`).replace(/@/g, '@\u200b').replace(/https?:/gi, '').replace(/\s+/g, ' ');
const person = (login) => `[${login}](https://github.com/${login})`;
export const ada = (p, net) => `${(p.lovelace / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 2 })} ${net === 'Mainnet' ? '' : 'test '}ADA`;
const real = (i) => i.net === 'Mainnet';
const site = (i) => (real(i) ? 'https://cexplorer.io' : 'https://preprod.cexplorer.io');
/** Said wherever a challenge is, so nobody thinks Gigsy stands behind it. */
export const CARE = "Gigsy is an open source project for fun, not a business. Whoever sets a challenge runs it and pays any prize. Gigsy never holds it, checks they'll pay, or takes responsibility for it. You never have to send ADA or share your seed phrase to enter.";

export const readList = (body) => show('gigsy-community', body, { v: 1, seen: 0, since: null, items: [], told: {}, ok: {} });
const row = (i) => `| [${plain(i.title)}](${REPO}/issues/${i.n}) | ${person(i.by)} | ${i.prize ? `${ada(i.prize, i.net)} to take` : i.offer ? plain(i.offer) : 'Bragging rights'} | ${real(i) ? '**Mainnet, real money**' : 'Preprod'} | ${i.entries} | ${i.winner ? `♛ ${person(i.winner)}` : i.status === 'taken' ? 'Taken' : i.ends ?? ''} |`;
const table = (items, last) => `| Challenge | Set by | Up for grabs | Network | Entries | ${last} |\n| --- | --- | --- | --- | --- | --- |\n${items.map(row).join('\n')}`;
export const writeList = (s) => {
  const live = s.items.filter((i) => i.status === 'open'), done = s.items.filter((i) => i.status === 'won' || i.status === 'taken');
  return `Challenges set by anyone, about anything on Cardano. [See them on Gigsy](${SITE}/challenges#yours), or [post your own](${SITE}/challenges/new).

**This is just for fun.** Preprod is a test network with no real money. Anything on mainnet says so.

## Open

${live.length ? table(live, 'Last day') : 'None yet. Post the first one.'}
${done.length ? `\n## Won\n\n${table(done, 'Winner')}\n` : ''}
${CARE}

${hide('gigsy-community', s)}`;
};

export const readEntries = (body) => show('gigsy-entries', body, { v: 1, entries: [], about: null });
export const writeEntries = (i, { entries, about }) => `**This is live on Gigsy:** ${SITE}/challenges/${i.n}

- **To enter,** comment \`/enter\` and a link to what you did, or its transaction hash. You can add a few words after it. Enter again to replace it.
${i.prize ? `- **To win,** be the first to take the ${ada(i.prize, i.net)} from [the contract](${site(i)}/tx/${i.prize.ref.slice(0, 64)}). Put \`github:your-name\` in the transaction's message (metadata label 674), so the bot knows it was you.` : `- **To pick the winner,** ${person(i.by)} comments \`/win\` and their name.`}

${i.winner ? `## ♛ ${person(i.winner)} won${i.proof ? ` ([transaction](${i.proof}))` : ''}\n\n` : ''}## Entries

${entries.length ? entries.map((e, k) => `${k + 1}. ${person(e.by)}: ${e.link}${e.note ? ` ${plain(e.note)}` : ''}`).join('\n') : 'Nobody yet. Go first.'}

${real(i) ? '**This one is on mainnet, with real money.** ' : 'This is on a test network, for fun. '}${CARE}

${hide('gigsy-entries', { v: 1, entries, about })}`;
