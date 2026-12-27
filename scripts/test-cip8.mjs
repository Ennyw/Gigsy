// Tests for supabase/functions/_shared/cip8.ts (server-side wallet login check).
// Signatures come from Lucid Evolution's own CIP-8 signData, an independent
// implementation, plus hand-tampered variants. Run: node scripts/test-cip8.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blake2b } from '@noble/hashes/blake2b';
import { CML } from '@lucid-evolution/lucid';
import { signData } from '@lucid-evolution/sign_data';
import { verifyCip8, decodeCbor, hexToBytes, bytesToHex } from '../supabase/functions/_shared/cip8.ts';

const blake2b224 = (data) => blake2b(data, { dkLen: 28 });
const hex = (s) => Buffer.from(s, 'utf8').toString('hex');

function makeWallet(networkId = 0) {
  const sk = CML.PrivateKey.generate_ed25519();
  const keyHash = sk.to_public().hash();
  const stakeSk = CML.PrivateKey.generate_ed25519();
  const base = CML.BaseAddress.new(
    networkId,
    CML.Credential.new_pub_key(keyHash),
    CML.Credential.new_pub_key(stakeSk.to_public().hash()),
  ).to_address();
  const enterprise = CML.EnterpriseAddress.new(networkId, CML.Credential.new_pub_key(keyHash)).to_address();
  const reward = CML.RewardAddress.new(networkId, CML.Credential.new_pub_key(stakeSk.to_public().hash())).to_address();
  return { skBech32: sk.to_bech32(), stakeBech32: stakeSk.to_bech32(), rewardHex: reward.to_hex(), baseHex: base.to_hex(), enterpriseHex: enterprise.to_hex() };
}

const message = 'Gigsy sign-in\nNonce: abc123';
const payload = new TextEncoder().encode(message);

async function check(addressHex, signed, overrides = {}) {
  return verifyCip8({
    signatureHex: signed.signature,
    keyHex: signed.key,
    addressHex,
    expectedPayload: payload,
    blake2b224,
    ...overrides,
  });
}

test('accepts the stake key, on the stake address or the base address', async () => {
  const w = makeWallet();
  for (const h of [w.rewardHex, w.baseHex]) {
    const res = await check(h, signData(h, hex(message), w.stakeBech32));
    assert.equal(res.ok, true, res.reason);
  }
});

test('a payment key does not prove the stake account behind a base address', async () => {
  const w = makeWallet();
  const res = await check(w.baseHex, signData(w.baseHex, hex(message), w.skBech32));
  assert.deepEqual(res, { ok: false, reason: 'Key does not own this account' });
});

test('accepts an enterprise address', async () => {
  const w = makeWallet();
  const signed = signData(w.enterpriseHex, hex(message), w.skBech32);
  assert.equal((await check(w.enterpriseHex, signed)).ok, true);
});

test('rejects a different message', async () => {
  const w = makeWallet();
  const signed = signData(w.baseHex, hex(message + ' '), w.skBech32);
  const res = await check(w.baseHex, signed);
  assert.deepEqual(res, { ok: false, reason: 'Signed message does not match' });
});

test('rejects claiming someone else\'s address (the old SHA-256 attack)', async () => {
  const victim = makeWallet();
  const attacker = makeWallet();
  const signed = signData(attacker.baseHex, hex(message), attacker.skBech32);
  const res = await check(victim.baseHex, signed);
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'Signed address does not match');
});

test('rejects a key that does not own the signed address', async () => {
  const victim = makeWallet();
  const attacker = makeWallet();
  // Attacker signs with their key but puts the victim's address in the header.
  const signed = signData(victim.baseHex, hex(message), attacker.skBech32);
  const res = await check(victim.baseHex, signed);
  assert.deepEqual(res, { ok: false, reason: 'Key does not own this account' });
});

test('rejects a tampered signature', async () => {
  const w = makeWallet();
  const signed = signData(w.baseHex, hex(message), w.stakeBech32);
  const bytes = hexToBytes(signed.signature);
  bytes[bytes.length - 1] ^= 0x01; // flip a bit in the Ed25519 signature
  const res = await check(w.baseHex, { ...signed, signature: bytesToHex(bytes) });
  assert.deepEqual(res, { ok: false, reason: 'Invalid signature' });
});

test('rejects mainnet addresses', async () => {
  const w = makeWallet(1);
  const signed = signData(w.baseHex, hex(message), w.skBech32);
  const res = await check(w.baseHex, signed);
  assert.deepEqual(res, { ok: false, reason: 'Only testnet (Preprod) addresses are accepted' });
});

test('rejects garbage input without throwing', async () => {
  const res = await verifyCip8({ signatureHex: 'zz', keyHex: '00', addressHex: '00', expectedPayload: payload, blake2b224 });
  assert.equal(res.ok, false);
});

test('Lucid output has the COSE layout the verifier expects', () => {
  const w = makeWallet();
  const signed = signData(w.baseHex, hex(message), w.skBech32);
  const sign1 = decodeCbor(hexToBytes(signed.signature));
  assert.equal(sign1.length, 4);
  const prot = decodeCbor(sign1[0]);
  assert.equal(prot.get(1), -8);
  assert.equal(bytesToHex(prot.get('address')), w.baseHex);
});

// ---------------------------------------------------------------------------
// bech32 helpers, checked against CML
// ---------------------------------------------------------------------------
import { addressToBech32, walletIdentity } from '../supabase/functions/_shared/bech32.ts';

test('addressToBech32 matches CML for base and enterprise addresses', () => {
  const w = makeWallet();
  for (const h of [w.baseHex, w.enterpriseHex]) {
    assert.equal(addressToBech32(hexToBytes(h)), CML.Address.from_hex(h).to_bech32());
  }
});

test('walletIdentity of a base address is its stake address', () => {
  const w = makeWallet();
  const base = CML.BaseAddress.from_address(CML.Address.from_hex(w.baseHex));
  const reward = CML.RewardAddress.new(0, base.stake()).to_address().to_bech32();
  assert.equal(walletIdentity(hexToBytes(w.baseHex)), reward);
  assert.match(reward, /^stake_test1/);
});

test('mainnet mode accepts a mainnet address and rejects a testnet one', async () => {
  const main = makeWallet(1);
  const ok = await check(main.baseHex, signData(main.baseHex, hex(message), main.stakeBech32), { networkId: 1 });
  assert.equal(ok.ok, true, ok.reason);
  const test_ = makeWallet(0);
  const bad = await check(test_.baseHex, signData(test_.baseHex, hex(message), test_.stakeBech32), { networkId: 1 });
  assert.deepEqual(bad, { ok: false, reason: 'Only mainnet addresses are accepted' });
});

test('default (Preprod) mode rejects a mainnet address', async () => {
  const main = makeWallet(1);
  const res = await check(main.baseHex, signData(main.baseHex, hex(message), main.stakeBech32));
  assert.deepEqual(res, { ok: false, reason: 'Only testnet (Preprod) addresses are accepted' });
});
