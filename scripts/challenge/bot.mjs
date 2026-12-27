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
    const entry = { by: v.by, how: v.how, prize: v.prize, proof: v.proof, date };
    if (v.prize) { state.over = 'Someone got it out!'; state.breaks.unshift(entry); } else state.breaks.push(entry);
    return `# ${v.prize ? 'THE SAFE IS EMPTY' : 'BROKEN'}\n\n${v.how} ${v.proof}\n\n${v.by ? `${nameOf(v)}, you're on the wall of fame.` : "The transaction doesn't say who did it. If it was you, tell us how."}\n\n@Ennyw, the contract is broken. Nobody should use it until it's fixed.`;
  }
  if (!v.prize) return null;
  state.over = 'The challenge is over: the poster took the ADA back or awarded it.';
  return `The 500 test ADA has left the contract, signed by the poster and on the agreed terms, so nobody broke in. The challenge is over. ([transaction](${v.proof}))`;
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
  write: (state) => write(state, CHALLENGE.lockTx),
  // The chain API being down is not worth an email: the next run tries again.
  after: async (state) => {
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
