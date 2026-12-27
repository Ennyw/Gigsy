import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const COMMAND = /^\/cheaper\b/im;
export const ada = (lovelace) => `${(lovelace / 1e6).toFixed(4)} ₳`;

/** The compiled contract in some text: the longest run of hex, or null. */
export const findHex = (text) => {
  const runs = String(text).replace(/([0-9a-f])\r?\n(?=[0-9a-f])/gi, '$1').match(/[0-9a-f]{100,}/gi);
  return runs ? runs.sort((a, b) => b.length - a.length)[0] : null;
};

const here = (f) => fileURLToPath(new URL(f, import.meta.url));
/** Judges in a separate process. Gives judge()'s answer, or { bad } with a message for the player. */
export const judgeApart = (hex, limit = 240_000) => new Promise((done) => {
  const p = spawn(process.execPath, ['--no-warnings', '--import', new URL('../ts-hooks.mjs', import.meta.url).href, here('./child.mjs')], {
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot }, stdio: ['pipe', 'pipe', 'ignore'],
  });
  let out = '', late = false;
  const timer = setTimeout(() => { late = true; p.kill('SIGKILL'); }, limit);
  p.stdout.on('data', (d) => { out += d; });
  p.stdin.on('error', () => {});
  p.on('close', () => {
    clearTimeout(timer);
    const m = /VERDICT (\{.*\})/.exec(out);
    if (m) done(JSON.parse(m[1]));
    else done({ bad: late ? 'Judging it took too long, so I stopped. A cheap contract should be quick.' : "It crashed the judge, so I couldn't score it. Is it a Plutus V3 contract, and the whole of it?" });
  });
  p.stdin.end(hex);
});
