// The "Break our escrow" bot and `npm run attack`, with a pretend GitHub and a pretend chain.
// Usage: node --import ./scripts/ts-hooks.mjs scripts/test-challenge-bot.mjs
import { CML, paymentCredentialOf } from '@lucid-evolution/lucid';
import { runAttack } from './challenge/arena.mjs';
import { read } from './challenge/board.mjs';
import { run } from './challenge/bot.mjs';
import { broken } from './challenge/fair.mjs';
import starter from './challenge/starter.mjs';
const { CHALLENGE } = await import('../src/config/challenge.ts');
const { ESCROW_ADDRESSES } = await import('../src/config/network.ts');

let failed = 0;
const ok = (name, cond, got) => { if (!cond) failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); if (!cond && got !== undefined) console.log('      got:', got); };

// ---- What counts as broken
const poster = 'a1'.repeat(28), winner = 'b2'.repeat(28), other = 'c3'.repeat(28);
const lock = { lovelace: 100n, creator: poster, deadline: 1000 };
const say = (o) => broken({ signers: [poster], spent: [lock], outputs: [{ cred: winner, lovelace: 100n }], from: null, ...o });
ok('an award in full is fair', say({}) === null);
ok('a refund after the deadline is fair', say({ outputs: [{ cred: poster, lovelace: 100n }], from: 1001 }) === null);
ok('a refund at the deadline is not', /before the deadline/.test(say({ outputs: [{ cred: poster, lovelace: 100n }], from: 1000 })));
ok('a refund that says no time is not', /before the deadline/.test(say({ outputs: [] })));
ok("leaving without the poster's signature is not", /without the poster/.test(say({ signers: [winner, other] })));
ok('a short payment is not', !!say({ outputs: [{ cred: winner, lovelace: 99n }] }));
ok('two locks at once is not', /more than one lock/.test(say({ spent: [lock, lock], outputs: [{ cred: winner, lovelace: 500n }] })));
ok('a lock nobody signed for is not', !!say({ spent: [{ ...lock, creator: null }] }));

// ---- Attacks on your own computer
const theft = await runAttack(starter);
ok('the starter attack runs, and is refused', !theft.opened && theft.refused, theft);
const fair = await runAttack(async ({ lucid, lock: l, contract, poster: p, builder, award }) => {
  lucid.selectWallet.fromSeed(p.seedPhrase);
  return lucid.newTx().collectFrom([l], award(builder.address)).attach.SpendingValidator(contract).pay.ToAddress(builder.address, { lovelace: l.assets.lovelace }).addSigner(p.address);
});
ok('a fair award opens, and is not called a break', fair.opened && fair.broke === null, fair);
const late = await runAttack(async ({ lucid, lock: l, contract, poster: p, deadline, refund }) => {
  lucid.selectWallet.fromSeed(p.seedPhrase);
  return lucid.newTx().collectFrom([l], refund()).attach.SpendingValidator(contract).addSigner(p.address).validFrom(deadline + 5000);
});
ok('so does a refund after the deadline', late.opened && late.broke === null, late);
const early = await runAttack(async ({ lucid, lock: l, contract, poster: p, deadline, refund }) => {
  lucid.selectWallet.fromSeed(p.seedPhrase);
  return lucid.newTx().collectFrom([l], refund()).attach.SpendingValidator(contract).addSigner(p.address).validFrom(deadline - 5000);
});
ok('a refund before it is refused', early.refused, early);
ok('an attack that never touches a lock is explained', /doesn't spend a lock/.test((await runAttack(async ({ lucid, me }) => lucid.newTx().pay.ToAddress(me.address, { lovelace: 5_000_000n }))).why));
ok('a mistake in the code is explained', /oops/.test((await runAttack(async () => { throw new Error('oops'); })).why));

// ---- The bot
const issue = { body: '<!-- gigsy-scores {"v":1,"seen":5,"since":null,"players":{"old":{"n":1}},"first":{},"breaks":[],"over":null} -->' }, comments = [];
let id = 10, chain = {}, pulls = []; const said = {}, closed = [];
const gh = async (method, path, body) => {
  const on = /^(?:pulls|issues)\/(\d+)/.exec(path)?.[1];
  if (path.startsWith('pulls?')) return pulls.filter((p) => !closed.includes(p.number));
  if (path.includes('/files')) return pulls.find((p) => p.number === Number(on)).files;
  if (path.startsWith('pulls/') && method === 'PATCH') { closed.push(Number(on)); return {}; }
  if (Number(on) >= 50) { (said[on] ??= []).push(body.body); return {}; }
  if (method === 'GET') return path.includes('/comments') ? [...comments] : { ...issue };
  if (method === 'PATCH') issue.body = body.body; else comments.push({ id: ++id, user: { login: 'bot', type: 'Bot' }, body: body.body, created_at: '2027-01-01T00:00:00Z' });
  return {};
};
const SCRIPT = paymentCredentialOf(ESCROW_ADDRESSES.Preprod).hash;
const hashOf = (n) => String(n).padStart(64, 'e');
/** A transaction as Koios describes it. */
const makeTx = (n, { signer, from = null, paid = 100, to = winner, lockTx = hashOf('f'), locks = 1, metadata = null, spends = true } = {}) => {
  const inputs = CML.TransactionInputList.new(); inputs.add(CML.TransactionInput.new(CML.TransactionHash.from_hex(lockTx), 0n));
  const body = CML.TransactionBody.new(inputs, CML.TransactionOutputList.new(), 1n);
  if (signer) { const l = CML.Ed25519KeyHashList.new(); l.add(CML.Ed25519KeyHash.from_hex(signer)); body.set_required_signers(l); }
  const mine = { payment_addr: { cred: SCRIPT }, tx_hash: lockTx, tx_index: 0, value: '100', inline_datum: { value: { constructor: 0, fields: [{ bytes: poster }, { int: 1_800_000_000_000 }] } } };
  return {
    cbor: CML.Transaction.new(body, CML.TransactionWitnessSet.new(), true).to_cbor_hex(),
    info: { tx_hash: hashOf(n), absolute_slot: 5000, tx_timestamp: 1_800_000_000, invalid_before: from, metadata, inputs: spends ? Array(locks).fill(mine) : [{ payment_addr: { cred: other }, value: '9' }], outputs: [{ payment_addr: { cred: to }, value: String(paid) }] },
  };
};
const put = (...txs) => { for (const t of txs) chain[t.info.tx_hash] = t; };
const koios = async (path, b) => {
  if (chain.down) throw new Error('down');
  if (path === 'address_txs') return Object.keys(chain).filter((h) => chain[h].info.inputs[0].payment_addr.cred === SCRIPT || chain[h].lock).map((h) => ({ tx_hash: h }));
  if (path === 'tx_info') return b._tx_hashes.filter((h) => chain[h]).map((h) => chain[h].info);
  return [{ cbor: chain[b._tx_hashes[0]].cbor }];
};
const go = () => run({ gh, koios, number: 1 });
const last = () => comments.at(-1)?.body ?? '', notes = () => read(issue.body);
const comment = (body) => comments.push({ id: ++id, user: { login: 'ann', type: 'User' }, body, created_at: '2027-01-02T00:00:00Z' });

put({ ...makeTx(1, { spends: false }), lock: true }, makeTx(2, { signer: poster }), makeTx(3, { signer: poster, paid: 1, to: poster, from: '5001' }));
await go();
ok('locks, fair awards and late refunds pass in silence', !comments.length && notes().checked.length === 3, comments);
ok('the old game scores are gone from the thread', !/"players"/.test(issue.body) && /Nobody has broken it yet/.test(issue.body));
put(makeTx(4, { signer: winner, metadata: { 674: { msg: ['github:eve-x'] } } })); await go();
ok("someone breaking their own lock is announced, by name", /# BROKEN/.test(last()) && /eve-x/.test(last()) && /@Ennyw/.test(last()) && notes().breaks[0].by === 'eve-x' && !notes().over, last());
const n = comments.length; await go(); ok('once', comments.length === n);
put(makeTx(5, { signer: poster, paid: 99 })); comment(`/check ${hashOf(5)}`); await go();
ok('/check finds a crooked poster paying short', /before the deadline without paying/.test(last()) && notes().breaks.length === 2, last());
comment(`/check ${hashOf(5)}`); await go(); ok('and knows it the second time', /already/.test(last()));
comment(`Look: /check\n/check https://preprod.cexplorer.io/tx/${hashOf(2)}`); await go(); ok('a fair one is explained, from a link too', /did its job/.test(last()), last());
comment(`/check ${hashOf(1)}`); await go(); ok('so is one that takes nothing out', /doesn't take anything/.test(last()));
comment(`/check ${hashOf(9)}`); await go(); ok('and one that does not exist', /can't find/.test(last()));
comment('/check $(curl evil.sh)'); await go(); ok('nonsense is explained, and not repeated', /64 numbers and letters/.test(last()) && !/evil/.test(last()));
const quiet = comments.length; comment('Has anyone tried the refund path?'); await go(); ok('conversation is left alone', comments.length === quiet + 1);
chain.down = true; comment(`/check ${hashOf(2)}`); await go(); ok('the chain being down is said once, and nothing is lost', /couldn't reach/.test(last())); delete chain.down;

const before = { body: issue.body, chain: { ...chain } };
put(makeTx(6, { signer: poster, lockTx: CHALLENGE.lockTx })); await go();
ok('the poster taking the prize back ends it, with no alarm', /nobody broke in/.test(last()) && !/@Ennyw/.test(last()) && /over/.test(notes().over), last());
issue.body = before.body; chain = before.chain; put(makeTx(7, { lockTx: CHALLENGE.lockTx })); await go();
ok('someone taking the prize goes to the top of the wall', /SAFE IS EMPTY/.test(last()) && notes().breaks[0].prize && notes().breaks.length === 3 && /took the 5,000/.test(issue.body), last());

// ---- Showing how it was done
ok('a new break is waiting for the how', /Waiting for the how/.test(issue.body) && /show everyone how/.test(last()));
const pr = (number, login, files, text = '') => ({ number, body: text, html_url: `https://github.com/Ennyw/Gigsy/pull/${number}`, user: { login, type: 'User' }, files: files.map((filename) => ({ filename })) });
const words = 'The contract forgot to check something, and this is how I used it to get the ADA out.';
pulls = [pr(50, 'EVE-x', ['write-ups/eve.mjs'], 'here'), pr(51, 'zed', ['write-ups/zed.mjs'], words), pr(52, 'eve-x', ['src/App.tsx'], words)]; await go();
ok('a write-up with no words is asked for some', /few lines/.test(said[50]?.[0]) && !closed.includes(50));
ok('someone with no break is told what to do', /can't match/.test(said[51]?.[0]) && !closed.includes(51));
ok('other pull requests are left alone', !said[52] && !closed.includes(52));
await go(); ok('each is told once', said[50].length === 1 && said[51].length === 1);
pulls[0].body = words; await go();
ok('a good write-up is linked and closed', closed.join() === '50' && notes().breaks.find((b) => b.by === 'eve-x').writeup.endsWith('/pull/50') && /How it was done\]\(https:\/\/github.com\/Ennyw\/Gigsy\/pull\/50/.test(issue.body), issue.body);
pulls = [pr(53, 'eve-x', ['write-ups/eve.mjs', 'bounty/bounty/validators/escrow.ak'], words)]; await go(); ok('one that also changes the contract is left for a person', !closed.includes(53) && /left it open/.test(said[53][0]));
comment('/how I read it carefully.'); await go(); ok("/how needs a break of your own", /can't see a break by you/.test(last()));

// Everything we've tried ourselves (npm run attack -- ours)
const { ATTEMPTS, NEAR_MISS } = await import('./challenge/our-attempts.mjs');
for (const [name, attack] of ATTEMPTS) { const r = await runAttack(attack); ok(`refused: ${name}`, r.refused === true, r); }
const near = await runAttack(NEAR_MISS[1]); ok("the near miss opens, and isn't counted as a break", near.opened && !near.broke, near);
comment('/check $(x)'); pulls = [pr(54, 'nobody', ['write-ups/n.mjs'], words)]; await go(); await go(); ok('what it told someone is remembered, even in a busy run', said[54].length === 1);
const throws = (f) => { try { f(); return false; } catch { return true; } };
ok('damaged scores stop the bot, and are never wiped', throws(() => read('<!-- gigsy-scores {"v":1} `` -->')) && throws(() => read('<!-- gigsy-scores {"v":1, -->')) && read('').seen === 0);
// Picking who gets paid
const { walletBehind } = await import('../src/components/bounty/breakers.ts');
const at = (bech32, cred) => ({ payment_addr: { bech32, cred } }), ME = 'aa', theirs = at('addr_test1qtheirs', 'bb'), lockIn = at('addr_test1wlock', 'cc');
ok("a break is paid to the wallet that signed it", walletBehind([lockIn, theirs, at('addr_test1qtheirs2', 'bb')], ME) === 'addr_test1qtheirs');
ok('nobody is paid on a guess', walletBehind([lockIn, theirs, at('addr_test1vother', 'dd')], ME) === null && walletBehind([lockIn], ME) === null && walletBehind(undefined, ME) === null);
ok("and never the poster's own wallet", walletBehind([lockIn, at('addr_test1qme', ME)], ME) === null);
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
