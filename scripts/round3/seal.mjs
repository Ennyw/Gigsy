// Locks contracts until they open. `node scripts/round3/seal.mjs <folder of drafts>`, and never commit the drafts.
import fs from 'node:fs';
import { lock, roundAt, timeOf } from './lock.mjs';
const { ROUND3 } = await import('../../src/config/challenge.ts'), from = process.argv[2], to = new URL('./sealed/', import.meta.url);
fs.mkdirSync(to, { recursive: true });
for (let n = 1; fs.existsSync(`${from}/${n}.json`); n++) { const round = roundAt(Date.parse(ROUND3.opens) + (n - 1) * 86_400_000); fs.writeFileSync(new URL(`${n}.json`, to), `${JSON.stringify({ n, opens: new Date(timeOf(round)).toISOString(), round, box: await lock(round, fs.readFileSync(`${from}/${n}.json`, 'utf8')) }, null, 1)}\n`); console.log(`Contract ${n} is locked until ${new Date(timeOf(round)).toISOString()}`); }
