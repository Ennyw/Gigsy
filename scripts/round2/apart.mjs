// Judging happens in its own process, which can't see the bot's token and is stopped if it takes too long.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ask = (question, limit, child = './child.mjs') => new Promise((done) => {
  const p = spawn(process.execPath, ['--no-warnings', fileURLToPath(new URL(child, import.meta.url))], {
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, ...(process.env.ROUND3_DRAFTS && { ROUND3_DRAFTS: process.env.ROUND3_DRAFTS }) }, stdio: ['pipe', 'pipe', 'ignore'],
  });
  let out = '', late = false;
  const timer = setTimeout(() => { late = true; p.kill('SIGKILL'); }, limit);
  p.stdout.on('data', (d) => { out += d; });
  p.stdin.on('error', () => {});
  p.on('close', () => {
    clearTimeout(timer);
    const m = /VERDICT (\{.*\})/.exec(out);
    done(m ? JSON.parse(m[1]) : { bad: late ? 'Judging it took too long, so I stopped. A cheap contract should be quick.' : "It crashed the judge, so I couldn't answer. Is it a Plutus V3 contract, and the whole of it?" });
  });
  p.stdin.end(JSON.stringify(question));
});
/** What judge() says about a contract, or { bad } with a message for the player. */
export const judgeApart = (hex, attacks = [], limit = 240_000) => ask({ hex, attacks }, limit);
/** What rob() says about each contract, in order, or { bad }. */
export const robApart = (tx, contracts, limit = 120_000) => ask({ tx, contracts }, limit);
