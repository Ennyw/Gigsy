// What a profile shows off. Usage: node --import ./scripts/ts-hooks.mjs scripts/test-wins.mjs
const { winsOf } = await import('../src/components/profile/wins.ts');
const { CLOSE, PLACES, WINNER } = await import('../src/config/round1.ts');
let failed = 0; const ok = (n, p, s) => { console.log(`${p ? 'ok  ' : 'FAIL'} ${n}`); if (!p) { failed++; console.log(s); } };
const e = (login, award) => ({ login, award, url: 'https://github.com/x', at: '' });
const now = { cheapest: [e('kite', 15000), e('ramosn', 16000)], thieves: [{ login: 'nova', n: 2, fastest: 1 }], thefts: [], reigns: [], tries: 0, crown: { login: 'kite' } };
const set = [{ n: 7, title: 'Shrink it', by: 'ann', winner: 'RAMOSN' }, { n: 8, title: 'x', by: 'ann', winner: null }];
ok('Round 1 has the right winner', PLACES[0].login === WINNER && PLACES[0].award === 12588 && PLACES[1].login === 'Ryun1' && PLACES[1].award === 12701, PLACES);
ok('nobody is in both lists for the same entry', CLOSE.every((c) => !PLACES.some((p) => p.url === c.url)), CLOSE);
let w = winsOf('RamosN', now, set);
ok('crowns come first, whatever the capitals', w.length === 3 && w[0].big === '♛' && w[1].big === '♛' && w[2].big === '2nd', w);
ok('whoever has the crown now is told so', winsOf('kite', now, set)[0].title === 'Has the crown');
ok('thieves are proud of it', winsOf('nova', now, set)[0].big === '2×');
ok('the first person in is the first person in', winsOf('mofayaz', now, set).some((x) => x.big === '1st' && /first person/.test(x.says)));
ok('nobody gets a win for nothing, or before the scores arrive', !winsOf('zed', now, set).length && winsOf('kite', null, undefined).length === 0);
process.exit(failed ? 1 : 0);
