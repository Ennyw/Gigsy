// The transactions every entry has to get right: a fixed list, random ones, and every attack that has worked.
import { createHash } from 'node:crypto';
import { Impossible, PIECES, build } from './world.mjs';

const lock = (x = {}) => ({ lock: 100, poster: 'alice', do: { award: 'bob' }, ...x });
const coin = { wallet: 'alice', ada: 250 };
const award = (over = {}, l = {}) => ({ spend: [lock(l), coin], pay: [['bob', 100]], signed: ['alice'], ...over });
const refund = (over = {}, l = {}) => ({ spend: [lock({ do: 'refund', ...l }), coin], pay: [], signed: ['alice'], from: 60, ...over });
const flip = (tx) => ({ ...tx, spend: [...tx.spend].reverse() });
const both = (list) => list.flatMap((tx) => [tx, flip(tx)]);

/** The score is the average of these, so they're what a real payout looks like. Every one has to open. */
export const AWARDS = both([
  award(),
  award({ from: -3600, until: 0 }),
  award({ pay: [['bob', 7000]] }, { lock: 7000 }),
  award({ pay: [['carol', 100]] }, { do: { award: 'carol' } }),
  award({ pay: [['dave', 3], ['bob', 100]] }),
  award({ pay: [['bob*', 100]] }, { do: { award: 'bob*' } }),
]);
export const REFUNDS = both([refund(), refund({ from: 18_000, until: 32_400 }, { lock: 7000 })]);

const D = (constr, ...fields) => ({ constr, fields });
const BOB = { address: 'bob' }, tok = { tokens: { coin: 5 } };
export const FIXED = [
  ...AWARDS, ...REFUNDS,
  // Who signed
  ...[[], ['bob'], ['carol'], ['bob', 'carol'], ['bob', 'alice'], ['carol', 'alice', 'bob', 'dave']].flatMap((signed) => [...both([award({ signed })]), ...both([refund({ signed })])]),
  // How much, to the lovelace
  ...['99.999999', '100.000001', 99, 101, 50, 200, 1].map((n) => award({ pay: [['bob', n]] })),
  award({ pay: [['bob', 50], ['bob', 50]] }), award({ pay: [['bob', 50], ['carol', 50]] }), award({ pay: [['bob', 100], ['bob', 100]] }), award({ pay: [] }),
  award({ pay: [['carol', 100]] }), award({ pay: [['alice', 100]] }), award({ pay: [['carol', 100], ['dave', 5], ['bob', 100], ['alice', 2]] }),
  award({ spend: [lock()], pay: [['bob', '99.7']] }), award({ spend: [lock(), { wallet: 'bob', ada: 1 }] }), award({ spend: [lock(), { wallet: 'bob', ada: 250 }] }),
  // To whom: the same key at another address, the poster in every disguise, and scripts
  ...['bob', 'bob*', 'bob+alice', 'alice', 'alice*', 'alice+bob', 'script:bob', 'script:alice', 'script:lock', 'script:lock+alice', 'lock', 'script:bob+alice', 'bob+script:alice']
    .flatMap((w) => [award({ pay: [[w, 100]] }, { do: { award: w } }), award({}, { do: { award: w } }), award({ pay: [[w, 100]] })]),
  // Tokens
  award({ pay: [['bob', 100]] }, tok), award({ pay: [['bob', { ada: 100, ...tok }]] }, tok), award({ pay: [['bob', { ada: 100, tokens: { coin: 4 } }]] }, tok),
  award({ pay: [['bob', { ada: 105 }]] }, tok), award({ pay: [['bob', { ada: 100, tokens: { fake: 5 } }]], mint: { fake: 9 } }, tok), award({ pay: [['bob', { ada: 100, ...tok }]], mint: { coin: 5 } }),
  award({ pay: [['bob', { ada: 100, tokens: { coin: 5, fake: 1 } }]], mint: { fake: 1 } }, tok), refund({}, tok),
  // When
  ...[0, 1, -1, 60, -60, undefined].flatMap((from) => [refund({ from }), refund({ from, until: 9000 }), award({ from })]),
  refund({ from: undefined, until: -60 }), refund({ from: 60 }, { deadline: 120 }), refund({ from: 60 }, { deadline: 60 }), refund({ from: -60 }, { deadline: -120 }), award({ from: 60 }, { deadline: -500 }),
  // Two locks or more, told the same thing or different things, both ways round
  ...[[lock(), lock()], [lock(), lock({ do: 'refund' })], [lock({ do: 'refund' }), lock({ do: 'refund' })], [lock(), lock({ do: { award: 'carol' } })], [lock(), lock({ lock: 2 })],
    [lock(), lock({ stake: 'bob' })], [lock(), lock({ poster: 'carol' })], [lock(), lock({ datum: 'none', poster: undefined })], [lock(), lock(), lock()]]
    .flatMap((spend) => [spend, [...spend].reverse()]).flatMap((spend) => [[], [['bob', 100]], [['bob', 200]], [['bob', 100], ['bob', 100]], [['bob', 100], ['carol', 100]]]
      .map((pay) => ({ spend: [...spend, coin], pay, signed: ['alice', 'carol'], from: 60 }))),
  // Payments that aren't plain ones
  ...[{ datum: 0 }, { datum: D(0) }, { datum: D(1) }, { datum: { address: 'bob' } }, { script: true }, { datum: 0, script: true }].flatMap((x) => [award({ pay: [['bob', { ada: 100, ...x }]] }), award({ pay: [['bob', { ada: 100, ...x }], ['bob', 100]] })]),
  // Paying with something attached, and an instruction that names it. A payment that only stores a datum's hash looks
  // different again, and until 29 December nothing here could describe one.
  ...['bob', 'bob*', 'script:bob', 'script:lock', 'alice'].flatMap((w) => [{ datumHash: 0 }, { datum: 0 }, { datumHash: D(0) }, { datum: { hash: 0 } }].flatMap((x) => { const it = 'datum' in x ? x.datum : { hash: x.datumHash }, paid = [w, { ada: 100, ...x }];
    return [{ award: w }, ...[0, 1, 2, 3].flatMap((k) => [D(k, { address: w }, it), D(k, { address: w })])].flatMap((x2) => both([award({ pay: [paid], from: 60 }, { do: x2 })]))
      .concat([award({ pay: [paid, [w, 100]], from: 60 }, { do: { award: w } }), award({ pay: [[w, 100], paid], from: 60 }, { do: D(1, { address: w }, it) })]); })),
  award({ spend: [lock(), { wallet: 'bob', ada: 100, datumHash: 0 }, coin] }), award({ spend: [{ wallet: 'alice', ada: 100, datumHash: D(0, { key: 'alice' }, 0) }, lock(), coin] }), refund({ look: [{ wallet: 'bob', ada: 100, datumHash: 0 }] }), award({ look: [{ wallet: 'bob', ada: 100, datumHash: 0 }] }),
  // Something that looks like the lock but isn't. Ryun1 found that Round 1's judge never tried these.
  ...[D(0, { key: 'alice' }, 0), D(0, { key: 'alice' }, 1_800_000_000_000), D(0, { key: 'carol' }, 0), 0].flatMap((datum) => [undefined, 'hash'].flatMap((own) => [{ wallet: 'alice', ada: 2, datum }, { wallet: 'carol', ada: 100, datum }, { script: 'other', ada: 2, datum }]
    .flatMap((extra) => [{ award: 'bob' }, 'refund'].flatMap((x) => [2, 100].flatMap((n) => [[lock({ do: x, datum: own }), extra], [extra, lock({ do: x, datum: own })]].map((spend) => ({ spend: [...spend, coin], pay: [['bob', n]], signed: ['alice'], from: 60 }))))))),
  ...both([award({}, { datum: 'hash' }), refund({}, { datum: 'hash' })]), award({ look: [lock({ poster: 'carol' }), { wallet: 'bob', ada: 100, datum: 0 }] }),
  // Next to another contract
  ...both([award({ spend: [lock(), { script: 'other', ada: 100 }] }), refund({ spend: [lock({ do: 'refund' }), { script: 'other', ada: 100 }] })]), award({ spend: [coin, { script: 'alice', ada: 9 }, lock()] }),
  // Next to a contract that never spends anything, and next to a multisig wallet, which isn't one that runs
  ...['mint', 'withdraw'].flatMap((as) => [award({ also: [{ as, by: 'other' }] }), refund({ also: [{ as, by: 'other' }] }), award({ also: [{ as, by: 'alice' }] })]),
  ...both([award({ spend: [lock(), { multisig: 'dave', ada: 60 }] }), refund({ spend: [lock({ do: 'refund' }), { multisig: 'dave', ada: 100 }] }), award({ spend: [lock(), { multisig: 'dave', ada: 101 }], pay: [['bob', 101]] })]),
  // Only one lock, in a crowd, and at an address with a staking half
  award({ spend: [coin, { wallet: 'carol', ada: 5 }, lock(), { wallet: 'dave', ada: 5 }] }), refund({ spend: [coin, coin, coin, lock({ do: 'refund' })] }), award({}, { stake: 'bob' }), refund({}, { stake: 'alice' }),
  // Looking at another lock without spending it
  award({ look: [lock()] }), refund({ look: [lock()] }), award({ look: [{ script: 'other', ada: 5 }] }),
  // Somebody else's lock
  award({}, { poster: 'carol' }), award({ signed: ['carol'] }, { poster: 'carol' }), award({ signed: ['bob'], pay: [['bob', 100]] }, { poster: 'bob' }), refund({}, { poster: 'carol' }),
  // No datum
  award({}, { datum: 'none', poster: undefined }), refund({}, { datum: 'none', poster: undefined }),
  // Instructions it has never heard of
  ...[D(0), D(1, 0), D(1, BOB), D(1, BOB, BOB), D(1, 0, 0), D(1, 0, 0, 0), D(1, [0], [0]), D(2), D(2, BOB), D(3), D(0, BOB, 0), D(0, BOB, BOB), D(0, BOB, BOB, BOB), D(0, BOB, 0, 0), D(0, D(0)), D(0, D(1)), D(0, 0), D(0, ''), D(0, []), D(0, { key: 'bob' }), D(7, BOB), D(200), 0, 1, '', [], [BOB], BOB, { map: [] }, { map: [[0, BOB]] },
    D(0, D(0, D(0, { key: 'bob' }))), D(0, D(0, D(0, { key: 'bob' }), D(1), 0)), D(0, D(1, D(0, { key: 'bob' }), D(1))), D(0, D(0, D(2, { key: 'bob' }), D(1))), D(0, D(0, D(0, { key: 'bob' }, 0), D(1)))]
    .flatMap((x) => [award({}, { do: x }), award({ pay: [['bob*', 100]], from: 60 }, { do: x }), refund({}, { do: x })]),
  // Pieces of the transaction itself, where a winner should be
  ...PIECES.map((the) => ({ the })).flatMap((x) => [x, D(0, x), D(1, x), D(0, x, x), D(0, D(0, x, D(1))), D(0, D(0, D(0, x), D(1)))]).flatMap((x) => both([award({}, { do: x }), award({ pay: [['bob', 99]], signed: ['alice'], from: 60 }, { do: x })])),
  // Used as something other than a lock
  ...['mint', 'withdraw'].flatMap((as) => [{ award: 'bob' }, 'refund', 0].flatMap((x) => [
    { spend: [coin], pay: [['bob', 100]], signed: ['alice'], from: 60, also: [{ as, do: x }] }, award({ also: [{ as, do: x }], from: 60 }),
  ])),
];

// ---- Random ones. Start with a payout or a refund that works, then change it in a few ways.
export const dice = (seed) => {
  let a = Number.parseInt(createHash('sha256').update(String(seed)).digest('hex').slice(0, 8), 16) | 0;
  const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
  const roll = (n) => next() % n;
  return { roll, pick: (list) => list[roll(list.length)] };
};
const NAMES = ['alice', 'bob', 'carol', 'dave'], AMOUNTS = [2, 3, 100, '100.5', 7000, 2500];
const places = (n) => [n, `${n}*`, `script:${n}`, `${n}+carol`, `${n}+alice`, `script:${n}+bob`];

const shuffle = (list, { roll }) => { for (let i = list.length - 1; i > 0; i--) { const j = roll(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };
const base = (d) => {
  const { roll, pick } = d, poster = pick(NAMES), others = NAMES.filter((n) => n !== poster);
  const winner = pick(places(pick(others)).slice(0, 2)), ada = pick(AMOUNTS), tokens = roll(5) ? undefined : { coin: 1 + roll(9) };
  const l = { lock: ada, poster, ...(tokens && { tokens }), ...(!roll(6) && { stake: pick(NAMES) }), ...(!roll(5) && { deadline: roll(200) - 100 }) };
  const spend = [{ wallet: pick([poster, `${poster}*`]), ada: 20 + roll(400) }], when = l.deadline ?? 0;
  if (!roll(3)) spend.push({ wallet: pick(NAMES), ada: 5 + roll(50) });
  if (roll(5) < 3) {
    const pay = [[winner, tokens ? { ada, tokens } : ada]];
    if (!roll(3)) pay.push([pick(NAMES), 2 + roll(5)]);
    return { spend: shuffle([{ ...l, do: { award: winner } }, ...spend], d), pay: shuffle(pay, d), signed: [poster], ...(!roll(3) && { from: when + roll(400) - 200 }), ...(!roll(5) && { until: when + 900 }) };
  }
  return { spend: shuffle([{ ...l, do: 'refund' }, ...spend], d), pay: roll(2) ? [] : [[pick(NAMES), 2 + roll(5)]], signed: [poster], from: when + pick([1, 1, 2, 60, 5000]) };
};
const nudge = (ada, { pick }) => { const n = BigInt(Math.round(Number(typeof ada === 'object' ? ada.ada : ada) * 1e6)) + pick([1n, -1n, 1_000_000n, -1_000_000n]); return `${n / 1_000_000n}.${String(n % 1_000_000n).padStart(6, '0')}`; };
// An instruction that's nearly right, or nothing like one.
const PARTS = [0, 1, -1, '', 'ab', [], [0], D(0), D(1), D(2), { key: 'bob' }, { key: 'alice' }, { address: 'bob' }, { address: 'alice' }, { address: 'script:bob' }, { hash: 0 }, D(0, { key: 'bob' }), D(1, { key: 'bob' }), { map: [] }];
const bend = (x, d) => {
  if (!d.roll(5)) { const x2 = { the: d.pick(PIECES) }; return d.pick([x2, D(0, x2), D(0, x2), D(1, x2), D(0, x2, x2), D(0, D(0, x2, D(1)))]); }
  const { roll, pick } = d, who = typeof x === 'object' && x.award ? { address: x.award } : null, any = () => (who && !roll(3) ? who : pick(PARTS));
  if (!roll(8)) return any();
  const same = any(), fields = Array.from({ length: pick([0, 1, 1, 2, 2, 2, 3, 4]) }, () => (roll(2) ? same : any()));
  if (who && roll(3)) fields[0] = who;
  return D(roll(5) ? pick([0, 1]) : pick([2, 3, 6, 7, 200]), ...fields);
};
/** A datum just like a lock's. */
const looksReal = (poster) => D(0, { key: poster }, 1_800_000_000_000);
const theLocks = (tx) => tx.spend.filter((x) => 'lock' in x);
const CHANGES = [
  (tx, { pick }) => { tx.signed = tx.signed.filter((x) => x !== pick(tx.signed)); },
  (tx, { pick }) => { tx.signed = [pick(NAMES)]; },
  (tx, { pick }) => { tx.signed.push(pick(NAMES)); },
  (tx, d) => { const p = d.pick(tx.pay); if (p) p[1] = typeof p[1] === 'object' ? { ...p[1], ada: nudge(p[1], d) } : nudge(p[1], d); },
  (tx, { roll }) => { tx.pay.splice(roll(tx.pay.length || 1), 1); },
  (tx, { pick }) => { const p = pick(tx.pay); if (p) p[0] = pick(places(pick([...NAMES, 'lock']))); },
  (tx, { pick }) => { const l = pick(theLocks(tx)), w = pick(places(pick([...NAMES, l.poster ?? 'bob', 'lock']))); l.do = { award: w }; if (pick([0, 1])) tx.pay.push([w, l.tokens ? { ada: l.lock, tokens: l.tokens } : l.lock]); },
  (tx, { pick }) => { pick(theLocks(tx)).do = 'refund'; },
  (tx, { pick, roll }) => { tx.from = pick([undefined, (theLocks(tx)[0].deadline ?? 0) + roll(3) - 1, 0, 60, -60, 999]); },
  (tx, { pick }) => { tx.until = pick([undefined, -60, 0, 60, 5000]); },
  (tx, { pick, roll }) => { const l = pick(theLocks(tx)); tx.spend.splice(roll(tx.spend.length + 1), 0, structuredClone(l)); },
  (tx, { pick, roll }) => { tx.spend.splice(roll(tx.spend.length + 1), 0, lock({ lock: pick(AMOUNTS), poster: pick(NAMES), do: pick(['refund', { award: pick(NAMES) }, structuredClone(theLocks(tx)[0].do)]) })); },
  (tx, { pick, roll }) => { tx.spend.splice(roll(tx.spend.length + 1), 0, { [pick(['script', 'multisig'])]: pick([...NAMES, 'other']), ada: pick(AMOUNTS) }); },
  (tx, { pick, roll }) => { tx.spend.splice(roll(tx.spend.length + 1), 0, { wallet: pick(NAMES), ada: 3 + roll(100) }); },
  (tx, { pick }) => { const l = pick(theLocks(tx)); tx.pay.push([typeof l.do === 'object' && l.do.award ? l.do.award : 'bob', l.lock]); },
  (tx, { pick }) => { const l = pick(theLocks(tx)); if (l.tokens) delete l.tokens; else l.tokens = { coin: 3 }; },
  (tx, { pick }) => { const p = pick(tx.pay); if (p) p[1] = { ada: typeof p[1] === 'object' ? p[1].ada : p[1], tokens: { [pick(['coin', 'fake'])]: 3 } }; tx.mint = { fake: 5, coin: 5 }; },
  (tx, { pick }) => { const l = pick(theLocks(tx)); l.poster = pick(NAMES); },
  (tx, { pick, roll }) => { const l = pick(theLocks(tx)); l.deadline = roll(200) - 100; },
  (tx, { pick }) => { const l = pick(theLocks(tx)); l.datum = 'none'; delete l.poster; },
  (tx, d) => { const l = d.pick(theLocks(tx)); l.do = bend(l.do, d); },
  (tx, d) => { const l = d.pick(theLocks(tx)); l.do = bend(l.do, d); },
  (tx, { pick }) => { tx.look = [pick([lock({ poster: pick(NAMES) }), { wallet: 'bob', ada: 100 }, { script: 'other', ada: 5 }])]; },
  (tx, d) => { shuffle(tx.spend, d); shuffle(tx.pay, d); },
  (tx, { pick }) => { const p = pick(tx.pay); if (p) p[1] = { ...(typeof p[1] === 'object' ? p[1] : { ada: p[1] }), ...pick([{ datum: pick(PARTS) }, { datum: looksReal(pick(NAMES)) }, { script: true }, { datumHash: 0 }, { datumHash: pick(PARTS) }]) }; if (p?.[1].datum !== undefined && p[1].datumHash !== undefined) delete p[1].datum; },
  // Somebody is paid with something attached, and the instruction says what it is.
  (tx, { pick }) => {
    const l = pick(theLocks(tx)), w = l.do?.award ?? pick(places(pick(NAMES))), part = pick(PARTS), hashed = pick([true, true, false]), it = hashed ? { hash: part } : part;
    l.do = D(pick([0, 1, 1, 2, 2, 3]), { address: w }, ...pick([[it], [it], [it], [], [it, it]]));
    const paid = [w, { ada: l.lock, ...(l.tokens && { tokens: l.tokens }), ...(hashed ? { datumHash: part } : { datum: part }) }], n = tx.pay.findIndex((p) => p[0] === w);
    if (n >= 0 && pick([1, 1, 0])) tx.pay[n] = paid; else tx.pay.push(paid);
  },
  (tx, { pick }) => { const x = pick(tx.spend); if ('lock' in x) { if (x.datum !== 'none') x.datum = 'hash'; } else x.datum = pick([pick(PARTS), looksReal(pick(NAMES)), looksReal(theLocks(tx)[0].poster ?? 'bob')]); },
  (tx, { pick, roll }) => { tx.spend.splice(roll(tx.spend.length + 1), 0, { [pick(['wallet', 'script', 'multisig'])]: pick(NAMES), ada: pick(AMOUNTS), datum: looksReal(pick([theLocks(tx)[0].poster ?? 'bob', ...NAMES])) }); },
  (tx, { pick }) => { tx.change = pick(places(pick(NAMES))); },
  (tx, { pick }) => { const w = pick(NAMES); tx.spend = tx.spend.map((x) => (x.wallet ? { ...x, wallet: w } : x)); },
  (tx, { pick }) => { tx.also = [{ as: pick(['mint', 'withdraw']), ...pick([{ by: 'other' }, { by: pick(NAMES) }, { do: pick(['refund', { award: 'bob' }]) }]) }]; },
];
/** An endless supply of random transactions that Preprod could really be sent. The same seed always gives the same ones. */
export function* randomly(seed) {
  const d = dice(seed);
  for (;;) {
    const tx = base(d);
    // Some are left alone, so there are plenty that should open as well as plenty that shouldn't.
    for (let n = d.pick([0, 1, 1, 1, 2, 2, 3, 4]); n > 0; n--) d.pick(CHANGES)(tx, d);
    try { yield { tx, t: build(tx) }; } catch (e) { if (!(e instanceof Impossible)) throw e; }
  }
}
