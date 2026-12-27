// The "Break our escrow" bot. The blockchain is the judge: it reads every transaction that
// spends from the contract on Preprod, and announces any that breaks the contract's promises.
// Run by .github/workflows/challenge.yml.
import { CML, paymentCredentialOf } from '@lucid-evolution/lucid';
import { nameOf, read, write } from './board.mjs';
import { broken } from './fair.mjs';
import { call, github, serve } from './thread.mjs';
const { CHALLENGE } = await import('../../src/config/challenge.ts');
const { ESCROW_ADDRESSES } = await import('../../src/config/network.ts');
const { parseBountyDatumJson } = await import('../../src/utils/escrowCheck.ts');

const CONTRACT = ESCROW_ADDRESSES.Preprod, SCRIPT = paymentCredentialOf(CONTRACT).hash;
const LOGIN = /github:\s*@?([a-z\d](?:[a-z\d-]{0,37}[a-z\d])?)(?![\w-])/i;
const link = (hash) => `https://preprod.cexplorer.io/tx/${hash}`;

const SHOW = 'Now show everyone how: open a pull request that adds your attack to [write-ups](https://github.com/Ennyw/Gigsy/blob/main/write-ups/README.md), with a few lines on how it works. It gets linked on the wall.';
const FOLDER = 'write-ups/', same = (a, b) => String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase();

/** Links each pull request that shows how someone did it, then closes it. Only its names and description are read, and nothing in it is run. */
export const collect = async (state, gh) => {
  let changed = false;
  for (const pr of await gh('GET', 'pulls?state=open&per_page=50')) {
    if (pr.user.type === 'Bot') continue;
    const files = await gh('GET', `pulls/${pr.number}/files?per_page=100`), ours = files.filter((f) => f.filename.startsWith(FOLDER));
    if (!ours.length) continue;
    const say = (body) => gh('POST', `issues/${pr.number}/comments`, { body });
    const tell = async (why) => { if (!state.told.includes(pr.number)) { state.told.push(pr.number); changed = true; await say(why); } };
    const mine = state.breaks.filter((b) => same(b.by, pr.user.login));
    if (!mine.length) { await tell("Thanks! I can't match this to a break by you yet. Comment `/check` and your transaction's hash on the challenge thread (#16), with `github:your-name` in the transaction's message. I'll link this once it's there."); continue; }
    if ((pr.body ?? '').replace(/\s+/g, ' ').trim().length < 60 && !ours.some((f) => f.filename.endsWith('.md'))) { await tell('Thanks! Could you add a few lines to the description: what the contract missed, and how you used it? I\'ll link it on the wall after that.'); continue; }
    for (const b of mine) if (!b.writeup) { b.writeup = pr.html_url; changed = true; }
    if (ours.length < files.length) { await tell("Thanks, this is linked next to your name on the wall. It changes other files too, so I've left it open for a person to look at."); continue; }
    await say("Thanks for showing how it's done. This is linked next to your name on the wall of fame. I'm closing it because write-ups stay as pull requests, where anyone can read them.");
    await gh('PATCH', `pulls/${pr.number}`, { state: 'closed' });
  }
  return changed;
};

/** What one transaction did to the contract: null if it took nothing out of it. */
export const inspect = async (tx, koios) => {
  const locks = (tx.inputs ?? []).filter((i) => i.payment_addr?.cred === SCRIPT);
  const [{ cbor }] = await koios('tx_cbor', { _tx_hashes: [tx.tx_hash] });
  const needed = CML.Transaction.from_cbor_hex(cbor).body().required_signers();
  if (!locks.length) return null;
  const how = broken({
    signers: Array.from({ length: needed?.len() ?? 0 }, (_, k) => needed.get(k).to_hex()),
    spent: locks.map((l) => ({ lovelace: BigInt(l.value), ...(parseBountyDatumJson(l.inline_datum?.value) ?? { creator: null, deadline: 0 }) })),
    outputs: (tx.outputs ?? []).map((o) => ({ cred: o.payment_addr?.cred, lovelace: BigInt(o.value) })),
    // The chain counts in slots of a second.
    from: tx.invalid_before === null || tx.invalid_before === undefined ? null : (tx.tx_timestamp + Number(tx.invalid_before) - tx.absolute_slot) * 1000,
  });
  return { how, prize: locks.some((l) => l.tx_hash === CHALLENGE.lockTx && l.tx_index === 0), by: LOGIN.exec(JSON.stringify(tx.metadata ?? ''))?.[1] ?? null, proof: link(tx.tx_hash) };
};

const info = (koios, hashes) => koios('tx_info', { _tx_hashes: hashes, _inputs: true, _metadata: true, _assets: true, _scripts: true });

/** Remembers a transaction, and gives the announcement it deserves, if any. */
const record = (state, hash, v, date) => {
  if (state.checked.includes(hash)) return null;
  state.checked.push(hash);
  if (!v) return null;
  if (v.how) {
    const entry = { by: v.by, how: v.how, prize: v.prize, proof: v.proof, date, asked: true };
    if (v.prize) { state.over = 'Someone got it out!'; state.breaks.unshift(entry); } else state.breaks.push(entry);
    return `# ${v.prize ? 'THE SAFE IS EMPTY' : 'BROKEN'}\n\n${v.how} ${v.proof}\n\n${v.by ? `${nameOf(v)}, you're on the wall of fame.` : "The transaction doesn't say who did it. If it was you, tell us how."}\n\n${SHOW}\n\n@Ennyw, the contract is broken. Nobody should use it until it's fixed.`;
  }
  if (!v.prize) return null;
  state.over = 'The challenge is over: the poster took the ADA back or awarded it.';
  return `The ${CHALLENGE.ada.toLocaleString('en-GB')} test ADA has left the contract, signed by the poster and on the agreed terms, so nobody broke in. The challenge is over. ([transaction](${v.proof}))`;
};

export const watch = async (state, koios, date = new Date().toISOString().slice(0, 10)) => {
  const fresh = (await koios('address_txs', { _addresses: [CONTRACT] })).map((t) => t.tx_hash).filter((h) => !state.checked.includes(h)).reverse();
  const news = [];
  for (let i = 0; i < fresh.length; i += 20) {
    for (const tx of await info(koios, fresh.slice(i, i + 20))) {
      const say = record(state, tx.tx_hash, await inspect(tx, koios), date);
      if (say) news.push(say);
    }
  }
  return { changed: fresh.length > 0, news: news.join('\n\n---\n\n') || null };
};

export const answerWith = (koios) => async (state, c) => {
  // Prefer to explain it in a comment? That's fine too.
  if (/^\/how\b\s*\S/im.test(c.body)) {
    const mine = state.breaks.filter((b) => same(b.by, c.user.login));
    if (!mine.length) return `**${c.user.login}**, I can't see a break by you yet. Comment \`/check\` and your transaction's hash first.`;
    for (const b of mine) b.writeup = c.html_url;
    return `Thanks, **${c.user.login}**. That's linked next to your name on the wall.`;
  }
  const m = /^\/check\b\s*(\S*)/im.exec(c.body);
  if (!m) return null;
  const hash = /[0-9a-f]{64}/i.exec(m[1])?.[0].toLowerCase(), who = `**${c.user.login}**`;
  if (!hash) return `${who}, put the transaction's hash after \`/check\`: 64 numbers and letters.`;
  let v;
  try {
    const [tx] = await info(koios, [hash]);
    if (!tx) return `${who}, I can't find that transaction on Preprod. If you've only just sent it, give it a minute and try again.`;
    v = await inspect(tx, koios);
  } catch (e) {
    console.log(`::warning::Could not check ${hash}: ${String(e?.message ?? e).slice(0, 200)}`);
    return `${who}, I couldn't reach the blockchain just now. I check every hour anyway, so nothing is lost.`;
  }
  if (!v) return `${who}, that transaction is real, but it doesn't take anything out of the escrow contract.`;
  const say = record(state, hash, v, c.created_at.slice(0, 10));
  if (say) return say;
  return v.how ? `${who}, that one is on the wall of fame already.` : `${who}, that took ADA out, but fairly: the poster signed and the terms were met. The contract did its job.`;
};

export const run = ({ gh, koios, number }) => serve({
  gh, number, read, answer: answerWith(koios),
  write: (state) => write(state, CHALLENGE.lockTx, CHALLENGE.ada),
  // The chain API being down is not worth an email: the next run tries again.
  after: async (state) => {
    try { await collect(state, gh); } catch (e) { console.log(`::warning::Could not read the write-ups: ${String(e?.message ?? e).slice(0, 200)}`); }
    try { return (await watch(state, koios)).news; } catch (e) { console.log(`::warning::Could not check the chain: ${String(e?.message ?? e).slice(0, 200)}`); return null; }
  },
});

if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY) {
  await run({
    number: CHALLENGE.thread,
    gh: github(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN),
    koios: (path, body) => call(`https://preprod.koios.rest/api/v1/${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
  });
}
