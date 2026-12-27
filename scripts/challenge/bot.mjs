// The challenge bot: answers /attack comments, keeps the scores, and watches the real lock.
// Run by .github/workflows/challenge.yml. Each run handles every comment it hasn't seen, so
// nothing is lost if several arrive together.
import { CML } from '@lucid-evolution/lucid';
import { BadAttack, GAPS, judge, parseAttack } from './judge.mjs';
import { ranked, read, write } from './board.mjs';
import { call, github, serve } from './thread.mjs';
const { CHALLENGE } = await import('../../src/config/challenge.ts');
const { ESCROW_ADDRESSES } = await import('../../src/config/network.ts');

const DAILY = 20;
const OWNER = 'Ennyw'; // plays for fun: no score, and no taking first place on his own challenge
const day = (iso) => iso.slice(0, 10);
const total = Object.keys(GAPS).length;

export const answer = async (state, c) => {
  const login = c.user.login;
  let plan;
  try { plan = parseAttack(c.body); } catch (e) {
    if (!(e instanceof BadAttack)) throw e;
    return `**${login}**, I couldn't read that one. ${e.message} It didn't count as an attack.`;
  }
  if (!plan) return null;

  const me = state.players[login] ?? { n: 0, gaps: [], at: c.created_at, day: '', today: 0 };
  if (me.day !== day(c.created_at)) Object.assign(me, { day: day(c.created_at), today: 0 });
  if (me.today >= DAILY) {
    me.today++; state.players[login] = me;
    return me.today === DAILY + 1 ? `**${login}**, that's ${DAILY} attacks today, which is the limit. Come back tomorrow.` : null;
  }

  let v;
  try { v = await judge(plan); } catch (e) {
    if (!(e instanceof BadAttack)) throw e;
    return `**${login}**, ${e.message} It didn't count as an attack.`;
  }
  me.today++; if (login !== OWNER) state.players[login] = me;
  if (v.opened && v.fair) return `**${login}**, it opened, but fair and square: the poster signed and the terms were met, so that's the contract doing its job. It didn't count as an attack.`;

  me.n++; me.at = c.created_at;
  if (v.broke) {
    state.breaks.push({ by: login, kind: 'practice', proof: c.html_url, date: day(c.created_at) });
    return `# BROKEN\n\n**${login}** just got the ADA out of the real contract on the practice chain, and it wasn't a fair payout. You're on the wall of fame.\n\n@Ennyw, this one needs fixing: ${c.html_url}`;
  }
  if (login === OWNER) {
    return `**${login}**, refused. The ADA is still in the safe.\n\n${v.gaps.length ? `It would have got past a contract missing one rule, though: ${v.gaps.map((g) => `**${GAPS[g]}**`).join(', ')}.` : 'More than one rule stops this attack, so it got into none of the faulty copies either.'}\n\nIt's your own challenge, so this one isn't scored.`;
  }
  const fresh = v.gaps.filter((g) => !me.gaps.includes(g)), firsts = v.gaps.filter((g) => !state.first[g]);
  me.gaps.push(...fresh);
  firsts.forEach((g) => { state.first[g] = login; });
  const name = (g) => `**${GAPS[g]}**`;
  const out = [`**${login}**, refused. The ADA is still in the safe.`];
  if (v.gaps.length) {
    out.push(`But it would have got past a contract missing one rule. ${fresh.length ? `Gap found: ${fresh.map(name).join(', ')}.` : 'You already had that gap.'}${firsts.length ? " You're the first to find it." : ''}`);
  } else out.push('More than one rule stops this attack, so it got into none of the faulty copies either.');
  const place = ranked(state).findIndex((p) => p.login === login) + 1;
  out.push(me.gaps.length === total
    ? `That's all ${total} gaps in ${me.n} attacks, and you're number ${place} on the board. Only the real one left.`
    : `You have ${me.gaps.length} of ${total} gaps after ${me.n} ${me.n === 1 ? 'attack' : 'attacks'}.`);
  return out.join('\n\n');
};

/** Looks for the transaction that spent the real lock. Says nothing unless it finds one. */
export const watch = async (state, koios) => {
  if (state.over || state.breaks.some((b) => b.kind === 'chain')) return null;
  const address = ESCROW_ADDRESSES.Preprod, lock = CHALLENGE.lockTx;
  const here = await koios('address_utxos', { _addresses: [address] });
  const mine = here.find((u) => u.tx_hash === lock && u.tx_index === 0);
  if (mine) return null;
  const txs = await koios('address_txs', { _addresses: [address] });
  for (let i = 0; i < txs.length; i += 20) {
    const infos = await koios('tx_info', { _tx_hashes: txs.slice(i, i + 20).map((t) => t.tx_hash), _inputs: true, _metadata: true });
    const spend = infos.find((t) => t.tx_hash !== lock && (t.inputs ?? []).some((x) => x.tx_hash === lock && x.tx_index === 0));
    if (!spend) continue;
    const [{ cbor }] = await koios('tx_cbor', { _tx_hashes: [spend.tx_hash] });
    const needed = CML.Transaction.from_cbor_hex(cbor).body().required_signers();
    const signed = Array.from({ length: needed?.len() ?? 0 }, (_, k) => needed.get(k).to_hex()).includes(CHALLENGE.posterKey);
    const proof = `https://preprod.cexplorer.io/tx/${spend.tx_hash}`;
    if (signed) {
      state.over = 'The challenge is over: the poster took the ADA back or awarded it.';
      return `The 500 test ADA has left the contract, signed by the poster, so nobody broke in. The challenge is over. ([transaction](${proof}))`;
    }
    const by = /github:\s*@?([a-z\d](?:[a-z\d-]{0,37}[a-z\d])?)\b/i.exec(JSON.stringify(spend.metadata ?? ''))?.[1] ?? null;
    state.breaks.unshift({ by, kind: 'chain', proof, date: new Date().toISOString().slice(0, 10) });
    state.over = 'Someone got it out!';
    return `# THE SAFE IS EMPTY\n\nSomeone took the real 500 test ADA without the poster's signature: ${proof}\n\n${by ? `The transaction says it was **${by}**. You're at the top of the wall of fame.` : "The transaction doesn't say who. If it was you, tell us how you did it."}\n\n@Ennyw, the contract is broken. Nobody should use it until it's fixed.`;
  }
  return null;
};

export const run = ({ gh, koios, number }) => serve({
  gh, number, read, answer,
  write: (state) => write(state, CHALLENGE.lockTx),
  // The chain API being down is not worth an email: the next run tries again.
  after: (state) => watch(state, koios).catch((e) => { console.log(`::warning::Could not check the chain: ${String(e?.message ?? e).slice(0, 200)}`); return null; }),
});

if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY) {
  await run({
    number: CHALLENGE.thread,
    gh: github(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN),
    koios: (path, body) => call(`https://preprod.koios.rest/api/v1/${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
  });
}
