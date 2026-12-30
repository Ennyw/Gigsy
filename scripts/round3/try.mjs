// Challenge 3 on your own computer. It gives the same answers as the bot.
//   npm run any -- warm-up my-contract.txt        judge a compiled contract, from any tool
import fs from 'node:fs';
import { BadEntry } from '../round2/judge.mjs';
import { findHex, show } from '../round2/words.mjs';
import { LEVELS as OPEN, WARMUP, judge } from './judge.mjs';
import { which } from './words.mjs';

const stop = (why) => { console.log(why); process.exit(1); }, [, , name = '', file] = process.argv, LEVELS = [WARMUP, ...OPEN], level = /^(warm|0$)/i.test(name) ? WARMUP : OPEN[which(name)];
if (!level || !file) stop(`Say which contract, and the file yours is in:\n  npm run any -- ${LEVELS.at(-1).id} my-contract.txt\n\nOpen now:\n${LEVELS.map((l) => `  ${l.id.padEnd(14)}${l.does}`).join('\n')}`);
let text; try { text = fs.readFileSync(file, 'utf8'); } catch { stop(`Could not read ${file}.`); }
/** Every tool saves it a little differently: a blueprint, a cardano-cli envelope, or just the hex. */
const dig = (t) => { try { const j = JSON.parse(t), v = j.validators; return j.cborHex ?? j.compiledCode ?? (v ? (v.find((x) => x.title.replace(/_/g, '-').includes(level.id)) ?? v[0]).compiledCode : null); } catch { return findHex(t); } };
const hex = dig(text) ?? stop(`There is no compiled contract in ${file}.`);
try {
  const v = judge(level.id, hex); if (!v.ok) stop(`NOT YET: ${v.why}${v.tx ? `\n\nThis is the transaction:\n${show(v.tx)}` : ''}`);
  console.log(`IT WORKS: it agreed with ours on all ${v.checks.toLocaleString('en-GB')} transactions.\nCOST: ${v.cost} lovelace. Ours costs ${v.par}${v.cost < v.par ? `, so yours is ${((1 - v.cost / v.par) * 100).toFixed(1)}% cheaper` : ''}.\n      ${v.bytes} bytes, ${v.mem} mem, ${v.cpu} cpu.`);
  if (level === WARMUP) { console.log('Your language works. The warm-up isn\'t scored, so there\'s nothing to post.'); process.exit(0); }
  fs.writeFileSync('my-entry.txt', `/cheaper ${level.id} in YOUR LANGUAGE\n${hex}\n`); console.log('Your entry is in my-entry.txt. Add your language, and your source or a link to it, then post it.');
} catch (e) { if (!(e instanceof BadEntry)) throw e; stop(`NOT TRIED: ${e.message}`); }
