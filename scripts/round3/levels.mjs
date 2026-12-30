// Challenge 3's contracts: what each one is for, its rules in plain JavaScript, and ordinary transactions
// that have to open it. Each one also has our own version in Aiken, and the two always have to agree.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { timeOf, unlock } from './lock.mjs';
import { DEADLINE, allowed as escrowAllows, build, keyOf, who } from '../round2/world.mjs';

const hex = (s) => Buffer.from(s, 'utf8').toString('hex'), sha = (h) => createHash('sha256').update(Buffer.from(h, 'hex')).digest('hex');
/** Kinder ways to write a few things: { word }, { secret }, { token } and { time }, for the bytes and numbers they stand for. */
export const spell = (x) => {
  if (Array.isArray(x)) return x.map(spell);
  if (!x || typeof x !== 'object') return x;
  if (typeof x.word === 'string') return hex(x.word);
  if (typeof x.secret === 'string') return sha(hex(x.secret));
  if (typeof x.token === 'string') return keyOf(`token ${x.token}`);
  if (typeof x.name === 'string') return hex(x.name);
  if (Number.isSafeInteger(x.time)) return DEADLINE + x.time * 1000;
  return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, spell(v)]));
};
/** A transaction for one of these contracts, worked out. */
export const make = (tx) => build(spell(tx), true);

const D = (...fields) => ({ constr: 0, fields });
const key = (x) => (typeof x?.key === 'string' ? keyOf(x.key) : /^[0-9a-f]{56}$/.test(x) ? x : null);
const whole = (n) => Number.isSafeInteger(n), wallet = (x) => typeof x?.address === 'string' && !who(x.address).script;
const parts = (d, n) => (d?.constr === 0 && d.fields?.length === n ? d.fields : null);
const running = (t) => t.ins.filter((i) => i.runs).length + t.also.length;
const lace = (o) => o.value.get('') ?? 0n, same = (a, b) => a.size === b.size && [...a].every(([k, n]) => b.get(k) === n);
const solid = (v) => new Map([...v].filter(([, n]) => n !== 0n));
const COIN = 'coin', change = { wallet: 'dave', ada: 250 };

/**
 *   fits(datum)      is this a datum somebody setting one up would use? Only those are ever tried.
 *   open(t, i, d)    the rules: may input `i`, with datum `d`, be unlocked by `t`?
 *   good(d)          a transaction that has to open it, from some dice
 *   score            the transactions its cost is the average of
 *
 * The real ones are locked until they open (sealed/, and lock.mjs), so nobody can read ahead. Once one has
 * opened it's kept in .round3/, with our own source, so it's only ever unlocked once.
 */
const KIT = { D, key, whole, wallet, parts, running, lace, same, solid, change, who, build, hex, sha, escrowAllows, COIN };
const here = (p) => new URL(p, import.meta.url), DRAFTS = process.env.ROUND3_DRAFTS, KEPT = here('../../.round3/');
const unpack = async ({ n, id, code, source, ours }) => ({ n, ...(await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)).default(KIT), id, source, ours });
const load1 = async (n) => {
  if (DRAFTS) return unpack(JSON.parse(fs.readFileSync(`${DRAFTS}/${n}.json`, 'utf8')));
  const kept = new URL(`${n}.json`, KEPT); if (fs.existsSync(kept)) return unpack(JSON.parse(fs.readFileSync(kept, 'utf8')));
  const { round, box } = JSON.parse(fs.readFileSync(here(`./sealed/${n}.json`), 'utf8')); if (Date.now() < timeOf(round)) return null;
  const text = await unlock(round, box), level = await unpack(JSON.parse(text)); fs.mkdirSync(KEPT, { recursive: true }); fs.writeFileSync(kept, text); fs.writeFileSync(new URL(`${n}-${level.id}.ak`, KEPT), level.source); return level;
};
/** How many there are altogether, open or not. */
export const COUNT = 8;
/** The ones that have opened, in order. If one can't be unlocked just now, neither can any after it. */
export const LEVELS = []; for (let n = 1; n <= COUNT; n++) { const l = await load1(n).catch((e) => { console.error(`Could not open contract ${n} yet: ${e.message}`); return null; }); if (!l) break; LEVELS.push(l); }
/** Always open, and worth nothing: somewhere to get your language working before the first one. */
export const WARMUP = await unpack({ n: 0, id: 'warm-up', ours: JSON.parse(fs.readFileSync(here('../../bounty/round-3/plutus.json'), 'utf8')).validators.find((v) => v.title === 'warm_up.echo.spend').compiledCode, source: fs.readFileSync(here('../../bounty/round-3/validators/warm_up.ak'), 'utf8'),
  code: `export default ({ whole, change }) => ({ name: 'The warm-up', does: 'Whoever says its number back can open it.', datum: 'a whole number', redeemer: 'the same number', fits: whole, open: (t, i, d) => i.do === d || i.do?.the === 'datum',
    good: ({ pick, roll }) => { const n = pick([0, 1, 42, -7, 1000, 1e6]); return { spend: [{ lock: pick([2, 100, 7000]), datum: n, do: n }], signed: roll(2) ? ['bob'] : [] }; }, score: [7, 42].map((n) => ({ spend: [{ lock: 100, datum: n, do: n }, change], signed: ['dave'] })) })` });
export const levelOf = (id) => [WARMUP, ...LEVELS].find((l) => l.id === id) ?? null;
/** Our own contract for each, compiled. */
export const OURS = Object.fromEntries([WARMUP, ...LEVELS].map((l) => [l.id, l.ours]));

/** May this transaction happen? Every lock in it has to say yes, and it can't be used for anything but unlocking. */
export const rules = (level, t) => {
  if (t.also.some((a) => !a.by)) return false;
  if (level.all) return level.all(t);
  return t.ins.filter((i) => i.ours).every((i) => i.says.datum !== undefined && level.open(t, { ...i, do: i.says.do }, i.says.datum));
};
/** Only datums that somebody setting one up would use. Locking your own ADA with nonsense isn't a robbery. */
export const sensible = (level, t) => [...t.ins, ...t.look].filter((i) => i.ours && i.says.datum !== undefined).every((i) => level.fits(i.says.datum));
