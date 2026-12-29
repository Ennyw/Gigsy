// Builds one of our described transactions with a real wallet library, and gives back exactly what
// it shows the contract. The tests use it to prove that world.mjs shows contracts the real thing.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { Constr, Data, Emulator, Lucid, PROTOCOL_PARAMETERS_DEFAULT, credentialToAddress, generateEmulatorAccount, datumToHash, validatorToScriptHash } from 'lucid-judge';
import { createScalusEvaluator } from '@lucid-evolution/scalus-uplc';
import { build, coinOf, contexts, keyOf } from './world.mjs';

const V3 = JSON.parse(fs.readFileSync(new URL('./v3-costs.json', import.meta.url), 'utf8'));
const PARAMS = { ...PROTOCOL_PARAMETERS_DEFAULT, maxTxExMem: 16_500_000n, costModels: { ...PROTOCOL_PARAMETERS_DEFAULT.costModels, PlutusV3: V3 } };
// A contract that always says no, so the library reports what it was shown.
const NEVER = { type: 'PlutusV3', script: '450101002601' }, HASH = validatorToScriptHash(NEVER);

let shown = null;
const inner = createScalusEvaluator({ protocolMajorVersion: 11 });
const evaluator = { ...inner, evaluate: async (...a) => { try { return await inner.evaluate(...a); } catch (e) { shown = e.args ?? e.cause?.args ?? null; throw e; } } };
const me = generateEmulatorAccount({ lovelace: 1_000_000_000n });
const emulator = new Emulator([me], PARAMS);
emulator.time = 1_799_000_000_000;
const lucid = await Lucid(emulator, 'Custom', { evaluator });
lucid.selectWallet.fromSeed(me.seedPhrase);

const cred = (c) => ({ type: c.index === 0 ? 'Key' : 'Script', hash: c.fields[0] });
const address = (data) => {
  const [pay, stake] = Data.from(data).fields;
  return credentialToAddress('Preprod', cred(pay), stake.index === 0 ? cred(stake.fields[0].fields[0]) : undefined);
};
const assets = (value) => Object.fromEntries([...value].filter(([, n]) => n > 0n).map(([k, n]) => [k ? `${k}746f6b656e` : 'lovelace', n]));
// Our stand-in for the contract's hash, swapped for the real script's.
const real = (hex) => hex.replaceAll(keyOf('lock'), HASH);
const plain = (x) => (x instanceof Constr ? { [x.index]: x.fields.map(plain) } : Array.isArray(x) ? x.map(plain) : x instanceof Map ? { map: [...x].map(([k, v]) => [plain(k), plain(v)]) } : typeof x === 'bigint' ? String(x) : x);

/** What the library showed the contract, and what we would have, with the fee left out of both (ours is made up). */
export const compare = async (tx) => {
  const t = build(tx), coins = (kind, list) => list.map((i, n) => ({ txHash: coinOf(kind, n).id, outputIndex: coinOf(kind, n).index, address: address(real(i.address.data)), assets: assets(i.value), ...(i.datum && (i.hashed ? { datumHash: datumToHash(real(i.datum)), ...(i.runs && { datum: real(i.datum) }) } : { datum: real(i.datum) })) }));
  const [first] = contexts(t);
  const hashes = (hex) => [...t.ins, ...t.look, ...t.outs].filter((o) => o.hashed).reduce((h, o) => h.replaceAll(createHash('sha256').update(o.datum).digest('hex'), datumToHash(real(o.datum))), hex);
  const [, red] = Data.from(hashes(real(first))).fields;
  const own = t.ins.findIndex((i) => i.ours), ins = coins('in', t.ins);
  let b = lucid.newTx().collectFrom([ins[own]], Data.to(red)).attach.SpendingValidator(NEVER);
  for (const [n, u] of ins.entries()) if (n !== own) b = b.collectFrom([u]);
  if (t.look.length) b = b.readFrom(coins('look', t.look));
  const last = t.outs.at(-1);
  for (const o of t.outs.slice(0, -1)) b = o.datum || o.script ? b.pay.ToAddressWithData(address(real(o.address.data)), o.datum ? { kind: o.hashed ? 'hash' : 'inline', value: o.hashed ? datumToHash(real(o.datum)) : real(o.datum) } : undefined, assets(o.value), o.script ? NEVER : undefined) : b.pay.ToAddress(address(real(o.address.data)), assets(o.value));
  for (const s of t.signed) b = b.addSignerKey(s);
  if (t.from !== null) b = b.validFrom(t.from);
  if (t.until !== null) b = b.validTo(t.until);
  shown = null;
  let why;
  try { await b.complete({ coinSelection: false, changeAddress: address(real(last.address.data)), localUPLCEval: true }); } catch (e) { why = String(e?.message ?? e); }
  if (!shown) throw new Error(`The library wouldn't build it: ${why?.slice(0, 300)}`);
  const tidy = (hex) => {
    const c = Data.from(hex), info = c.fields[0].fields;
    info[3] = 0n; info[11] = ''; // the fee, and the transaction's own hash
    const change = info[2].at(-1).fields[1]; change.set('', new Map([['', 0n]])); // the change, which depends on the fee
    return JSON.stringify(plain(c), null, 1);
  };
  // The hashes we make up, swapped for real ones.
  const mine = hashes(real(first).replaceAll(keyOf('a stored script'), HASH));
  return { theirs: tidy(shown[0]), ours: tidy(mine) };
};
