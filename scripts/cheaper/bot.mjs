// The "Make it cheaper" bot: judges /cheaper comments and keeps the board.
// Run by .github/workflows/cheaper.yml.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { github, serve } from '../challenge/thread.mjs';
import { ranked, read, write } from './board.mjs';
import { ada, COMMAND, findHex, judgeApart } from './entry.mjs';
const { CHEAPER, ROUND } = await import('../../src/config/challenge.ts');

// Only there to stop spam. Nobody playing properly should ever meet it.
export const DAILY = 50;
const NEEDED = 0.99; // a new record has to be at least 1% cheaper

const idOf = (hex) => createHash('sha256').update(hex).digest('hex').slice(0, 12);
// The contracts this repo tests the judge with are there for anyone to copy, so they don't count.
const OURS = Object.values(JSON.parse(fs.readFileSync(new URL('./examples.json', import.meta.url), 'utf8'))).map(idOf);

export const answerWith = (judge) => async (state, c) => {
  if (!COMMAND.test(c.body)) return null;
  if (Date.parse(c.created_at) >= Date.parse(ROUND.ends)) return `**${c.user.login}**, Round ${ROUND.n} has finished, so this one can't score. Round ${ROUND.n + 1} is coming, with a better contract. Please bring that idea along.`;
  const login = c.user.login, today = c.created_at.slice(0, 10);
  const hex = findHex(c.body)?.toLowerCase();
  if (!hex) return `**${login}**, I couldn't find a compiled contract in that. Paste the \`compiledCode\` from your \`plutus.json\` on the line after \`/cheaper\`. It didn't use up one of your entries.`;

  const me = state.players[login] ?? { best: 0, n: 0, at: c.created_at, url: '', day: '', today: 0 };
  if (me.day !== today) Object.assign(me, { day: today, today: 0 });
  if (me.today >= DAILY) {
    me.today++; state.players[login] = me;
    return me.today === DAILY + 1 ? `**${login}**, that's ${DAILY} entries today, which is the limit. Come back tomorrow, or keep testing with \`npm run cheaper\`.` : null;
  }
  const id = idOf(hex);
  if (OURS.includes(id)) return `**${login}**, that's one of our own test contracts, so it can't score. It didn't use up one of your entries.`;
  if (state.used.includes(id)) return `**${login}**, that exact contract is already on the board. It didn't use up one of your entries.`;

  const v = await judge(hex);
  me.today++; me.n++; state.players[login] = me;
  if (v.bad) return `**${login}**, ${v.bad}`;
  if (!v.ok) return `**${login}**, no score this time. ${v.why}`;

  const cheaper = (n) => `${((1 - n / CHEAPER.today) * 100).toFixed(1)}%`;
  const cost = `it's safe: it agreed with the real contract on all ${v.checks} transactions. It costs **${ada(v.award)}** per award (${v.bytes} bytes, ${v.mem} mem, ${v.cpu} cpu)`;
  if (v.award >= CHEAPER.today) return `**${login}**, ${cost}, but today's contract costs ${ada(CHEAPER.today)}, so it isn't cheaper yet.`;

  // The compiled contract doesn't teach anyone much, so ask for the source if it isn't there.
  const words = c.body.replace(/[0-9a-f]{60,}/gi, ''), source = /https?:\/\//.test(words) || words.replace(/\s+/g, ' ').length > 250;
  const ask = source ? '' : '\n\nWould you share the source too, so others can learn from it? Add it to your comment, or link to it.';
  state.used = [...state.used, id].slice(-500);
  const record = state.records.at(-1)?.award ?? CHEAPER.today, best = !me.best || v.award < me.best;
  if (best) Object.assign(me, { best: v.award, at: c.created_at, url: c.html_url });
  // Every good entry, for the chart on the website
  const took = v.award <= record * NEEDED;
  state.history = [...state.history, { login, award: v.award, at: c.created_at, url: c.html_url, record: took }].slice(-150);
  if (took) {
    state.records.push({ login, award: v.award, date: today, url: c.html_url });
    return `# New record\n\n**${login}**, ${cost}. That's ${cheaper(v.award)} cheaper than today's contract, and the crown is yours.${ask}`;
  }
  const place = ranked(state).findIndex((p) => p.login === login) + 1;
  return `**${login}**, ${cost}. That's ${cheaper(v.award)} cheaper than today's contract.\n\n${best ? `You're number ${place} on the board.` : `Your best is still ${ada(me.best)}.`} The record needs ${ada(Math.floor(record * NEEDED))} or less.${ask}`;
};

export const run = ({ gh, number, judge = judgeApart }) => serve({ gh, number, read, answer: answerWith(judge), write: (s) => write(s, CHEAPER.today) });

if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY && CHEAPER.thread) {
  await run({ number: CHEAPER.thread, gh: github(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN) });
}
