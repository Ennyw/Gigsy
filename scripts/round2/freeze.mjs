// Once Round 2 is over: keeps what everybody did in it, so their level carries on into Challenge 3.
//   node scripts/round2/freeze.mjs comments.json issue.json
import fs from 'node:fs';
import { build } from 'esbuild';
const { ROUND2 } = await import('../../src/config/challenge.ts'), out = `${fs.mkdtempSync('/tmp/freeze-')}/m.mjs`;
await build({ entryPoints: [new URL('../../arena/moves.js', import.meta.url).pathname], outfile: out, bundle: true, format: 'esm', logLevel: 'error', define: { 'process.env.REACT_APP_ROUND2_THREAD': 'undefined', 'process.env.REACT_APP_ROUND3_THREAD': 'undefined' } });
const { verdict, holding } = await import(out), read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), s = JSON.parse(/<!-- gigsy-round-2 (\{.*\}) -->/.exec(read(process.argv[3]).body)[1]);
const moves = read(process.argv[2]).filter((c) => c.user.login === 'github-actions[bot]').map(verdict).filter(Boolean).map(({ kind, who, at, cost }) => ({ round: 2, kind, who, at, cost }));
fs.writeFileSync(new URL('../../arena/round-2.json', import.meta.url), `${JSON.stringify({ moves, held: holding(s.reigns.map((r) => ({ who: r.login, at: Date.parse(r.at) })), Math.min(Date.now(), Date.parse(ROUND2.ends) + 864e5)) })}\n`);
console.log(`${moves.length} moves kept`);
