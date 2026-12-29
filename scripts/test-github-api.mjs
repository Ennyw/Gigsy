// The server function that reads the scores. Usage: node scripts/test-github-api.mjs
import handler from '../api/github.mjs';
let failed = 0, asked = [], down = false;
const ok = (name, pass) => { console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}`); if (!pass) failed++; };
globalThis.fetch = async (url) => { asked.push(url); return down ? { ok: false, status: 403 } : { ok: true, json: async () => (url.includes('?') ? [{ body: 'list', user: { login: 'b', id: 1 }, extra: 1 }] : { body: 'one', user: { login: 'a' }, extra: 1 }) }; };
const get = async (path, method = 'GET') => { const out = { headers: {} }; const res = { setHeader: (k, v) => { out.headers[k] = v; }, status: (s) => { out.status = s; return res; }, json: (b) => { out.body = b; } }; await handler({ method, url: `/api/github?path=${encodeURIComponent(path)}` }, res); return out; };
let r = await get('issues/16'); ok('reads a thread, and only what is needed', r.status === 200 && JSON.stringify(r.body) === '{"body":"one","user":{"login":"a"}}' && /s-maxage=60/.test(r.headers['Cache-Control']));
ok("never shows scores more than five minutes old", Number(/s-maxage=(\d+)/.exec(r.headers['Cache-Control'])[1]) + Number(/stale-while-revalidate=(\d+)/.exec(r.headers['Cache-Control'])[1]) <= 300);
r = await get('issues?labels=challenge-list&state=all&creator=github-actions%5Bbot%5D&per_page=10'); ok('reads the list', r.status === 200 && r.body[0].body === 'list');
r = await get('issues/47/comments?per_page=100&page=1'); ok("reads a thread's comments, but only passes on the bot's words", r.status === 200 && r.body[0].body === '' && r.body[0].user.login === 'b');
asked = [];
for (const bad of ['', '../../../user', 'issues/16/../../..', 'issues/16?x=1', 'issues/16/comments', 'issues/16/comments?per_page=100&page=1&x=1', 'https://evil.example', 'actions/secrets', 'issues?labels=x']) ok(`refuses "${bad}"`, (await get(bad)).status === 400);
ok('refuses anything but reading', (await get('issues/16', 'POST')).status === 400 && !asked.length);
down = true; r = await get('issues/16'); ok("a refusal from GitHub isn't kept", r.status === 502 && r.headers['Cache-Control'] === 'no-store');
process.exit(failed ? 1 : 0);
