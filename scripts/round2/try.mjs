// Round 2 on your own computer. It gives the same answers as the bot.
//   npm run cheaper -- my-escrow/plutus.json      judge your contract
//   npm run break                                 try the transaction in my-break.json on the crown contract
//   npm run break -- my-break-2.json              another file
//   npm run break -- my-break.json my-escrow/plutus.json     on a contract of your own
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { read } from './board.mjs';
import { target } from './crown.mjs';
import { BadEntry, OURS, clean, judge, rob } from './judge.mjs';
import { ada, findHex, findTx } from './words.mjs';
import { Impossible } from './world.mjs';
const { ROUND2 } = await import('../../src/config/challenge.ts');

const stop = (why) => { console.log(why); process.exit(1); };
const [, , command, ...files] = process.argv;
/** The compiled contract in a plutus.json, or in any file with one in it. */
const contractIn = (file) => {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { return stop(`Could not read ${file}.`); }
  try { const v = JSON.parse(text).validators; return (v.find((x) => /^escrow\./.test(x.title)) ?? v[0]).compiledCode; } catch { return findHex(text) ?? stop(`There is no compiled contract in ${file}.`); }
};
/** The attacks that have worked, and the crown contract, from the thread. Null if we can't reach it. */
const online = async () => {
  if (!ROUND2.thread) return null;
  // Some AIs work where GitHub's API is blocked or used up, so there are two more ways to ask.
  const ask = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(15_000) }); if (!r.ok) throw new Error(); return r.json(); };
  const get = (p) => ask(`https://api.github.com/repos/Ennyw/Gigsy/issues/${p}`)
    .catch(() => ask(`https://gigsy-demo.vercel.app/api/github?path=${encodeURIComponent(`issues/${p}`)}`))
    .catch(() => JSON.parse(execFileSync('gh', ['api', `repos/Ennyw/Gigsy/issues/${p}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20_000 })));
  try {
    const s = read((await get(ROUND2.thread)).body), t = target(s);
    const crown = t && /<!-- gigsy-contract ([0-9a-f]+) -->/.exec((await get(`comments/${t.reply}`)).body)?.[1];
    return { attacks: s.attacks, crown: crown ? { login: t.login, hex: crown, award: t.award } : null };
  } catch { return null; }
};

const EXAMPLE = `{
  "spend": [
    { "lock": 100, "poster": "alice", "do": { "award": "bob" } },
    { "wallet": "alice", "ada": 50 }
  ],
  "pay": [["bob", 100]],
  "signed": ["alice"]
}
`;

try {
  if (command === 'break') {
    const file = files[0] ?? 'my-break.json';
    if (!fs.existsSync(file) && !files[0]) { fs.writeFileSync(file, EXAMPLE); console.log('I made my-break.json for you to change. It starts as an ordinary payout.\n'); }
    let text; try { text = fs.readFileSync(file, 'utf8'); } catch { stop(`Could not read ${file}.`); }
    const { tx, bad } = findTx(text);
    if (bad) stop(`NOT TRIED: ${bad}`);
    const board = files[1] ? null : await online();
    // Never quietly try it on the wrong contract.
    if (!files[1] && ROUND2.thread && !board) stop(`NOT TRIED: I couldn't reach GitHub, so I don't have the crown contract. To try it anyway, save the crown's compiled contract from https://github.com/Ennyw/Gigsy/issues/${ROUND2.thread} in crown.txt, then run:\n  npm run break -- ${file} crown.txt`);
    const hex = files[1] ? contractIn(files[1]) : board?.crown?.hex ?? OURS;
    const name = files[1] ?? (board?.crown ? `${board.crown.login}'s crown contract` : 'our own contract, because there is no crown to try it on yet');
    const { broke, opened, should } = rob(hex, tx), did = (x) => (x ? 'pays out' : 'refuses');
    console.log(`Trying it on ${name}.`);
    console.log(broke ? `ROBBED: it ${did(opened)}, and ours ${did(should)}.` : `HOLDS: it ${did(opened)}, and so does ours.`);
    if (broke && board?.crown) { fs.writeFileSync('my-robbery.txt', `/break\n${JSON.stringify(tx, null, 1)}\n`); console.log('Your robbery is in my-robbery.txt, ready to post. Be quick.'); }
  } else {
    const hex = clean(contractIn(files[0] ?? 'my-escrow/plutus.json')), board = await online();
    if (ROUND2.thread && !board) console.log("I couldn't reach GitHub, so this doesn't include attacks that have worked so far.");
    const v = judge(hex, board?.attacks ?? []);
    if (!v.ok) stop(`NO SCORE: ${v.why}${v.tx ? `\n\nThis is the transaction:\n${JSON.stringify(v.tx, null, 1)}` : ''}`);
    const saved = (1 - v.award / ROUND2.today) * 100;
    console.log(`SAFE: it agreed with our contract on all ${v.checks.toLocaleString('en-GB')} transactions.`);
    console.log(`COST: ${v.award} lovelace (${ada(v.award)}) for each payout. ${saved > 0 ? `${saved.toFixed(1)}% cheaper than` : 'No cheaper than'} our ${ROUND2.today}.`);
    console.log(`      ${v.bytes} bytes, ${v.mem} mem, ${v.cpu} cpu. A refund costs ${v.refund} lovelace.`);
    if (board?.crown) console.log(`      The crown is ${board.crown.login}'s, at ${board.crown.award}.`);
    if (saved > 0) { fs.writeFileSync('my-entry.txt', `/cheaper\n${hex}\n`); console.log('Your entry is in my-entry.txt, ready to post.'); }
  }
} catch (e) {
  if (!(e instanceof BadEntry) && !(e instanceof Impossible)) throw e;
  stop(`NOT TRIED: ${e.message}`);
}
