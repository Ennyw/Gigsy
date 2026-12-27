// Runs your attack on your own computer:  npm run attack  (or: npm run attack -- another-file.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { runAttack } from './arena.mjs';

// npm run attack -- ours: every attack we've tried ourselves
if (process.argv[2] === 'ours') {
  const { ATTEMPTS, NEAR_MISS } = await import('./our-attempts.mjs');
  for (const [name, attack] of [...ATTEMPTS, NEAR_MISS]) {
    const r = await runAttack(attack);
    console.log(`${r.broke ? 'BROKEN' : r.opened ? 'FAIR' : r.refused ? 'REFUSED' : 'NOT TRIED'}  ${name}`);
  }
  console.log('\nThe attacks, and why the last one opens, are in scripts/challenge/our-attempts.mjs.');
  process.exit(0);
}

const file = path.resolve(process.argv[2] ?? 'my-attack.mjs');
if (!fs.existsSync(file)) {
  if (process.argv[2]) { console.error(`There is no ${process.argv[2]}.`); process.exit(2); }
  fs.copyFileSync(new URL('./starter.mjs', import.meta.url), file);
  console.log('Made my-attack.mjs for you to change. Running it as it is:\n');
}
const { default: attack } = await import(pathToFileURL(file).href);
if (typeof attack !== 'function') { console.error('That file should export your attack: export default async function attack({ ... }) { ... }'); process.exit(2); }

const v = await runAttack(attack);
if (v.broke) console.log(`BROKEN. The ADA is out. ${v.broke}\nNow do it on Preprod: see "Prove it" in CHALLENGE.md.`);
else if (v.opened) console.log('FAIR. It opened, but the poster signed and the terms were met. That is the contract doing its job.');
else if (v.refused) console.log(`REFUSED. The contract kept the ADA.\n\n${v.why}`);
else console.log(`NOT TRIED. The transaction never reached the contract.\n\n${v.why}`);
process.exit(v.broke ? 0 : 1);
