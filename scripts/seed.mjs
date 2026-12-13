// Fills the Supabase project in .env.local with made-up teams and posts, so
// every page has something to show. Everything goes through the app's own
// path: each team signs in with a fresh Preprod wallet key via wallet-auth,
// then writes as itself under the normal row-level security.
//
// The keys are kept in scripts/.seed-wallets.json (gitignored), so running
// this again reuses the same teams and replaces their posts.
//
//   node scripts/seed.mjs          seed (replaces earlier seed posts)
//   node scripts/seed.mjs --clean  delete every seed post and reset profiles
//
// No bounty is marked "in escrow": that flag must only follow a real lock
// transaction on Preprod. The auth users themselves stay; delete them in the
// dashboard if you ever want them gone (ids are in the wallets file).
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
const WALLETS = 'scripts/.seed-wallets.json';
const TABLES = ['bounties', 'projects', 'grants', 'hackathons'];

const day = 86400000;
const date = (d) => new Date(Date.now() + d * day).toISOString().slice(0, 10);
const stamp = (d) => new Date(Date.now() + d * day).toISOString();

// --- The made-up teams -----------------------------------------------------
const TEAMS = [
  {
    key: 'lumen', username: 'lumenlabs', full_name: 'Lumen Labs', website: 'https://example.com/lumen',
    bio: 'A small team building a lending market on Cardano. We post bounties for audits, tests and tooling.',
    skills: ['Aiken', 'Plutus V3', 'DeFi'],
  },
  {
    key: 'tidepool', username: 'tidepoolwallet', full_name: 'Tidepool Wallet', website: 'https://example.com/tidepool',
    bio: 'A light Cardano wallet for phones. Design and accessibility matter a lot to us.',
    skills: ['React Native', 'CIP-30', 'UX'],
  },
  {
    key: 'kestrel', username: 'kestrelpool', full_name: 'Kestrel Stake Pool', website: 'https://example.com/kestrel',
    bio: 'Single-operator stake pool. Occasional small bounties for design and docs.',
    skills: ['Stake pools', 'Docs'],
  },
  {
    key: 'basalt', username: 'basaltinfra', full_name: 'Basalt Infra', website: 'https://example.com/basalt',
    bio: 'Indexers and APIs for Cardano builders. We fund grants for open-source tooling.',
    skills: ['Haskell', 'Rust', 'Indexing'],
  },
  {
    key: 'harbor', username: 'harbordao', full_name: 'Harbor DAO', website: 'https://example.com/harbor',
    bio: 'A community treasury that runs hackathons and funds public-good work.',
    skills: ['Governance', 'Community'],
  },
  {
    key: 'mira', username: 'mira_builds', full_name: 'Mira Okafor', website: 'https://example.com/mira',
    bio: 'Freelance Aiken developer. I like property tests and small, readable validators.',
    skills: ['Aiken', 'TypeScript', 'Lucid', 'Property testing'],
  },
];

const email = (t) => `${t.username}@example.com`;

const BOUNTIES = [
  ['lumen', 'Property tests for our Plutus V3 escrow validator', 'Development', 'Testing', 250, 21,
    'We have an Aiken escrow validator with award and refund paths. Write property-based tests that try to break it: wrong signer, short payment, double satisfaction, refunds before the deadline.\n\nYou get the repo, the blueprint and a call with the author.',
    'You have written Aiken or Plutus tests before.', ['Aiken', 'Plutus V3', 'Property testing']],
  ['lumen', 'Fix a fee estimation bug in our Lucid transaction builder', 'Development', 'Bug fix', 150, 10,
    'Large withdrawals sometimes fail with "fee too small". We think it is the collateral return. Reproduce it on Preprod, fix it and add a regression test.',
    'Comfortable with Lucid Evolution and CBOR.', ['Lucid', 'TypeScript']],
  ['tidepool', 'Design a first-run onboarding flow for a mobile wallet', 'Design', 'Design', 400, 28,
    'New users drop off at the seed phrase step. Design an onboarding flow that explains it calmly and checks the backup without feeling like a test.\n\nDeliver Figma screens for iOS and Android.',
    'A portfolio with mobile onboarding work.', ['Figma', 'UX writing', 'Mobile']],
  ['tidepool', 'Accessibility review of our send screen', 'Design', 'Review', 120, 14,
    'Review the send flow with a screen reader and at 200% text size. Write up what breaks, ranked by impact, with suggested fixes.',
    null, ['Accessibility', 'iOS', 'Android']],
  ['kestrel', 'Logo and banner for a stake pool', 'Design', 'Design', 80, 18,
    'A simple mark that works at 32px in wallet delegation lists, plus a banner for X and the pool website.',
    null, ['Branding', 'Illustration']],
  ['kestrel', 'Write a plain-English guide to delegating', 'Content', 'Writing', 90, 20,
    'One page for people who have never staked. What delegation is, what it is not (your ADA never leaves your wallet), and how to pick a pool.',
    null, ['Writing', 'Education']],
  ['basalt', 'Indexer for CIP-68 reference datums', 'Development', 'Feature', 600, 35,
    'Add CIP-68 support to our open-source indexer: follow reference NFTs, decode the datum and expose it over the REST API.',
    'Haskell or Rust, and some experience with chain indexers.', ['Haskell', 'CIP-68', 'PostgreSQL']],
  ['basalt', 'Benchmark Koios against our API', 'Research', 'Research', 200, 25,
    'Measure latency and error rates for twenty common queries on Preprod, from three regions, over a week. Publish the scripts.',
    null, ['Benchmarking', 'Python']],
  ['harbor', 'Discord bot that announces DRep votes', 'Development', 'Feature', 200, 30,
    'Post a short message in our Discord when any DRep on our list votes, with a link to the governance action.',
    null, ['Discord', 'Node.js', 'Governance']],
  ['harbor', 'Translate our treasury guide into Spanish', 'Content', 'Translation', 90, 16,
    'About 2,500 words. Keep the tone friendly and the Cardano terms consistent with the official Spanish docs.',
    null, ['Spanish', 'Translation']],
  ['lumen', 'Explainer video: how our liquidations work', 'Marketing', 'Content', 300, 40,
    'A two-to-three minute animated explainer for borrowers. We provide the script draft and the numbers.',
    null, ['Animation', 'Video']],
  ['basalt', 'Landing page for an open-source SDK', 'Design', 'Design', 350, 24,
    'One page that gets a developer from "what is this" to their first query in under five minutes.',
    null, ['Web design', 'Copywriting']],
];

const PROJECTS = [
  ['lumen', 'Part-time Aiken engineer', 'Development', 'Part-time', '2,500 ADA a month', 45, 'Remote',
    'Join the team that maintains our lending validators. Roughly 20 hours a week, mostly reviews, tests and small features.', ['Aiken', 'Plutus V3', 'Testing']],
  ['tidepool', 'Product designer for a mobile wallet', 'Design', 'Contract', '9,000 ADA, three months', 30, 'Remote, European hours',
    'Own the design of our send, receive and staking flows for the next release.', ['Figma', 'Mobile', 'Design systems']],
  ['basalt', 'Technical writer for API docs', 'Content', 'Contract', '4,000 ADA', 21, 'Remote',
    'Rewrite our API reference and write three tutorials. We care about examples that run as written.', ['Docs', 'APIs']],
  ['harbor', 'Community lead for a DAO', 'Marketing', 'Part-time', '1,800 ADA a month', 60, 'Remote',
    'Run our Discord, plan two calls a month and help members write good proposals.', ['Community', 'Governance']],
];

const GRANTS = [
  ['basalt', 'Open-source tooling fund', 'Development', '5,000 to 25,000 ADA', 50, 'Rolling',
    'For libraries, CLIs and indexers that any Cardano team can use. Code must be open source under a permissive licence.', ['Tooling', 'Open source']],
  ['harbor', 'Public goods round', 'Community', 'Up to 10,000 ADA', 30, 'Round-based',
    'Education, translations, accessibility and anything else that helps people use Cardano safely.', ['Education', 'Accessibility']],
  ['harbor', 'Research micro-grants', 'Research', '1,000 to 3,000 ADA', 75, 'Rolling',
    'Short research projects with a public write-up: fees, governance participation, staking behaviour.', ['Research']],
  ['basalt', 'Developer education grants', 'Education', '2,000 to 8,000 ADA', 40, 'Round-based',
    'Courses, workshops and tutorials that take developers from zero to a working dApp on Preprod.', ['Education', 'Workshops']],
];

const HACKATHONS = [
  ['harbor', 'Preprod Build Weekend', 'Virtual', 'Online', '15,000 ADA', -1, 2, 'active',
    'Forty-eight hours to ship something real on Preprod. Mentors on Discord the whole time.', ['DeFi', 'Tooling', 'Governance']],
  ['basalt', 'Indexer Jam', 'Hybrid', 'Lisbon and online', '20,000 ADA', 21, 23, 'upcoming',
    'Build indexers, APIs and dashboards on top of open Cardano data.', ['Data', 'APIs', 'Dashboards']],
  ['harbor', 'Governance Hack', 'In-person', 'Nairobi', '25,000 ADA', 45, 47, 'upcoming',
    'Tools that help people understand and take part in on-chain governance.', ['Governance', 'UX', 'Education']],
  ['tidepool', 'Wallet UX Sprint', 'Virtual', 'Online', '8,000 ADA', 60, 61, 'upcoming',
    'One day, one goal: make wallets easier to use for people who are new to crypto.', ['UX', 'Accessibility']],
];

// --- Wallet sign-in, same as the app ----------------------------------------
async function signIn(skBech32) {
  const sk = CML.PrivateKey.from_bech32(skBech32);
  const addr = CML.EnterpriseAddress.new(0, CML.Credential.new_pub_key(sk.to_public().hash())).to_address().to_hex();
  const post = (body) => fetch(`${URL_}/functions/v1/wallet-auth`, { method: 'POST', headers: HEADERS, body: JSON.stringify(body) }).then((r) => r.json());
  const ch = await post({ action: 'challenge' });
  const signed = signData(addr, Buffer.from(ch.message, 'utf8').toString('hex'), skBech32);
  const v = await post({ action: 'verify', nonce: ch.nonce, addressHex: addr, ...signed, walletName: 'gigsy-seed' });
  if (!v.token_hash) throw new Error(`wallet-auth failed: ${JSON.stringify(v)}`);
  const sb = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.auth.verifyOtp({ type: 'magiclink', token_hash: v.token_hash });
  if (error) throw error;
  return { sb, id: data.user.id };
}

const must = (label) => ({ error }) => { if (error) throw new Error(`${label}: ${error.message}`); };

const wallets = fs.existsSync(WALLETS) ? JSON.parse(fs.readFileSync(WALLETS, 'utf8')) : {};
const clean = process.argv.includes('--clean');

const sessions = {};
for (const t of TEAMS) {
  if (!wallets[t.key]) wallets[t.key] = { sk: CML.PrivateKey.generate_ed25519().to_bech32() };
  sessions[t.key] = await signIn(wallets[t.key].sk);
  wallets[t.key].user_id = sessions[t.key].id;
}
fs.writeFileSync(WALLETS, JSON.stringify(wallets, null, 2));

// Start from a clean slate for these teams either way.
for (const t of TEAMS) {
  const { sb, id } = sessions[t.key];
  for (const table of TABLES) await sb.from(table).delete().eq('user_id', id).then(must(`clear ${table}`));
}

if (clean) {
  for (const t of TEAMS) {
    const { sb, id } = sessions[t.key];
    await sb.from('profiles').update({ full_name: null, bio: null, skills: [], website: null }).eq('user_id', id).then(must('reset profile'));
  }
  console.log(`Removed seed posts for ${TEAMS.length} teams.`);
  process.exit(0);
}

for (const t of TEAMS) {
  const { sb, id } = sessions[t.key];
  await sb.from('profiles')
    .update({ username: t.username, full_name: t.full_name, bio: t.bio, skills: t.skills, website: t.website })
    .eq('user_id', id).then(must(`profile ${t.username}`));
}

const team = (k) => TEAMS.find((t) => t.key === k);
const counts = {};
const insert = async (table, k, row) => {
  const t = team(k);
  await sessions[k].sb.from(table).insert({ user_id: sessions[k].id, contact_email: email(t), website: t.website, ...row }).then(must(`${table} ${row.title}`));
  counts[table] = (counts[table] ?? 0) + 1;
};

for (const [k, title, category, type, ada, due, description, requirements, skills] of BOUNTIES) {
  await insert('bounties', k, {
    title, company: team(k).full_name, category, type, description, requirements, skills,
    payment: `${ada} ADA`, payment_amount: ada, deadline: date(due), status: 'open', location: 'Remote',
  });
}
// One closed bounty, so the profile shows a finished one.
await insert('bounties', 'kestrel', {
  title: 'Pool metadata JSON and hosting', company: 'Kestrel Stake Pool', category: 'Development', type: 'Setup',
  description: 'Done: metadata is live.', payment: '40 ADA', payment_amount: 40, deadline: date(-5), status: 'closed', location: 'Remote',
});
for (const [k, title, category, type, payment, due, location, description, skills] of PROJECTS) {
  await insert('projects', k, { title, company: team(k).full_name, category, type, payment, deadline: date(due), location, description, skills, status: 'active' });
}
for (const [k, title, category, funding_amount, due, application_type, description, tags] of GRANTS) {
  await insert('grants', k, { title, organization: team(k).full_name, category, funding_amount, deadline: date(due), application_type, description, tags, status: 'open' });
}
for (const [k, title, format, location, prize, start, end, status, description, tracks] of HACKATHONS) {
  await insert('hackathons', k, {
    title, organizer: team(k).full_name, format, location, prize, status, description, tracks,
    start_date: stamp(start), end_date: stamp(end), registration_deadline: stamp(Math.max(start - 3, 0)),
    participants: status === 'active' ? 140 : undefined,
  });
}

console.log(`Seeded ${TEAMS.length} teams:`, counts);
