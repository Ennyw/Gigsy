// Judges one contract, read from stdin. The bot runs this as a separate process with no
// access to its token, and stops it if it takes too long.
import fs from 'node:fs';
import { BadEntry, judge } from './judge.mjs';

let out;
try { out = await judge(fs.readFileSync(0, 'utf8')); } catch (e) {
  if (!(e instanceof BadEntry)) throw e;
  out = { bad: e.message };
}
console.log(`\nVERDICT ${JSON.stringify(out)}`);
process.exit();
