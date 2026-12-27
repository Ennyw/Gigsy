// The "Make it cheaper" judge and bot.
// Usage: node --import ./scripts/ts-hooks.mjs scripts/test-cheaper.mjs
import fs from 'node:fs';
import { findHex, judgeApart } from './cheaper/entry.mjs';
import { read } from './cheaper/board.mjs';
import { DAILY, run } from './cheaper/bot.mjs';
const { CHEAPER, ROUND } = await import('../src/config/challenge.ts');
const { escrowValidator } = await import('../src/utils/escrow.ts');
const { default: faulty } = await import('./faulty.json');
// `lean` does the same job for less. Each `sneaky` one is cheaper to get wrong: see its name.
const examples = JSON.parse(fs.readFileSync(new URL('./cheaper/examples.json', import.meta.url), 'utf8'));

let failed = 0;
const ok = (name, cond, got) => { if (!cond) failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); if (!cond && got !== undefined) console.log('      got:', got); };

// ---- The judge
const real = escrowValidator().script;
const today = await judgeApart(real);
ok("today's contract passes, at the price on the site", today.ok && today.award === CHEAPER.today, today);
const lean = await judgeApart(examples.lean);
ok('an honest, cheaper contract scores', lean.ok && lean.award < today.award, lean);
for (const [name, hex] of Object.entries({ ...examples, ...Object.fromEntries(Object.entries(faulty).map(([k, v]) => [`faulty "${k}"`, v])) })) {
  if (name === 'lean') continue;
  const v = await judgeApart(hex);
  ok(`${name} is not safe, so it gets no score`, v.ok === false, v);
}
// Branches straight on a list, a boolean and a pair, which Preprod has allowed since protocol version 11. It opens for anyone.
const newest = await judgeApart('570101002933574000297ae0914a51b64dd5001c89262c01');
ok('contracts can use the newest branching', newest.ok === false && /not safe/.test(newest.why), newest);
for (const [name, hex] of [['half a contract', real.slice(0, 600)], ['noise', `5820${'ff'.repeat(32)}`], ['far too much', '00'.repeat(9000)]]) ok(`${name} is turned away`, !!(await judgeApart(hex)).bad);
ok('a judge that takes too long is stopped', /too long/.test((await judgeApart(real, 50)).bad));

// ---- The bot, with a pretend GitHub and a pretend judge
const issue = { body: '' }, comments = []; let id = 1, verdict;
const gh = async (method, path, body) => {
  if (method === 'GET') return path.includes('/comments') ? (/page=1\b/.test(path.split('&')[1]) ? [...comments] : []) : { ...issue };
  if (method === 'PATCH') issue.body = body.body; else comments.push({ id: ++id, user: { login: 'bot', type: 'Bot' }, body: body.body, created_at: '2026-12-26T10:00:00Z' });
  return {};
};
let salt = 0;
const enter = async (login, award, { text, at = '2026-12-26T10:00:00Z', v } = {}) => {
  verdict = v ?? { ok: true, bytes: 1000, award, refund: 5, mem: 1, cpu: 1, checks: 257 };
  comments.push({ id: ++id, user: { login, type: 'User' }, created_at: at, html_url: `https://github.com/x#${id}`, body: text ?? `/cheaper\n\`\`\`\n${(++salt).toString(16).padStart(120, 'a')}\n\`\`\`` });
  await run({ gh, number: 1, judge: async () => verdict });
  return comments.at(-1).body;
};
ok('the first cheaper entry takes the record', /New record/.test(await enter('ann', 60000)) && read(issue.body).records.length === 1);
ok('a hair cheaper is a place on the board, not a record', /number 1/.test(await enter('bob', 59990)) && read(issue.body).records.length === 1);
ok('1% cheaper is a record', /New record/.test(await enter('bob', 59000)) && read(issue.body).records.at(-1).login === 'bob');
ok('a worse entry keeps your best', /Your best is still 0\.0590/.test(await enter('bob', 61000)));
ok('no cheaper than today is not on the board', /isn't cheaper yet/.test(await enter('cat', 70000)) && !read(issue.body).players.cat.best);
ok('an unsafe one gets the reason and no score', /not safe/.test(await enter('cat', 0, { v: { ok: false, why: 'Cheap, but not safe.' } })) && !read(issue.body).players.cat.best);
const copy = comments.find((c) => c.user.login === 'ann').body;
ok("copying someone's contract does nothing", /already on the board/.test(await enter('cat', 1, { text: copy })));
ok("our own test contract can't be entered", /our own test/.test(await enter('cat', 1, { text: `/cheaper\n${examples.lean}` })));
ok("the host's entry counts, and is marked", /New record/.test(await enter('Ennyw', 58000)) && /Ennyw\) \(host\)/.test(issue.body));
ok('an entry with no contract is explained', /couldn't find/.test(await enter('dan', 1, { text: '/cheaper\nhello $(rm -rf /)' })) && !/rm/.test(comments.at(-1).body));
const n = comments.length; await enter('dan', 1, { text: 'Just chatting' }); ok('chat is left alone', comments.length === n + 1);
for (let i = 0; i < DAILY + 3; i++) await enter('eve', 62000 - i, { at: '2026-12-27T10:00:00Z' });
ok('plenty a day, then one polite no', DAILY >= 50 && read(issue.body).players.eve.n === DAILY && comments.filter((c) => /the limit/.test(c.body)).length === 1);
ok('nothing scores once the round is over', /has finished/.test(await enter('zoe', 100, { at: ROUND.ends })) && !read(issue.body).players.zoe);
ok('a contract split over lines is put back together', findHex(`/cheaper\n${'ab'.repeat(60)}\n${'cd'.repeat(60)}`)?.length === 240);
const h = read(issue.body).history;
ok('every good entry is kept for the chart, in order, and records are marked', h[0].login === 'ann' && h[0].record && h[1].login === 'bob' && !h[1].record && h.every((e) => e.award < CHEAPER.today) && h.filter((e) => e.record).length === read(issue.body).records.length, h);
const throws = (f) => { try { f(); return false; } catch { return true; } };
ok('damaged scores stop the bot, and are never wiped', throws(() => read('<!-- gigsy-cheaper {"v":1} `` -->')) && throws(() => read('<!-- gigsy-cheaper {"v":1, -->')) && read('').seen === 0);
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
