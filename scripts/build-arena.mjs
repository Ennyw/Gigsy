// Builds the arena (arena/) into build/arena.html and build/static/arena. It's a page of its own, so none
// of the 3D or the judge slows down the rest of the site. Runs after the app's build.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url)), out = process.env.ARENA_OUT ?? at('build'), require = createRequire(import.meta.url);
const read = (p) => readFileSync(at(p), 'utf8'), page = read('src/pages/Round2Page.tsx'), { validators } = JSON.parse(read('bounty/round-2/plutus.json'));
const { REPO_URL, ROUND2, ROUND3 } = await import('../src/config/challenge.ts');
const three = ROUND3.on, live = three ? ROUND3 : ROUND2, prompt = /const PROMPT = `([\s\S]*?)`;/.exec(three ? read('src/pages/Round3Page.tsx') : page)?.[1];
if (!prompt) throw new Error("The prompt has moved out of its page");

const shims = { name: 'shims', setup(b) {
  b.onResolve({ filter: /^node:(crypto|fs)$/ }, (a) => ({ path: at(`arena/shims/${a.path.slice(5)}.js`) }));
  b.onResolve({ filter: /^buffer$/ }, () => ({ path: require.resolve('buffer/') }));
} };
const env = Object.fromEntries(['REACT_APP_SUPABASE_URL', 'REACT_APP_SUPABASE_ANON_KEY', 'REACT_APP_ROUND2_THREAD', 'REACT_APP_ROUND3_THREAD'].map((k) => [`process.env.${k}`, process.env[k] === undefined ? 'undefined' : JSON.stringify(process.env[k])]));
const common = { outdir: `${out}/static/arena`, entryNames: '[name]-[hash]', bundle: true, minify: true, target: 'es2022', metafile: true, legalComments: 'none', logLevel: 'warning', plugins: [shims], inject: [at('arena/shims/globals.js')],
  define: { ...env, 'import.meta.url': '"https://gigsy-demo.vercel.app/"', OURS_HEX: JSON.stringify(validators.find((v) => v.title === 'escrow.escrow.else').compiledCode) } };
const outputs = Object.assign({}, ...(await Promise.all([build({ ...common, format: 'esm', entryPoints: { arena: at('arena/app.js') } }), build({ ...common, format: 'iife', entryPoints: { attacker: at('arena/attacker.js') } })])).map((r) => r.metafile.outputs));
const file = (name) => `/static/arena/${Object.keys(outputs).map((f) => f.split('/').pop()).find((f) => f.startsWith(`${name}-`) && f.endsWith('.js'))}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/arena.html`, read('arena/page.html').replaceAll('@@PROMPT@@', () => esc(prompt.replaceAll('${REPO_URL}', REPO_URL).replaceAll('${ROUND2.thread}', ROUND2.thread).replaceAll('${ROUND3.thread}', ROUND3.thread))).replaceAll(...(three ? ['card-round-2.png', 'card-round-3.png'] : ['@@none@@', ''])).replaceAll(...(three ? ['Get robbed? Rob it back. A gold crown under a spotlight.', 'Write it in anything. Racers sprinting towards a giant ADA coin.'] : ['@@none@@', ''])).replaceAll('@@THREAD@@', `${REPO_URL}/issues/${live.thread}`).replaceAll('@@REPO@@', REPO_URL).replaceAll('@@GUIDE@@', three ? 'ANY-LANGUAGE.md' : 'CHEAPER.md').replaceAll('@@ATTACKER@@', file('attacker')).replaceAll('@@APP@@', file('arena')));
console.log(`Arena: ${Object.entries(outputs).map(([f, o]) => `${f.split('/').pop()} ${Math.round(o.bytes / 1024)} KB`).join(', ')}`);
