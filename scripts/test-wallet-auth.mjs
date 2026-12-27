// wallet-auth from the outside: real signatures against the real function, with an in-memory database.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { CML } from '@lucid-evolution/lucid';
import { signData } from '@lucid-evolution/sign_data';
import './supabase-mock-hooks.mjs';

let serve;
globalThis.Deno = { env: { get: (k) => ({ SUPABASE_URL: 'http://x', SUPABASE_SERVICE_ROLE_KEY: 'test-secret' })[k] }, serve: (f) => (serve = f) };
const { db, signUp } = await import('./supabase-mock.mjs');
await import('../supabase/functions/wallet-auth/index.ts');

const call = async (body, jwt) => {
  const r = await serve(new Request('http://x', { method: 'POST', body: JSON.stringify(body), headers: jwt ? { Authorization: `Bearer ${jwt}` } : {} }));
  return { status: r.status, ...(await r.json()) };
};
const cred = (sk) => CML.Credential.new_pub_key(sk.to_public().hash());
const base = (pay, stake) => CML.BaseAddress.new(0, cred(pay), cred(stake)).to_address();
function wallet() {
  const pay = CML.PrivateKey.generate_ed25519(), stake = CML.PrivateKey.generate_ed25519();
  const reward = CML.RewardAddress.new(0, cred(stake)).to_address(), addr = base(pay, stake);
  return { pay, stake, rewardHex: reward.to_hex(), reward: reward.to_bech32(), baseHex: addr.to_hex(), base: addr.to_bech32() };
}
async function signIn(addressHex, sk, extra = {}, jwt) {
  const { nonce, message } = await call({ action: 'challenge' });
  const { signature, key } = signData(addressHex, Buffer.from(message).toString('hex'), sk.to_bech32());
  const body = { action: jwt ? 'link' : 'verify', nonce, addressHex, signature, key, walletName: 'eternl', ...extra };
  return { ...(await call(body, jwt)), body };
}
const honest = (w, jwt) => signIn(w.rewardHex, w.stake, { payAddressHex: w.baseHex }, jwt);
const profile = (w) => db.profiles.find((p) => p.wallet_identity === w.reward);

test('signs in with the stake key, and back into the same account', async () => {
  const w = wallet(), a = await honest(w), b = await honest(w);
  assert.equal(a.status, 200, a.error);
  assert.equal(a.token_hash, b.token_hash);
  assert.equal(profile(w).cardano_address, w.base);
});

test("nobody gets into an account by joining their own payment key to its stake key", async () => {
  const victim = wallet(), thief = wallet();
  await honest(victim);
  const mixed = base(thief.pay, victim.stake).to_hex();
  for (const sk of [thief.pay, thief.stake]) {
    const r = await signIn(mixed, sk);
    assert.equal(r.status, 401);
    assert.equal(r.token_hash, undefined);
  }
  const them = signUp('thief@example.com');
  assert.equal((await signIn(mixed, thief.pay, {}, `jwt-${them.id}`)).status, 401, 'nor link it');
});

test('nor claim an account before its owner arrives', async () => {
  const victim = wallet(), thief = wallet();
  assert.equal((await signIn(base(thief.pay, victim.stake).to_hex(), thief.pay)).status, 401);
  // the old placeholder email could be worked out from the public stake address
  const guess = createHash('sha256').update(victim.reward).digest('hex').slice(0, 32);
  const squatter = signUp(`w_${guess}@wallet.gigsy.invalid`);
  const r = await honest(victim);
  assert.equal(r.status, 200, r.error);
  assert.notEqual(r.token_hash, `token-for-${squatter.id}`);
});

test('a payout address from another account is ignored, and one already taken does not block sign-in', async () => {
  const a = wallet(), b = wallet();
  await signIn(a.rewardHex, a.stake, { payAddressHex: b.baseHex });
  assert.equal(profile(a).cardano_address, null);
  profile(a).cardano_address = b.base;
  const r = await honest(b);
  assert.equal(r.status, 200, r.error);
  assert.equal(profile(b).cardano_address, null);
  for (const payAddressHex of ['zz', 7, '00', 'ff'.repeat(57)]) assert.equal((await signIn(a.rewardHex, a.stake, { payAddressHex })).status, 200);
});

test('a used sign-in cannot be replayed', async () => {
  const { body } = await honest(wallet());
  assert.equal((await call(body)).status, 401);
});

test('wallets without a stake key still sign in with their own address', async () => {
  const sk = CML.PrivateKey.generate_ed25519(), addr = CML.EnterpriseAddress.new(0, cred(sk)).to_address();
  assert.equal((await signIn(addr.to_hex(), sk)).status, 200);
  assert.equal(db.profiles.find((p) => p.wallet_identity === addr.to_bech32()).cardano_address, addr.to_bech32());
});

test('linking works for its owner and refuses a wallet someone else has', async () => {
  const w = wallet(), me = signUp('me@example.com'), other = signUp('other@example.com');
  assert.equal((await honest(w, `jwt-${me.id}`)).linked, true);
  assert.equal((await honest(w, `jwt-${other.id}`)).status, 409);
  assert.equal((await signIn(w.rewardHex, w.stake, { action: 'link' })).status, 401);
});
