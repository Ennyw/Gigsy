// What a profile shows off. Usage: node --import ./scripts/ts-hooks.mjs scripts/test-wins.mjs
const { winsOf } = await import('../src/components/profile/wins.ts');
let failed = 0; const ok = (n, p, s) => { console.log(`${p ? 'ok  ' : 'FAIL'} ${n}`); if (!p) { failed++; console.log(s); } };
const e = (login, award) => ({ login, award, url: 'https://github.com/x' });
const board = { entries: [e('ramosn', 20360), e('Ennyw', 28786)], records: [e('Ennyw', 28786), e('ramosn', 20360)], efforts: [] };
const breaks = [{ by: 'MoFayaz' }, { by: null }, { by: 'ramosn' }], set = [{ n: 7, title: 'Shrink it', by: 'ann', winner: 'RAMOSN' }, { n: 8, title: 'x', by: 'ann', winner: null }];
let w = winsOf('ramosn', breaks, board, set);
ok('crowns come first, whatever the capitals', w.length === 3 && w[0].big === '♛' && w[1].big === '♛' && w[2].big === '3rd', w);
w = winsOf('ennyw', breaks, board, set); ok('second place is said plainly', w.length === 1 && w[0].big === '2nd' && /0\.0288/.test(w[0].says), w);
ok('the first person in is the first person in', winsOf('MoFayaz', breaks, board, set)[0].big === '1st');
ok('nobody gets a win for nothing, or before the scores arrive', !winsOf('zed', breaks, board, set).length && !winsOf('ramosn', null, null, undefined).length);
process.exit(failed ? 1 : 0);
