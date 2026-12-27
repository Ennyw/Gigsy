// Live end-to-end check against the Supabase project in .env.local.
//
// Creates two throwaway wallet users (fresh Preprod keys, via wallet-auth),
// exercises profiles, storage and the four post types, checks that one user
// cannot touch the other's data, then deletes its own posts and files.
// The two auth users remain: delete them afterwards (their ids are printed),
// e.g. in the SQL editor: delete from auth.users where id in (...);
//
// Run: node scripts/e2e-live.mjs
import fs from 'node:fs';
import { CML } from '@lucid-evolution/lucid';
import { signData } from '@lucid-evolution/sign_data';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]),
);
const URL_ = env.REACT_APP_SUPABASE_URL;
const KEY = env.REACT_APP_SUPABASE_ANON_KEY;
const HEADERS = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Origin: 'http://localhost:3000' };

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};
const anon = createClient(URL_, KEY, { auth: { persistSession: false } });

async function walletUser() {
  const sk = CML.PrivateKey.generate_ed25519();
  const addr = CML.EnterpriseAddress.new(0, CML.Credential.new_pub_key(sk.to_public().hash())).to_address().to_hex();
  const post = (body) => fetch(`${URL_}/functions/v1/wallet-auth`, { method: 'POST', headers: HEADERS, body: JSON.stringify(body) }).then((r) => r.json());
  const ch = await post({ action: 'challenge' });
  const signed = signData(addr, Buffer.from(ch.message, 'utf8').toString('hex'), sk.to_bech32());
  const v = await post({ action: 'verify', nonce: ch.nonce, addressHex: addr, ...signed, walletName: 'e2etest' });
  if (!v.token_hash) throw new Error(`wallet-auth failed: ${JSON.stringify(v)}`);
  const sb = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.auth.verifyOtp({ type: 'magiclink', token_hash: v.token_hash });
  if (error) throw error;
  return { sb, id: data.user.id, token: data.session.access_token };
}

// 1x1 PNG and a tiny PDF
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082', 'hex');
const PDF = Buffer.from('%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');

const today = new Date();
const inDays = (d) => new Date(today.getTime() + d * 86400000).toISOString();
const payloads = (uid) => ({
  bounties: { user_id: uid, title: 'E2E bounty', company: 'E2E Co', description: 'Test bounty', category: 'Development', type: 'Feature', payment_amount: 50, deadline: inDays(30).slice(0, 10), skills: ['aiken', 'react'], status: 'open', contact_email: 'e2e@example.com', featured: false },
  projects: { user_id: uid, title: 'E2E project', company: 'E2E Co', description: 'Test project', category: 'DeFi', type: 'Contract', payment: '1000 ADA', deadline: inDays(60).slice(0, 10), skills: ['plutus'], status: 'active', contact_email: 'e2e@example.com', featured: false },
  grants: { user_id: uid, title: 'E2E grant', organization: 'E2E Fund', description: 'Test grant', category: 'Research', funding_amount: '5000 ADA', deadline: inDays(45).slice(0, 10), application_type: 'Rolling', tags: ['research'], status: 'open', contact_email: 'e2e@example.com', featured: false },
  hackathons: { user_id: uid, title: 'E2E hackathon', organizer: 'E2E Org', description: 'Test hackathon', start_date: inDays(10), end_date: inDays(12), location: 'Online', format: 'Virtual', prize: '10000 ADA', tracks: ['DeFi'], status: 'upcoming', contact_email: 'e2e@example.com', featured: false },
});

const uploaded = [];
let a;
let b;
try {
  a = await walletUser();
  b = await walletUser();
  console.log(`test users: ${a.id} ${b.id}\n`);

  // ---- Profiles
  const { data: prof, error: profErr } = await a.sb.from('profiles')
    .update({ username: `e2e_${a.id.slice(0, 8)}`, bio: 'E2E bio', skills: ['aiken'], website: 'https://example.com', social_links: { github: 'https://github.com/example' } })
    .eq('user_id', a.id).select().single();
  check('profile: owner can update fields', !profErr && prof?.bio === 'E2E bio', profErr?.message);
  const { data: hijack } = await b.sb.from('profiles').update({ bio: 'hijacked' }).eq('user_id', a.id).select();
  check('profile: other user cannot update it', (hijack ?? []).length === 0);
  const { data: pub } = await anon.from('profiles').select('username').eq('user_id', a.id).single();
  check('profile: publicly readable', !!pub?.username);

  // ---- Storage: images
  const avatarPath = `${a.id}/avatar_${Date.now()}.png`;
  const up = await a.sb.storage.from('profile-images').upload(avatarPath, PNG, { contentType: 'image/png' });
  if (!up.error) uploaded.push(['profile-images', avatarPath, a]);
  check('avatar: upload into own folder', !up.error, up.error?.message);
  const avatarUrl = a.sb.storage.from('profile-images').getPublicUrl(avatarPath).data.publicUrl;
  check('avatar: public URL serves it', (await fetch(avatarUrl)).status === 200);
  const foreign = await a.sb.storage.from('profile-images').upload(`${b.id}/evil.png`, PNG, { contentType: 'image/png' });
  if (!foreign.error) uploaded.push(['profile-images', `${b.id}/evil.png`, b]);
  check('avatar: cannot upload into another user\'s folder', !!foreign.error);
  const bannerPath = `${a.id}/banner_${Date.now()}.png`;
  const banner = await a.sb.storage.from('banner-images').upload(bannerPath, PNG, { contentType: 'image/png' });
  if (!banner.error) uploaded.push(['banner-images', bannerPath, a]);
  check('banner: upload into own folder', !banner.error, banner.error?.message);

  // ---- Storage: CV (private)
  const cvPath = `${a.id}/cv_${Date.now()}.pdf`;
  const cv = await a.sb.storage.from('cv-files').upload(cvPath, PDF, { contentType: 'application/pdf' });
  if (!cv.error) uploaded.push(['cv-files', cvPath, a]);
  check('cv: upload into own folder', !cv.error, cv.error?.message);
  const signedUrl = (await a.sb.storage.from('cv-files').createSignedUrl(cvPath, 60)).data?.signedUrl;
  check('cv: owner gets a working signed URL', !!signedUrl && (await fetch(signedUrl)).status === 200);
  const otherSigned = await b.sb.storage.from('cv-files').createSignedUrl(cvPath, 60);
  check('cv: other user cannot get a signed URL', !!otherSigned.error || !otherSigned.data?.signedUrl);
  const publicCv = await fetch(a.sb.storage.from('cv-files').getPublicUrl(cvPath).data.publicUrl);
  check('cv: NOT readable by anyone via public URL', publicCv.status !== 200, `public URL returned ${publicCv.status}`);
  const { error: cvSaveErr } = await a.sb.from('profile_cvs').upsert({ user_id: a.id, cv_file_url: cvPath, cv_file_name: 'cv.pdf' });
  check('cv: details saved', !cvSaveErr, cvSaveErr?.message);
  for (const [who, sb] of [['another user', b.sb], ['a visitor', anon]]) {
    const { data: seen } = await sb.from('profile_cvs').select('user_id').eq('user_id', a.id);
    check(`cv: ${who} cannot read the details`, (seen ?? []).length === 0);
  }

  // ---- parse-cv
  const parse = await fetch(`${URL_}/functions/v1/parse-cv`, {
    method: 'POST',
    headers: { ...HEADERS, Authorization: `Bearer ${a.token}` },
    body: JSON.stringify({ text: 'Jane Doe. Senior Cardano developer at Example Labs 2021-2024, built Aiken validators and Lucid dApps. BSc Computer Science, Example University 2017. Skills: Aiken, Haskell, TypeScript, React.' }),
  });
  const parseBody = await parse.json().catch(() => ({}));
  check('parse-cv: signed-in user gets structured data', parse.status === 200 && !!parseBody.data, `status ${parse.status}${parseBody.error ? `: ${parseBody.error}` : ''}`);

  // ---- Content: create / read / update / RLS / delete
  for (const [table, row] of Object.entries(payloads(a.id))) {
    const { data: created, error } = await a.sb.from(table).insert(row).select().single();
    check(`${table}: owner can create`, !error, error?.message);
    if (!created) continue;
    const { data: listed } = await anon.from(table).select('id').eq('id', created.id);
    check(`${table}: listed publicly`, (listed ?? []).length === 1);
    const { error: updErr } = await a.sb.from(table).update({ description: 'edited' }).eq('id', created.id);
    check(`${table}: owner can edit`, !updErr, updErr?.message);
    const { data: otherUpd } = await b.sb.from(table).update({ title: 'hijacked' }).eq('id', created.id).select();
    check(`${table}: other user cannot edit`, (otherUpd ?? []).length === 0);
    const { data: otherDel } = await b.sb.from(table).delete().eq('id', created.id).select();
    check(`${table}: other user cannot delete`, (otherDel ?? []).length === 0);
    const { error: spoofErr } = await b.sb.from(table).insert({ ...row, user_id: a.id });
    check(`${table}: cannot post as someone else`, !!spoofErr);
    const { data: feat } = await a.sb.from(table).update({ featured: true }).eq('id', created.id).select('featured');
    check(`${table}: owner cannot self-feature`, !(feat?.[0]?.featured === true), feat?.[0]?.featured === true ? 'owner set featured=true directly' : '');
    const { data: del, error: delErr } = await a.sb.from(table).delete().eq('id', created.id).select();
    check(`${table}: owner can delete`, !delErr && (del ?? []).length === 1, delErr?.message);
  }

  // ---- Home page stats (anonymous)
  const { error: statErr } = await anon.from('bounties').select('*', { count: 'exact', head: true }).eq('status', 'open');
  check('stats: anonymous count works', !statErr, statErr?.message);
} catch (error) {
  check('run completed', false, error.message);
} finally {
  for (const [bucket, path, who] of uploaded) await who.sb.storage.from(bucket).remove([path]);
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  if (a || b) console.log(`delete test users: ${[a?.id, b?.id].filter(Boolean).join(' ')}`);
}
