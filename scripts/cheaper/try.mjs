// Judges your contract on your own computer, exactly as the bot will.
//   npm run cheaper -- my-escrow/plutus.json      (or a file with the compiledCode in it)
import fs from 'node:fs';
import { ada, findHex, judgeApart } from './entry.mjs';
const { CHEAPER } = await import('../../src/config/challenge.ts');

const file = process.argv[2];
let hex;
try {
  const text = fs.readFileSync(file ?? 'my-escrow/plutus.json', 'utf8');
  try { hex = JSON.parse(text).validators.find((v) => /\.spend$/.test(v.title)).compiledCode; } catch { hex = findHex(text); }
} catch { console.error(`Could not read ${file ?? 'my-escrow/plutus.json'}. Try: npm run cheaper -- my-escrow/plutus.json`); process.exit(2); }
if (!hex) { console.error('There is no compiled contract in that file.'); process.exit(2); }

console.log('Judging. This takes about a minute.');
const v = await judgeApart(hex, 600_000);
if (v.bad) { console.log(`NOT JUDGED: ${v.bad}`); process.exit(1); }
if (!v.ok) { console.log(`NO SCORE: ${v.why}`); process.exit(1); }
const saved = (1 - v.award / CHEAPER.today) * 100;
console.log(`SAFE: it agreed with the real contract on all ${v.checks} transactions.`);
console.log(`COST: ${v.award} lovelace (${ada(v.award)}) for each award. ${saved > 0 ? `${saved.toFixed(1)}% cheaper than` : 'No cheaper than'} today's ${CHEAPER.today}.`);
console.log(`      ${v.bytes} bytes, ${v.mem} mem, ${v.cpu} cpu. A refund costs ${v.refund} lovelace.`);
if (saved > 0) { fs.writeFileSync('my-entry.txt', `/cheaper\n${hex}\n`); console.log('Your entry is in my-entry.txt, ready to post.'); }
