// Judges an attack on your own computer, exactly as the bot on the challenge thread will.
//   npm run attack -- my-attack.txt      (or pipe the attack in)
import fs from 'node:fs';
import { BadAttack, GAPS, judge, parseAttack } from './judge.mjs';

const file = process.argv[2];
let text;
try { text = fs.readFileSync(file ?? 0, 'utf8'); } catch { console.error(`Could not read ${file ?? 'the attack'}. Try: npm run attack -- my-attack.txt`); process.exit(2); }
try {
  const plan = parseAttack(text);
  if (!plan) throw new BadAttack('Start the attack with a line that says /attack.');
  const v = await judge(plan);
  if (v.broke) console.log('BROKEN: the real contract let the ADA out, and it was not a fair payout. Tell your human straight away.');
  else if (v.opened) console.log("FAIR: it opened, but the poster signed and the terms were met. That isn't a break-in.");
  else {
    console.log('REFUSED by the real contract.');
    console.log(v.gaps.length ? `Gap found: ${v.gaps.map((g) => GAPS[g]).join(', ')}. A copy missing that one rule would have let it through.` : 'It got into none of the five faulty copies either.');
  }
} catch (e) {
  if (!(e instanceof BadAttack)) throw e;
  console.log(`NOT AN ATTACK: ${e.message}`);
  process.exitCode = 1;
}
process.exit();
