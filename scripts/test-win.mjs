// The pictures people share: what they say, and that they can only say what's true.
import assert from 'node:assert/strict';
import { picture, readBoard, winOf } from '../api/_win.mjs';
import { page } from '../api/win.mjs';
import { png } from '../api/card.mjs';

const e = (login, id, cost, lang = null) => ({ login, id, cost, lang, at: `2026-12-30T19:00:0${cost % 10}Z`, url: 'https://github.com/x' });
const state = { levels: [{ id: 'one', name: 'The one', does: 'One.', par: 1000 }, { id: 'two', name: 'The two', does: 'Two.', par: 2000 }], entries: [e('ann', 'one', 700, 'Rust'), e('bob', 'one', 800), e('bob', 'two', 1990), e('cat', 'one', 1500)], clans: {} };
const b = readBoard(`words\n<!-- gigsy-round-3 ${JSON.stringify(state)} -->`), has = (s, ...x) => x.forEach((t) => assert.ok(String(s).includes(t), `${s} should say ${t}`));

const ann = winOf(b, 'ANN'); has(ann.title, 'Leading'); assert.equal(ann.cost, 2700); has(ann.says, '10.0%', '1 of the 2 crowns'); assert.ok(ann.won);
const one = winOf(b, 'ann', 'one'); has(one.says, 'holds the crown', '30.0%', 'Rust'); assert.equal(one.path, '/win/ann/one'); assert.deepEqual(one.steps.map((s) => s.login), ['bob', 'ann']);
const two = winOf(b, 'bob', 'one'); assert.ok(!two.won); has(two.says, '2nd', '100 behind ann'); has(winOf(b, 'bob').title, 'The two'); has(winOf(b, 'cat', 'one').says, '3rd', '800 behind ann');
assert.equal(winOf(b, 'dan'), null); assert.equal(winOf(b, 'ann', 'two'), null); assert.equal(winOf(b, 'ann', 'nope'), null); assert.equal(winOf(b, '"><script>'), null); assert.equal(winOf(readBoard('nothing'), 'ann'), null); assert.equal(winOf(readBoard(`<!-- gigsy-round-3 {"entries":[]} -->`), 'ann'), null);
console.log('ok   it only says what the board says');
const nasty = winOf(readBoard(`<!-- gigsy-round-3 ${JSON.stringify({ ...state, entries: [e('ann', 'one', 700, '<b>"&')] })} -->`), 'ann', 'one'); for (const x of [picture(nasty), page(nasty, nasty.path)]) assert.ok(!x.includes('<b>'), 'a language is only ever words');
has(page(one, one.path), 'summary_large_image', 'https://gigsy-demo.vercel.app/api/card?who=ann&#38;what=one', 'href="/challenges"', 'x.com/intent/post');
const crowd = { ...state, entries: Array.from({ length: 60 }, (_, i) => e(`person-number-${i}`, 'one', 900 - i * 3)) }, last = winOf(readBoard(`<!-- gigsy-round-3 ${JSON.stringify(crowd)} -->`), 'person-number-0', 'one');
for (const w of [ann, one, two, last]) { const image = png(picture(w)); assert.equal(image.readUInt32BE(16), 1200); assert.equal(image.readUInt32BE(20), 630); assert.ok(image.length > 20_000); assert.ok(picture(w).includes(`>${w.login}</text>`)); }
console.log('ok   and draws it, however many are in it');
