// Runs the challenges people set themselves: checks each one, lists it, takes entries, and sees who
// wins. Everything people write is read as data. Run by .github/workflows/community.yml.
import { createHash } from 'node:crypto';
import { ada, plain, readEntries, readList, SITE, writeEntries, writeList } from './board.mjs';
import { call, github } from '../challenge/thread.mjs';
const { OWNER } = await import('../../src/config/challenge.ts');
const { explorer, hasEnded, LABEL, LIST_LABEL, problemsWith, readIssue, safeLink } = await import('../../src/utils/communityForm.ts');

const BOT = 'github-actions[bot]', AT_ONCE = 3, MOST_ENTRIES = 200, KEEP = 80;
const LOGIN = /github:\s*@?([a-z\d](?:[a-z\d-]{0,37}[a-z\d])?)(?![\w-])/i;
const same = (a, b) => String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase();
const link = (hash, net) => `${explorer(net)}/tx/${hash}`;
const named = (tx) => LOGIN.exec(JSON.stringify(tx?.metadata ?? ''))?.[1] ?? null;
const info = (_tx_hashes) => ({ _tx_hashes, _inputs: true, _metadata: true, _assets: false, _scripts: false });
const short = (s, n) => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t; };

/** What's locked at an output, or why it can't be a prize. */
const lookAt = async (koios, ref, net, by) => {
  const [u] = await koios('utxo_info', { _utxo_refs: [ref] });
  if (!u) return { why: `I can't find that locked ADA on ${net}. If you've only just sent it, edit this in a minute and I'll look again.` };
  if (u.is_spent) return { why: 'That ADA has already been moved. Lock some more and put the new transaction here.' };
  // The address says whether a contract holds it: these are the script types.
  if (!/^addr(_test)?1[zx2w]/.test(u.address)) return { why: "That ADA is in an ordinary wallet, so nobody could take it. Lock it in a contract." };
  // Real money: whoever locked it has to have put it up themselves, so nobody is sent after someone else's.
  if (net === 'Mainnet' && !same(named((await koios('tx_info', info([u.tx_hash])))[0]), by)) return { why: `On mainnet, the transaction that locks the prize needs \`github:${by}\` in its message (metadata label 674), to show you put it up yourself.` };
  return { prize: { ref, lovelace: Number(u.value), address: u.address, block: u.block_height } };
};

/** The transaction that took a prize, and who says it was them. */
const whoTook = async (koios, { ref, address, block }) => {
  const txs = (await koios('address_txs', { _addresses: [address], _after_block_height: block - 1 })).map((t) => t.tx_hash).reverse();
  for (let i = 0; i < txs.length; i += 20) {
    for (const tx of await koios('tx_info', info(txs.slice(i, i + 20)))) {
      if ((tx.inputs ?? []).some((x) => `${x.tx_hash}#${x.tx_index}` === ref)) return { hash: tx.tx_hash, by: named(tx) };
    }
  }
  return null;
};

const everything = async (gh, path) => {
  const all = [];
  for (let page = 1; ; page++) { const some = await gh('GET', `${path}&per_page=100&page=${page}`); all.push(...some); if (some.length < 100) return all; }
};

/** `chain` asks a network's Koios. */
export const run = async ({ gh, chain, now = Date.now() }) => {
  let list = (await gh('GET', `issues?labels=${LIST_LABEL}&state=all&creator=${encodeURIComponent(BOT)}&per_page=10`))[0];
  list ??= await gh('POST', 'issues', { title: "Challenges you've set", body: writeList(readList('')), labels: [LIST_LABEL] });
  const state = readList(list.body);
  let saved = list.body;
  const save = async () => { const body = writeList(state); if (body.trim() !== String(saved ?? '').replace(/\r/g, '').trim()) { await gh('PATCH', `issues/${list.number}`, { body }); saved = body; } };
  const say = (n, body) => gh('POST', `issues/${n}/comments`, { body });
  const board = async (item, change, about) => {
    const s = readEntries((await gh('GET', `issues/comments/${item.board}`)).body);
    change?.(s.entries);
    if (about) s.about = about;
    item.entries = s.entries.length; item.who = s.entries.slice(-5).map((e) => e.by);
    await gh('PATCH', `issues/comments/${item.board}`, { body: writeEntries(item, s) });
  };
  const won = async (item, login) => { item.winner = login; item.status = 'won'; await board(item); await gh('PATCH', `issues/${item.n}`, { state: 'closed', state_reason: 'completed' }); };

  const comments = (await everything(gh, `issues/comments?sort=created&direction=asc${state.since ? `&since=${state.since}` : ''}`)).filter((c) => c.id > state.seen);
  const about = (c) => Number(c.issue_url.split('/').pop());
  // `/ok` covers the exact words that were waiting, so nobody can swap them afterwards.
  for (const c of comments) if (same(c.user.login, OWNER) && /^\/ok\b/im.test(c.body) && state.told[about(c)]?.startsWith('waiting ')) state.ok[about(c)] = state.told[about(c)].slice(8);

  // 1. New challenges, and changes to old ones. Closing one, or removing its label, takes it off the site.
  const issues = (await everything(gh, `issues?labels=${LABEL}&state=all&sort=created&direction=asc`)).filter((i) => !i.pull_request);
  state.items = state.items.filter((x) => issues.some((i) => i.number === x.n));
  for (const issue of issues) {
    const n = issue.number, by = issue.user.login;
    let item = state.items.find((x) => x.n === n);
    if (item && ['open', 'closed'].includes(item.status)) item.status = issue.state === 'open' ? 'open' : 'closed';
    if (issue.state !== 'open') continue;
    const d = readIssue(issue.title, issue.body);
    const sig = createHash('sha256').update(JSON.stringify(d)).digest('hex').slice(0, 12);
    if (item?.sig === sig) { delete state.told[n]; continue; }
    const p = problemsWith(d, now), why = Object.values(p);
    // A last day that passes after it went up is not a mistake.
    if (item && p.ends && d.ends === item.ends) why.splice(why.indexOf(p.ends), 1);
    if (!d.agreed) why.push('Tick both boxes at the end.');
    if (item && d.net !== item.net) why.push('A challenge can\'t move to another network. Post a new one.');
    let prize = item?.prize ?? null;
    if (!why.length && !item) {
      if (!same(by, OWNER) && state.items.filter((x) => same(x.by, by) && x.status === 'open').length >= AT_ONCE) why.push(`You have ${AT_ONCE} open already. Finish or close one first.`);
      else if (d.prize) {
        try { const found = await lookAt(chain(d.net), d.prize, d.net, by); if (found.why) why.push(found.why); prize = found.prize ?? null; }
        catch (e) { console.log(`::warning::#${n} waits for the chain: ${String(e?.message ?? e).slice(0, 200)}`); continue; }
      }
    }
    if (why.length) {
      const text = why.map((w) => `- ${w}`).join('\n');
      if (state.told[n] !== text) {
        await say(n, `Thanks for this! ${item ? 'The site still shows how it was before your last change.' : "It's not on Gigsy yet."} Please edit the first message:\n\n${text}\n\nI'll look again as soon as you save it.`);
        state.told[n] = text; await save();
      }
      continue;
    }
    // Real money waits for a person, because fake giveaways are the oldest trick there is.
    if (d.net === 'Mainnet' && !same(by, OWNER) && state.ok[n] !== sig) {
      if (state.told[n] !== `waiting ${sig}`) { await say(n, `Thanks! This one is on mainnet, with real money, so **${OWNER}** takes a look before ${item ? 'your change shows on the site' : 'it goes up'}. (To approve it, comment \`/ok\`.)`); state.told[n] = `waiting ${sig}`; await save(); }
      continue;
    }
    delete state.told[n]; delete state.ok[n];
    const facts = { title: d.title, by, kind: d.kind, what: short(d.what, 160), ends: d.ends || null, offer: d.offer || null, net: d.net, sig };
    const about = { what: d.what, win: d.win, target: d.target || null, link: d.link || null };
    if (item) { Object.assign(item, facts); await board(item, null, about); continue; }
    item = { n, ...facts, prize, entries: 0, who: [], status: 'open', winner: null, proof: null, at: issue.created_at, board: 0 };
    item.board = (await say(n, writeEntries(item, { entries: [], about }))).id;
    state.items.push(item);
    await save();
  }
  await save();

  // 2. Entries, and winners picked by whoever set the challenge.
  const enter = async (item, c) => {
    const who = `**${c.user.login}**`, [, proof = '', note = ''] = /^\/enter\b[ \t]*(\S*)[ \t]*(.*)/im.exec(c.body);
    if (item.status !== 'open' || hasEnded(item.ends, now)) return `${who}, this one has finished.`;
    let to = safeLink(proof);
    if (/^[0-9a-f]{64}$/i.test(proof)) {
      const hash = proof.toLowerCase();
      try { if (!(await chain(item.net)('tx_status', { _tx_hashes: [hash] }))[0]?.num_confirmations) return `${who}, I can't find that transaction on ${item.net}. If you've only just sent it, give it a minute and try again.`; }
      catch { return `${who}, I couldn't reach the blockchain just now. Please try again in a few minutes.`; }
      to = link(hash, item.net);
    }
    if (!to || to.length > 300) return `${who}, put a link or a transaction hash after \`/enter\`, so people can see what you did.`;
    let full = false;
    await board(item, (all) => {
      const old = all.findIndex((e) => same(e.by, c.user.login)), entry = { by: c.user.login, link: to, note: short(note, 140), at: c.created_at };
      if (old >= 0) all[old] = entry; else if (all.length >= MOST_ENTRIES) full = true; else all.push(entry);
    });
    return full ? `${who}, this one is full. Sorry!` : `You're in, ${who}. [See it on Gigsy](${SITE}/challenges/${item.n})`;
  };
  const pick = async (item, c) => {
    if (!same(c.user.login, item.by) && !same(c.user.login, OWNER)) return `Only **${item.by}** can pick the winner of this one.`;
    if (item.winner && item.proof) return `The blockchain already decided this one: **${item.winner}** won.`;
    const login = /^\/win\b[ \t]*@?([a-z\d](?:[a-z\d-]{0,38}))(?![\w-])/im.exec(c.body)?.[1];
    if (!login) return "Put the winner's GitHub name after `/win`.";
    if (same(login, item.by)) return "You can't win your own challenge. Nice try.";
    if (item.prize && item.status === 'open') return 'This one is won by taking the ADA, and it\'s still there.';
    const { entries } = readEntries((await gh('GET', `issues/comments/${item.board}`)).body), entry = entries.find((e) => same(e.by, login));
    if (!entry && item.status !== 'taken') return `**${login}** hasn't entered. They need to comment \`/enter\` first.`;
    await won(item, entry?.by ?? login);
    return `# ♛ [${item.winner}](https://github.com/${item.winner}) wins\n\n**${plain(item.title)}** is theirs. [See it on Gigsy](${SITE}/challenges/${item.n})`;
  };
  for (const c of comments) {
    const item = c.user.type !== 'Bot' && state.items.find((x) => x.n === about(c) && x.status !== 'closed');
    const reply = !item ? null : /^\/enter\b/im.test(c.body) ? await enter(item, c) : /^\/win\b/im.test(c.body) ? await pick(item, c) : null;
    state.seen = c.id; state.since = c.created_at;
    if (reply) { await save(); await say(item.n, reply); }
  }

  // 3. Prizes the blockchain decides.
  for (const net of ['Preprod', 'Mainnet']) try {
    const koios = chain(net), watched = state.items.filter((i) => i.prize && i.status === 'open' && i.net === net);
    for (let k = 0; k < watched.length; k += 20) {
      const some = watched.slice(k, k + 20);
      for (const u of await koios('utxo_info', { _utxo_refs: some.map((i) => i.prize.ref) })) {
        const item = u.is_spent && some.find((i) => i.prize.ref === `${u.tx_hash}#${u.tx_index}`);
        const took = item && await whoTook(koios, item.prize);
        if (!took) continue;
        item.proof = link(took.hash, net);
        const by = took.by && !same(took.by, item.by) ? took.by : null;
        if (by) await won(item, by); else { item.status = 'taken'; await board(item); }
        await save();
        await say(item.n, by ? `# ♛ [${by}](https://github.com/${by}) got it\n\nThe ${ada(item.prize, net)} has gone. ([transaction](${item.proof})) [See it on Gigsy](${SITE}/challenges/${item.n})`
          : `**The ${ada(item.prize, net)} has gone.** ([transaction](${item.proof})) ${took.by ? `It says **${took.by}** took it, who set this challenge, so nobody else won.` : `The transaction doesn't say who took it. If it was you, say so here. Then **${item.by}** can comment \`/win\` and your name.`}`);
      }
    }
  } catch (e) { console.log(`::warning::Could not check the prizes: ${String(e?.message ?? e).slice(0, 200)}`); }

  // The list has to fit in one GitHub message, so the oldest finished ones go first.
  while (state.items.length > KEEP && state.items.some((i) => i.status !== 'open')) state.items.splice(state.items.findIndex((i) => i.status !== 'open'), 1);
  await save();
  console.log(`${state.items.filter((i) => i.status === 'open').length} open`);
};

if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY) {
  await run({
    gh: github(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN),
    chain: (net) => (path, body) => call(`https://${net === 'Mainnet' ? 'api' : 'preprod'}.koios.rest/api/v1/${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
  });
}
