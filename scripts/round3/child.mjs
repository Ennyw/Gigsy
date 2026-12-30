// One question on stdin, one answer on stdout, in a process that can't see the bot's token.
import fs from 'node:fs';
import { BadEntry } from '../round2/judge.mjs';
import { Impossible } from '../round2/world.mjs';
import { judge, rob } from './judge.mjs';

const { id, hex, attacks, tx, contracts } = JSON.parse(fs.readFileSync(0, 'utf8'));
let out;
try { out = tx ? { answers: contracts.map((c) => rob(id, c, tx)) } : judge(id, hex, attacks); } catch (e) {
  if (!(e instanceof BadEntry) && !(e instanceof Impossible)) throw e;
  out = { bad: e.message };
}
console.log(`\nVERDICT ${JSON.stringify(out)}`);
