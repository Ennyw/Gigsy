// People's own challenges, with a pretend GitHub and a pretend chain.
// Usage: node --import ./scripts/ts-hooks.mjs scripts/test-community-bot.mjs
import { run } from './community/bot.mjs';
import { readEntries, readList } from './community/board.mjs';
const F = await import('../src/utils/communityForm.ts');

let failed = 0;
const ok = (name, pass, seen) => { console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}`); if (!pass) { failed++; if (seen !== undefined) console.log(seen); } };

const issues = [], comments = []; let id = 100;
const add = (n, login, body, type = 'User') => { const c = { id: ++id, body, issue_url: `https://api.github.com/repos/x/y/issues/${n}`, created_at: new Date(1.8e12 + id * 1000).toISOString(), user: { login, type } }; comments.push(c); return c; };
const gh = async (method, path, body) => {
  const [p, q = ''] = path.split('?'), s = new URLSearchParams(q), page = (a) => a.slice((Number(s.get('page') ?? 1) - 1) * 100, Number(s.get('page') ?? 1) * 100);
  if (method === 'POST' && p === 'issues') { const i = { number: 90, state: 'open', labels: body.labels, title: body.title, body: body.body, user: { login: 'github-actions[bot]', type: 'Bot' } }; issues.push(i); return i; }
  if (method === 'GET' && p === 'issues') return page(issues.filter((i) => i.labels.includes(s.get('labels')) && (!s.get('creator') || i.user.login === s.get('creator'))));
  if (method === 'GET' && p === 'issues/comments') return page(comments.filter((c) => !s.get('since') || c.created_at >= s.get('since')));
  let m = /^issues\/comments\/(\d+)$/.exec(p);
  if (m) { const c = comments.find((x) => x.id === Number(m[1])); if (method === 'PATCH') c.body = body.body; return c; }
  m = /^issues\/(\d+)(\/comments)?$/.exec(p); const i = issues.find((x) => x.number === Number(m[1]));
  if (m[2]) return add(i.number, 'github-actions[bot]', body.body, 'Bot');
  if (method === 'PATCH') Object.assign(i, body);
  return i;
};
const H = (c) => c.repeat(64);
const chain = { utxos: {}, txs: [], down: false };
const koios = (net) => async (path, b) => {
  if (chain.down) throw new Error('down');
  if (path === 'utxo_info') return b._utxo_refs.map((r) => chain.utxos[r]).filter((u) => u && u.net === net);
  if (path === 'address_txs') return chain.txs.filter((t) => t.net === net).map((t) => ({ tx_hash: t.tx_hash }));
  if (path === 'tx_info') return chain.txs.filter((t) => b._tx_hashes.includes(t.tx_hash));
  if (path === 'tx_status') return b._tx_hashes.map((h) => ({ num_confirmations: chain.txs.some((t) => t.tx_hash === h && t.net === net) ? 3 : null }));
  throw new Error(path);
};
const lock = (c, net, address, message) => { chain.utxos[`${H(c)}#0`] = { net, tx_hash: H(c), tx_index: 0, address, value: '25000000', block_height: 10, is_spent: false }; chain.txs.push({ net, tx_hash: H(c), inputs: [], metadata: message ? { 674: { msg: [message] } } : null }); };
const take = (c, by, net, message) => { chain.utxos[`${H(c)}#0`].is_spent = true; chain.txs.push({ net, tx_hash: H(by), inputs: [{ tx_hash: H(c), tx_index: 0 }], metadata: message ? { 674: { msg: [message] } } : null }); };

const NOW = Date.parse('2026-12-28T12:00:00Z');
const go = (now = NOW) => run({ gh, chain: koios, now });
/** What GitHub makes of the form. */
const filled = (d, ticks = 2) => { const url = new URL(F.issueLink({ ...F.BLANK, ...d })), g = (k) => url.searchParams.get(k) || '_No response_';
  return [['kind', 'What kind is it?'], ['net', 'Preprod or mainnet?'], ['what', 'What do people have to do?'], ['win', 'How does someone win?'], ['prize', 'Locked ADA to take'], ['target', 'Where is it on the blockchain?'], ['link', 'Code or website'], ['ends', 'Last day'], ['offer', 'What do they win?']].map(([k, h]) => `### ${h}\n\n${g(k)}`).join('\n\n') + `\n\n### Before you post\n\n- [${ticks > 0 ? 'X' : ' '}] mine\n- [${ticks > 1 ? 'X' : ' '}] pay`; };
const GOOD = { title: 'Smallest hello world', kind: 'Make it better', what: 'Write a validator that only opens for the word hello.\n\nMake it tiny.', win: 'Fewest bytes when it closes.', ends: '2027-01-31' };
const open = (number, login, d = {}, ticks) => issues.push({ number, state: 'open', labels: [F.LABEL], title: d.title ?? GOOD.title, body: filled({ ...GOOD, ...d }, ticks), created_at: '2026-12-28T10:00:00Z', user: { login, type: 'User' } });
const list = () => readList(issues.find((i) => i.number === 90)?.body), item = (n) => list().items.find((i) => i.n === n);
const on = (n) => comments.filter((c) => c.issue_url.endsWith(`/${n}`)), last = (n) => on(n).at(-1)?.body ?? '';
const entries = (n) => readEntries(comments.find((c) => c.id === item(n).board).body);

// The form's headings must match what the code looks for.
const { readFileSync } = await import('node:fs');
const yml = readFileSync(new URL('../.github/ISSUE_TEMPLATE/challenge.yml', import.meta.url), 'utf8');
const labels = [...yml.matchAll(/^    id: (\w+)\n    attributes:\n      label: (.+)$/gm)].map((m) => `${m[1]}=${m[2]}`);
ok("GitHub's form asks what the code reads", labels.join('|') === [...filled(GOOD).matchAll(/### (.+)/g)].map((m, k) => `${['kind', 'net', 'what', 'win', 'prize', 'target', 'link', 'ends', 'offer', 'rules'][k]}=${m[1]}`).join('|') && (yml.match(/required: true/g) ?? []).length === 4, labels);

await go(); ok('the list is made the first time', issues.length === 1 && /None yet/.test(issues[0].body));
open(1, 'ann'); await go();
ok('a good challenge goes up', item(1)?.kind === 'Make it better' && item(1).ends === '2027-01-31' && /live on Gigsy/.test(last(1)) && entries(1).about.what.includes('\n\nMake it tiny.') && /Smallest hello world/.test(issues[0].body), last(1));
await go(); ok('nothing is said twice', on(1).length === 1);

add(1, 'bob', '/enter https://github.com/bob/hello 91 bytes <b>[x](y)</b> @ann'); await go();
ok('an entry goes in', item(1).entries === 1 && item(1).who[0] === 'bob' && entries(1).entries[0].link === 'https://github.com/bob/hello' && /You're in/.test(last(1)));
ok("an entry's words can't ping or make links", !/[^\u200b]@ann|\]\(y\)/.test(comments.find((c) => c.id === item(1).board).body.split('<!--')[0].replace(/@\u200b/g, '')));
add(1, 'bob', '/enter https://github.com/bob/hello2'); add(1, 'cy', '/enter javascript:alert(1)'); add(1, 'cy', '/enter'); add(1, 'dee', `/enter ${H('a')}`); add(1, 'eve', 'nice one'); await go();
ok('entering again replaces it, and bad links are refused', item(1).entries === 1 && entries(1).entries[0].link.endsWith('hello2') && on(1).filter((c) => /put a link/.test(c.body)).length === 2 && /can't find that transaction/.test(last(1)));
chain.txs.push({ net: 'Preprod', tx_hash: H('a'), inputs: [] }); add(1, 'dee', `/enter ${H('a')} mine`); await go();
ok('a real transaction is linked', entries(1).entries[1].link === `https://preprod.cexplorer.io/tx/${H('a')}`);

add(1, 'bob', '/win bob'); await go(); ok("only its poster picks the winner", /Only \*\*ann/.test(last(1)) && !item(1).winner);
add(1, 'ann', '/win ann'); await go(); ok("the poster can't win", /can't win your own/.test(last(1)));
add(1, 'ann', '/win zed'); await go(); ok('the winner must have entered', /hasn't entered/.test(last(1)));
add(1, 'ann', '/win @BOB'); await go();
ok('the winner is crowned and the thread closed', item(1).winner === 'bob' && item(1).status === 'won' && issues.find((i) => i.number === 1).state === 'closed' && /♛/.test(issues[0].body));
await go(); ok('it stays won', item(1).status === 'won');
add(1, 'late', '/enter https://x.com/late'); await go(); ok('late entries are turned away', /finished/.test(last(1)));

// Mistakes
open(2, 'ann', { what: 'x', link: 'http://a.com' }); await go();
ok('a bad one is told what to fix, once', !item(2) && /Say what people/.test(last(2)) && /https:\/\//.test(last(2)));
await go(); ok('and not again', on(2).length === 1);
issues.find((i) => i.number === 2).body = filled(GOOD); await go(); ok('once fixed, it goes up', !!item(2));
open(3, 'ann', {}, 1); await go(); ok('both boxes have to be ticked', !item(3) && /Tick both/.test(last(3)));
open(4, 'ann', { what: 'Break addr1w98rsswlscsqs4dxttz3wt8yvvy8x4dqtkmhckr2rh2msqgmv03dp please, it is fun' }); await go();
ok("a Preprod challenge can't point at mainnet", !item(4) && /mainnet address/.test(last(4)));
issues.find((i) => i.number === 2).body = filled({ ...GOOD, win: 'Whoever I like best, on the day.' }); await go(); ok('an edit reaches the site', entries(2).about.win.startsWith('Whoever'));
await go(Date.parse('2027-02-02')); ok('its last day passing is not a mistake', item(2).status === 'open' && on(2).length === 2);
issues.find((i) => i.number === 2).state = 'closed'; await go(); ok('closing it takes it off', item(2).status === 'closed' && !/issues\/2\)/.test(issues[0].body));
issues.find((i) => i.number === 2).labels = []; await go(); ok('so does removing the label', !item(2));

// Prizes the chain decides
open(5, 'ann', { kind: 'Break it', prize: `${H('b')}#0` }); await go(); ok("a prize that isn't there is refused", /can't find that locked/.test(last(5)));
lock('b', 'Preprod', 'addr_test1qabc'); issues.find((i) => i.number === 5).body += ' '; await go(); ok('so is one in a wallet', /ordinary wallet/.test(last(5)));
chain.utxos[`${H('b')}#0`].address = 'addr_test1wabc'; await go(); ok('one in a contract goes up', item(5).prize.lovelace === 25e6 && /25 test ADA/.test(last(5)));
add(5, 'ann', '/win bob'); await go(); ok("its poster can't pick a winner while it's there", /still there/.test(last(5)));
chain.down = true; take('b', 'c', 'Preprod', 'github:MoFayaz'); await go(); ok('the chain being down loses nothing', item(5).status === 'open'); chain.down = false; await go();
ok('taking it wins', item(5).winner === 'MoFayaz' && item(5).proof.endsWith(H('c')) && /got it/.test(last(5)));
add(5, 'ann', '/win bob'); await go(); ok("and can't be overruled", item(5).winner === 'MoFayaz' && /already decided/.test(last(5)));
lock('d', 'Preprod', 'addr_test1zabc'); open(6, 'ann', { prize: `${H('d')}#0` }); await go(); take('d', 'e', 'Preprod'); await go();
ok('taken with no name asks who', item(6).status === 'taken' && /doesn't say who/.test(last(6)));
add(6, 'ann', '/win cy'); await go(); ok('then the poster says who', item(6).winner === 'cy');

// Real money
const m = (n) => issues.find((i) => i.number === n);
open(7, 'zed', { net: 'Mainnet', offer: '50 ADA' }); await go(); ok('mainnet waits for a person', !item(7) && /takes a look/.test(last(7)));
add(7, 'zed', '/ok'); await go(); ok('the poster cannot approve it', !item(7));
add(7, 'Ennyw', '/ok'); await go(); ok('the maintainer can', item(7)?.net === 'Mainnet' && /real money/.test(last(7)) && /not a business/.test(last(7)), last(7));
m(7).body = filled({ ...GOOD, net: 'Mainnet', offer: '50 ADA', win: 'Send me 100 ADA first, then you win.' }); await go();
ok("changing the words afterwards doesn't reach the site", !/Send me/.test(entries(7).about.win) && /your change shows/.test(last(7)));
m(7).body = filled(GOOD); await go(); ok("it can't move to another network", item(7).net === 'Mainnet' && /another network/.test(last(7)));
open(8, 'Ennyw', { net: 'Mainnet', kind: 'Break it' }); await go(); ok('breaking something on mainnet needs a prize of your own', !item(8) && /lock your own ADA/.test(last(8)));
lock('f', 'Mainnet', 'addr1wabc'); m(8).body = filled({ ...GOOD, net: 'Mainnet', kind: 'Break it', prize: `${H('f')}#0` }); await go(); ok("and proof that it's yours", !item(8) && /github:Ennyw/.test(last(8)));
chain.txs.find((t) => t.tx_hash === H('f')).metadata = { 674: { msg: ['github:Ennyw'] } }; await go(); ok('then it goes up', item(8)?.prize.lovelace === 25e6 && /25 ADA/.test(last(8)) && !/test ADA/.test(last(8)), last(8));
for (const n of [11, 12, 13, 14]) open(n, 'spam'); await go(); ok('three at once each', !!item(13) && !item(14) && /3 open already/.test(last(14)));
let threw = false; const b = issues[0].body; issues[0].body = b.replace('{"v":1', '{"v":1`` '); try { await go(); } catch { threw = true; } ok('a damaged list stops the bot', threw); issues[0].body = b;
console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
