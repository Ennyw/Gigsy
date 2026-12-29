// Round 2's bot: answers /cheaper and /break on the thread, and keeps the board.
// Run by .github/workflows/round-2.yml. The rules about the crown are in crown.mjs.
import fs from 'node:fs';
import { github } from '../thread.mjs';
import { judgeApart, robApart } from './apart.mjs';
import { read, write } from './board.mjs';
import { howLong, passed, phase, robbed, same, scored, standing, target, thieves, tick } from './crown.mjs';
import { BadEntry, fingerprint } from './judge.mjs';
import { ada, BREAK_COMMAND, CHEAPER_COMMAND, findHex, findTx, show } from './words.mjs';
const { ROUND2 } = await import('../../src/config/challenge.ts');

// Only there to stop spam. Nobody playing properly should ever meet them.
export const DAILY = { cheaper: 50, break: 100 };
const REPO = 'https://github.com/Ennyw/Gigsy/blob/main';
// The contracts this repo tests the judge with are there for anyone to copy, so they don't count.
const TESTS = Object.values(JSON.parse(fs.readFileSync(new URL('./examples.json', import.meta.url), 'utf8'))).map(fingerprint);
// A contract is kept in the bot's own reply, because people can edit or delete their comments.
const KEPT = /<!-- gigsy-contract ([0-9a-f]+) -->/;
const cheaperBy = (n, today) => `${((1 - n / today) * 100).toFixed(1)}%`;

/** A line that GitHub sends to whoever has just been passed. Three at most, so nobody new sets off a crowd. */
const nudge = (list) => {
  const some = list.slice(0, 3).map((p) => `@${p.login} (by ${p.by.toLocaleString('en-GB')})`);
  return some.length ? `\n\nJust passed: ${some.join(', ')}. Your move.` : '';
};
/** The bot's reply to one comment, or null. It changes `s`. `keep` is a contract to hide in the reply. */
export const answer = async (s, c, { judge, rob, contractOf, round, today, now, tests = TESTS }) => {
  const cheaper = CHEAPER_COMMAND.test(c.body), breaking = !cheaper && BREAK_COMMAND.test(c.body);
  if (!cheaper && !breaking) return null;
  const login = c.user.login, at = c.created_at, who = `**${login}**`, part = phase(round, at), say = (body, more) => ({ body, ...more });
  if (part === 'soon') return say(`${who}, Round ${round.n} hasn't started yet. Hold that thought.`);
  if (part === 'over') return say(`${who}, Round ${round.n} is over, so this one can't count. Thank you for playing.`);

  // One count a day for each person and each command.
  const day = at.slice(0, 10), kind = cheaper ? 'cheaper' : 'break', key = `${login.toLowerCase()} ${kind}`;
  if (s.today.day !== day) s.today = { day };
  if ((s.today[key] ?? 0) >= DAILY[kind]) {
    s.today[key]++;
    return s.today[key] === DAILY[kind] + 1 ? say(`${who}, that's ${DAILY[kind]} today, which is the limit. Come back tomorrow, or keep testing with \`npm run ${kind}\`.`) : null;
  }
  s.today[key] = (s.today[key] ?? 0) + 1;

  if (cheaper) {
    // Entries have closed, but a thief whose hour has already started can still use it.
    const fixing = s.crown?.fixBy && same(s.crown.login, login);
    if (part === 'attack' && !fixing) return say(`${who}, entries have closed. You can still rob the crown with \`/break\`.`);
    const found = findHex(c.body);
    if (!found) return say(`${who}, I couldn't find a compiled contract in that. Paste the \`compiledCode\` from your \`plutus.json\` on the line after \`/cheaper\`.`);
    let id;
    try { id = fingerprint(found); } catch (e) { if (!(e instanceof BadEntry)) throw e; return say(`${who}, ${e.message}`); }
    if (tests.includes(id)) return say(`${who}, that's one of our own test contracts, so it can't score.`);
    if (s.used.includes(id)) return say(`${who}, somebody has already entered that exact contract.`);
    const v = await judge(found, s.attacks);
    if (v.bad) return say(`${who}, ${v.bad}`);
    if (!v.ok) return say(`${who}, no score this time. ${v.why}${v.attack ? ' It fell to an attack that has worked before.' : ''}${v.tx ? `\n\nThis is the transaction:\n\n${show(v.tx)}\n\nTry it yourself with \`npm run break\`. [What it all means](${REPO}/CHEAPER.md#describe-a-transaction)` : ''}`);
    const cost = `it's safe: it agreed with our contract on all ${v.checks.toLocaleString('en-GB')} transactions. It costs **${ada(v.award)}** per payout (${v.bytes} bytes, ${v.mem} mem, ${v.cpu} cpu), or ${v.award.toLocaleString('en-GB')} lovelace`;
    if (v.award >= today) return say(`${who}, ${cost}, but our own contract costs ${ada(today)}, so it isn't cheaper yet.`);

    s.used = [...s.used, id].slice(-400);
    const words = c.body.replace(/[0-9a-f]{60,}/gi, ''), source = /https?:\/\//.test(words) || words.replace(/\s+/g, ' ').length > 250;
    const ask = source ? '' : '\n\nWould you share the source too, so others can learn from it? Add it to your comment, or link to it.';
    const before = s.crown?.login ?? '', entry = { login, award: v.award, at, url: c.html_url, id }, r = scored(s, entry, today), more = { keep: found, entry }, tell = nudge(passed(s, entry, r.took ? before : null));
    if (r.fixed && r.took) return say(`# Fixed\n\n${who}, ${cost}. It holds against the attack you used, so the crown is properly yours. Everyone else: come and rob it.${tell}${ask}`, more);
    if (r.took) return say(`# New crown\n\n${who}, ${cost}. That's ${cheaperBy(v.award, today)} cheaper than ours, and the crown is yours, for as long as nobody can rob it.${tell}${ask}`, more);
    const place = standing(s).findIndex((e) => e.id === id) + 1;
    const why = r.limit === null ? `${s.crown.login} has the crown until ${new Date(s.crown.fixBy).toISOString().slice(11, 16)} UTC to fix what they robbed. If they don't, it goes to the cheapest contract still standing.`
      : fixing ? `To keep the crown, your fix has to cost ${ada(r.limit)} (${r.limit.toLocaleString('en-GB')} lovelace) or less, so it beats everything else still standing.` : `The crown needs ${r.limit.toLocaleString('en-GB')} lovelace or less.`;
    return say(`${who}, ${cost}. It's number ${place} of the contracts still standing. ${why}${tell}${ask}`, more);
  }

  const t = target(s);
  if (!t) return say(s.crown ? `${who}, ${same(s.crown.login, login) ? "you've" : `${s.crown.login} has`} just robbed it, so there's nothing to rob until there's a new contract under the crown.` : `${who}, nobody has the crown yet, so there's nothing to rob.`);
  const { tx, bad } = findTx(c.body);
  if (bad) return say(`${who}, ${bad} [How to describe one](${REPO}/CHEAPER.md#describe-a-transaction)`);
  const crownHex = await contractOf(t), v = await rob(tx, [crownHex]);
  if (v.bad) return say(`${who}, Preprod would never take that transaction. ${v.bad}`);
  const [{ broke, opened, should }] = v.answers;
  if (!broke) {
    s.tries++;
    return say(`${who}, the crown holds. ${t.login}'s contract ${opened ? 'pays out on that, and so does ours' : "refuses that, and so does ours"}. It has survived ${s.tries} ${s.tries === 1 ? 'try' : 'tries'} so far.`);
  }

  // It worked. See who else has the same hole.
  const others = standing(s).filter((e) => e.id !== t.id), kept = [];
  for (const e of others) { try { kept.push([e, await contractOf(e)]); } catch { console.log(`::warning::Could not find the contract for ${e.id}`); } }
  const again = kept.length ? await rob(tx, kept.map(([, hex]) => hex)) : { answers: [] };
  if (again.bad) throw new Error('Could not check the other contracts.');
  const also = kept.filter((_, i) => again.answers[i].broke).map(([e]) => e.id), fell = kept.filter(([e]) => also.includes(e.id)).map(([e]) => e.login);
  const r = robbed(s, { login, at, url: c.html_url, tx, also }, part === 'open', now());
  const what = `${t.login}'s contract ${opened ? 'let ADA out in that transaction, and ours refuses it' : "refused that transaction, and ours allows it"}.`;
  const them = fell.length ? ` ${also.length} more ${also.length === 1 ? 'contract' : 'contracts'} fell to the same attack.` : '';
  const heir = r.next ? `The crown goes to **${r.next.login}**, with the cheapest contract still standing: ${ada(r.next.award)}.` : 'Nothing is left standing, so the crown is anybody\'s.';
  if (r.own) return say(`# Down it goes\n\n${who}, you found a hole in your own contract. There are no points for that, but thank you for telling us. The attack is one of the judge's tests now.${them}\n\n${heir}`);
  const lead = `# ROBBED\n\n${who} robbed **${t.login}** after ${howLong(r.held)}. ${what} The attack is one of the judge's tests now.${them}`;
  const n = thieves(s).find((p) => p.login === login).n;
  return say(`${lead}\n\n${r.fixBy ? `The crown is yours for now. Post a version that can't be robbed this way with \`/cheaper\` by **${r.fixBy.slice(11, 16)} UTC**, an hour from now, or it goes to the cheapest contract still standing.` : `Entries have closed, so there's no fixing it. ${heir}`} That's ${n} ${n === 1 ? 'robbery' : 'robberies'} to you.\n\n@${t.login}, now rob it back.`);
};

const plain = (t) => String(t ?? '').replace(/\r/g, '').trim();
/** Answers every comment it hasn't seen, oldest first, and moves the clock on. */
export const run = async ({ gh, number, judge = judgeApart, rob = robApart, round = ROUND2, today = ROUND2.today, now = () => new Date().toISOString(), tests }) => {
  const thread = `issues/${number}`, issue = await gh('GET', thread), s = read(issue.body);
  let saved = issue.body;
  const save = async () => { const body = write(s, round, today, now()); if (plain(body) !== plain(saved)) { await gh('PATCH', thread, { body }); saved = body; } };
  const post = (body) => gh('POST', `${thread}/comments`, { body });
  const contractOf = async (e) => {
    const { body } = await gh('GET', `issues/comments/${e.reply}`), hex = KEPT.exec(body)?.[1];
    if (!hex || fingerprint(hex) !== e.id) throw new Error(`The contract kept in comment ${e.reply} isn't the one that was entered.`);
    return hex;
  };
  const clock = async (at) => {
    const t = tick(s, at);
    if (!t) return;
    await post(`**${t.from}** didn't post a fix in time. ${t.next ? `The crown goes to **${t.next.login}**, with the cheapest contract still standing: ${ada(t.next.award)}. @${t.next.login}, it's yours to defend.` : "Nothing else is standing, so the crown is anybody's."}`);
    await save();
  };

  let handled = 0;
  for (let page = 1, more = true; more; page++) {
    const list = await gh('GET', `${thread}/comments?per_page=100&page=${page}${s.since ? `&since=${s.since}` : ''}`);
    more = list.length === 100;
    for (const c of list) {
      if (c.id <= s.seen || c.user.type === 'Bot') continue;
      await clock(c.created_at);
      const r = await answer(s, c, { judge, rob, contractOf, round, today, now, tests });
      s.seen = c.id;
      if (!r) continue;
      const sent = await post(r.keep ? `${r.body}\n\n<!-- gigsy-contract ${r.keep} -->` : r.body);
      if (r.entry) r.entry.reply = sent.id;
      await save();
      handled++;
    }
    if (page === 1 && list.length && !more) s.since = list[list.length - 1].created_at;
  }
  await clock(now());
  if (phase(round, now()) === 'over' && !s.finished) {
    s.finished = true;
    const [best] = standing(s), [thief] = thieves(s);
    await post(`# Round ${round.n} is over\n\n${best ? `**${best.login}** made the cheapest contract nobody could rob: ${ada(best.award)} per payout, ${cheaperBy(best.award, today)} less than ours.` : 'No contract survived it.'}\n\n${thief ? `**${thief.login}** was the best thief, with ${thief.n} ${thief.n === 1 ? 'robbery' : 'robberies'}.` : 'Nobody pulled off a robbery.'}\n\nThank you to everyone who played.`);
  }
  await save();
  console.log(`${handled} answered`);
};

if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY && ROUND2.thread) {
  await run({ number: ROUND2.thread, gh: github(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN) });
}
