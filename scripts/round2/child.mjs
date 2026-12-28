// One question on stdin, one answer on stdout. See apart.mjs.
import fs from 'node:fs';
import { BadEntry, judge, rob } from './judge.mjs';
import { Impossible } from './world.mjs';

const { hex, attacks, tx, contracts } = JSON.parse(fs.readFileSync(0, 'utf8'));
let out;
try { out = tx ? { answers: contracts.map((c) => rob(c, tx)) } : judge(hex, attacks); } catch (e) {
  if (!(e instanceof BadEntry) && !(e instanceof Impossible)) throw e;
  out = { bad: e.message };
}
console.log(`\nVERDICT ${JSON.stringify(out)}`);
