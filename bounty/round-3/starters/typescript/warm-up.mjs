// Whoever says its number back can open it.   npm i @harmoniclabs/plu-ts && node warm-up.mjs
import { writeFileSync } from 'node:fs';
import { PScriptContext, compile, pBool, passert, pfn, pmatch, punIData, unit } from '@harmoniclabs/plu-ts';

const no = () => pBool(false);
const contract = pfn([PScriptContext.type], unit)(({ redeemer, purpose }) =>
  passert.$(pmatch(purpose).onSpending(({ datum }) => pmatch(datum).onJust(({ val }) => punIData.$(redeemer).eq(punIData.$(val))).onNothing(no))._(no)));

// Cardano wraps a compiled contract in a short header that says how long it is.
const bytes = Buffer.from(compile(contract, [1, 1, 0])), size = bytes.length;
const head = size < 24 ? [0x40 + size] : size < 256 ? [0x58, size] : [0x59, size >> 8, size & 255];
writeFileSync('my-contract.txt', Buffer.concat([Buffer.from(head), bytes]).toString('hex'));
console.log('Your contract is in my-contract.txt');
