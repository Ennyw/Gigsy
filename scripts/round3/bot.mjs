// Challenge 3's bot: answers /cheaper, /clan and /bug on its thread, opens the contracts on time, and keeps the board.
// Run by .github/workflows/round-3.yml. The scoring is in game.mjs.
import { github } from '../thread.mjs';
import { ask } from '../round2/apart.mjs';
import { BadEntry, fingerprint } from '../round2/judge.mjs';
import { findHex, findTx, show } from '../round2/words.mjs';
import { num, read, when, write } from './board.mjs';
import { clans, isOpen, join, phase, players, same, scored, table } from './game.mjs';
import { PAR } from './judge.mjs';
import { COUNT, LEVELS } from './levels.mjs';
import { BUG, CLAN, ENTER, clanName, language, which } from './words.mjs';

const SITE = 'https://gigsy-demo.vercel.app';
/** Set the challenge, and plays for fun, so the win goes to the best of everybody else. */
const HOST = 'Ennyw';
const { ROUND3 } = await import('../../src/config/challenge.ts');

// Only there to stop spam.
export const DAILY = { cheaper: 60, clan: 10, bug: 30 };
const GUIDE = 'https://github.com/Ennyw/Gigsy/blob/main/ANY-LANGUAGE.md', KEPT = /<!-- gigsy-contract ([0-9a-f]+) -->/;
const judgeApart = (id, hex, attacks) => ask({ id, hex, attacks }, 240_000, '../round3/child.mjs'), tryApart = (id, tx, contracts) => ask({ id, tx, contracts }, 120_000, '../round3/child.mjs');
const NAMES = LEVELS.map((l) => `\`${l.id}\``);

/** The bot's reply to one comment, or null. It changes `s`. `keep` is a contract to hide in the reply. */
export const answer = async (s, c, { judge, tryOn, contractOf, round, par }) => {
  const body = String(c.body ?? ''), kind = ENTER.test(body) ? 'cheaper' : CLAN.test(body) ? 'clan' : BUG.test(body) ? 'bug' : null; if (!kind) return null;
  const words = { cheaper: ENTER, clan: CLAN, bug: BUG }[kind].exec(body)[1], login = c.user.login, at = c.created_at, who = `**${login}**`, say = (t, more) => ({ body: `${who}, ${t}`, ...more }), part = phase(round, at);
  if (part === 'over') return say('this one is over, so that can\'t count. Thank you for playing.');
  if (part === 'soon' && kind !== 'clan') return say(`the contracts open on ${when(round.opens)} UK time. Hold that thought.`);
  const day = at.slice(0, 10), key = `${login.toLowerCase()} ${kind}`; if (s.today.day !== day) s.today = { day };
  s.today[key] = (s.today[key] ?? 0) + 1;
  if (s.today[key] > DAILY[kind]) return s.today[key] === DAILY[kind] + 1 ? say(`that's ${DAILY[kind]} today, which is the limit. Come back tomorrow.`) : null;

  const ids = (isOpen(round, at) ? LEVELS : []).map((l) => l.id);
  if (kind === 'clan') {
    const { clan, bad } = clanName(words); if (bad) return say(bad);
    if (clan === null && !s.clans[login.toLowerCase()]?.clan) return say('you\'re not in a clan, so there\'s nothing to leave.');
    if (clan !== null && same(s.clans[login.toLowerCase()]?.clan, clan)) return say(`you're already in **${s.clans[login.toLowerCase()].clan}**.`);
    const r = join(s, login, clan, at); if (r.wait) return say(`you can only change clans once a day. You can next do it on ${when(r.wait)} UK time.`);
    if (r.clan === null) return say('you\'ve left your clan, and you\'re racing for yourself.');
    const k = clans(s, ids, par).findIndex((x) => same(x.name, r.clan)) + 1;
    return say(r.started ? `you've started a clan: **${r.clan}**. Anyone can join with \`/clan ${r.clan}\`.` : `welcome to **${r.clan}**.${k ? ` It's number ${k} right now.` : ''}`);
  }

  const n = which(words), level = LEVELS[n];
  if (!level) return say(`which contract is that for? Put its number or name first, like \`/${kind} 1${kind === 'cheaper' ? ' in Rust' : ''}\`. They're ${NAMES.join(', ')}.`);
  const attacks = s.bugs.filter((b) => b.id === level.id).map((b) => b.tx), name = level.name.toLowerCase();

  if (kind === 'cheaper') {
    const found = findHex(body.replace(ENTER, '')); // or "in Blood" would lend its d to the contract
    if (!found) return say(`I couldn't find a compiled contract in that. Paste it on the line after \`/cheaper ${level.id}\`. [How to get one](${GUIDE})`);
    let hash; try { hash = fingerprint(found); } catch (e) { if (!(e instanceof BadEntry)) throw e; return say(e.message); }
    if (s.used.includes(`${level.id} ${hash}`)) return say('somebody has already entered that exact contract.');
    const v = await judge(level.id, found, attacks); if (v.bad) return say(v.bad);
    if (!v.ok) return say(`not yet. ${v.why}${v.tx ? `\n\nThis is the transaction:\n\n${show(v.tx)}\n\n[What it all means](${GUIDE}#transactions)` : ''}`);
    s.used = [...s.used, `${level.id} ${hash}`].slice(-600);
    const lang = language(words), had = players(s, ids, par), was = had.findIndex((p) => same(p.name, login)) + 1, ahead = table(s, level.id).filter((e) => !same(e.login, login) && e.cost > v.cost);
    const entry = { login, id: level.id, cost: v.cost, lang, at, url: c.html_url, hash }, r = scored(s, entry, par), now = players(s, ids, par), me = now.findIndex((p) => same(p.name, login)), more = { keep: found, entry };
    const cost = `${name} works${lang ? ` in ${lang}` : ''}: it agreed with ours on all ${num(v.checks)} transactions. It costs **${num(v.cost)} lovelace** (${v.bytes} bytes, ${num(v.mem)} mem, ${num(v.cpu)} cpu)`, flag = r.first ? `\n\n**That's the first ${lang} contract here.** ${lang} is yours.` : '';
    if (!r.better) return say(`${cost}, but your best is already ${num(r.before)}, so nothing changes.${flag}`, more);
    const place = `You're number ${me + 1} in the race, at ${num(now[me].total)}${was && me + 1 < was ? `, up from ${was}` : ''}.`, tell = ahead.filter((e) => !same(e.login, r.from) || r.crowned).slice(0, 3).map((e) => `@${e.login} (by ${num(e.cost - v.cost)})`);
    const source = /https?:\/\//.test(body) || body.replace(/[0-9a-f]{60,}/gi, '').replace(/\s+/g, ' ').length > 250 ? '' : '\n\nWould you share the source too, so others can learn from it?', saved = v.cost < par[level.id] ? `, ${((1 - v.cost / par[level.id]) * 100).toFixed(1)}% less than ours` : `. Ours costs ${num(par[level.id])}, so it still counts at that until yours is cheaper`;
    return { body: `${r.crowned ? '# New crown\n\n' : ''}${who}, ${cost}${saved}. ${r.crowned ? `${level.name} is yours${r.from ? `, taken from ${r.from}` : ''}. ` : ''}${place}${flag}${tell.length ? `\n\nJust passed: ${tell.join(', ')}. Your move.` : ''}${v.cost < par[level.id] ? `\n\n**[Show it off](${SITE}/win/${login}/${level.id})**, with a picture for X.` : ''}${source}`, ...more };
  }

  // Somebody has found a contract that the judge shouldn't have passed.
  const { tx, bad } = findTx(body); if (bad) return say(bad.replace('/break', `/bug ${level.id}`));
  const list = table(s, level.id), kept = []; if (!list.length) return say('nobody has entered that one yet.');
  for (const e of list) { try { kept.push([e, await contractOf(e)]); } catch { console.log(`::warning::Could not find the contract for ${e.hash}`); } }
  const v = await tryOn(level.id, tx, kept.map(([, hex]) => hex)); if (v.bad) return say(`Preprod would never take that transaction. ${v.bad}`);
  const fell = kept.filter((_, i) => v.answers[i].broke).map(([e]) => e); if (!fell.length) return say(`every ${name} contract on the board gets that one right.`);
  s.bugs.push({ id: level.id, tx, login, at }); s.entries = s.entries.filter((e) => !fell.includes(e));
  return say(`good catch, thank you. ${fell.map((e) => `@${e.login}`).join(', ')}: that transaction gets a wrong answer from your ${name} contract, so it's off the board until you post a fixed one. Every contract is checked against it from now on.`);
};

const plain = (t) => String(t ?? '').replace(/\r/g, '').trim();
/** Answers every comment it hasn't seen, oldest first, and opens the contracts when it's time. */
export const run = async ({ gh, number, judge = judgeApart, tryOn = tryApart, round = ROUND3, par = PAR, now = () => new Date().toISOString() }) => {
  const thread = `issues/${number}`, issue = await gh('GET', thread), s = read(issue.body); let saved = issue.body, handled = 0;
  const save = async () => { const body = write(s, round, par, now()); if (plain(body) !== plain(saved)) { await gh('PATCH', thread, { body }); saved = body; } }, post = (body) => gh('POST', `${thread}/comments`, { body });
  const contractOf = async (e) => { const { body } = await gh('GET', `issues/comments/${e.reply}`), hex = KEPT.exec(body)?.[1]; if (!hex || fingerprint(hex) !== e.hash) throw new Error('That isn\'t the contract that was entered.'); return hex; };
  const drop = async () => {
    if (phase(round, now()) !== 'open' || s.announced.includes('open')) return;
    s.announced.push('open'); s.levels = LEVELS.map((l) => ({ id: l.id, name: l.name, does: l.does, par: par[l.id], at: now() }));
    await post(`# All ${COUNT} are open\n\nPick one, or go for the lot. Any language. [How it works](${GUIDE})\n\n| | Contract | What it does | Ours costs |\n| --- | --- | --- | --- |\n${LEVELS.map((l, i) => `| ${i + 1} | **${l.name}** | ${l.does} | ${num(par[l.id])} |`).join('\n')}\n\nTap one for its details, and our own version in Aiken.\n\n${LEVELS.map((l, i) => `<details><summary><b>${i + 1}. ${l.name}</b></summary>\n\n- **Datum:** ${l.datum}\n- **Redeemer:** ${l.redeemer}\n\n\`\`\`\n${l.source.trim()}\n\`\`\`\n\n</details>`).join('\n')}\n\nEnter with \`/cheaper 1 in\` and your language, then your compiled contract on the next line.`); await save();
  };
  // Without every contract that should be open, the scores would be wrong. The next run tries again.
  if (isOpen(round, now()) && LEVELS.length < COUNT) throw new Error('A contract that should be open couldn\'t be unlocked.');
  await drop();
  for (let page = 1, more = true; more; page++) {
    const list = await gh('GET', `${thread}/comments?per_page=100&page=${page}${s.since ? `&since=${s.since}` : ''}`); more = list.length === 100;
    for (const c of list) {
      if (c.id <= s.seen || c.user.type === 'Bot') continue;
      const r = await answer(s, c, { judge, tryOn, contractOf, round, par }); s.seen = c.id; if (!r) continue;
      const sent = await post(r.keep ? `${r.body}\n\n<!-- gigsy-contract ${r.keep} -->` : r.body); if (r.entry) r.entry.reply = sent.id; await save(); handled++;
    }
    if (page === 1 && list.length && !more) s.since = list[list.length - 1].created_at;
  }
  if (phase(round, now()) === 'over' && !s.announced.includes('over')) {
    s.announced.push('over'); const ids = LEVELS.map((l) => l.id), [best] = players(s, ids, par).filter((p) => !same(p.name, HOST)), [team] = clans(s, ids, par);
    await post(`# That's it\n\n${best ? `**${best.name}** won, with ${num(best.total)} lovelace for all ${ids.length} contracts.` : 'Nobody finished a contract.'}${team ? ` The best clan was **${team.name}**, at ${num(team.total)}.` : ''}\n\nThank you to everyone who played.`);
  }
  await save(); console.log(`${handled} answered`);
};
if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY && ROUND3.thread) await run({ number: ROUND3.thread, gh: github(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN) });
