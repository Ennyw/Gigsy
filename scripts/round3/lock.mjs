// The time lock. Each contract is sealed to a moment in the future with drand, a public clock run by a
// group of organisations: every three seconds it publishes a number that nobody can know in advance, and
// that number is the key. So the contracts can sit here in the open, and not even we can open them early.
// (We did write them, though, which is why Gigsy doesn't play.)
export const CHAIN = '52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971';
const START = 1692803367, EVERY = 3, HOSTS = ['https://api.drand.sh', 'https://drand.cloudflare.com', 'https://api2.drand.sh', 'https://api3.drand.sh'];
const INFO = { public_key: '83cf0f2896adee7eb8b5f01fcad3912212c437e0073e911fb90022d3e760183c8c4b450b6a0a6c3ac6a5776a2d1064510d1fec758c921cc22b0e17e63aaf4bcb5ed66304de9cf809bd274ca73bab4af5a6e9c76a4bc09e76eae8991ef5ece45a', period: EVERY, genesis_time: START, hash: CHAIN, groupHash: 'f477d5c89f21a17c863a7f937c6a6d15859414d2be09cd448d4279af331c5d3e', schemeID: 'bls-unchained-g1-rfc9380', metadata: { beaconID: 'quicknet' } };

/** The first number published at or after a time, and when one is published. */
export const roundAt = (ms) => Math.max(1, Math.ceil((ms / 1000 - START) / EVERY) + 1), timeOf = (round) => (START + (round - 1) * EVERY) * 1000;
const client = (get) => ({ options: { disableBeaconVerification: false, noCache: true }, chain: () => ({ baseUrl: HOSTS[0], info: async () => INFO }), get, latest: get });
const ask = async (round) => { let why; for (const h of HOSTS) { try { const r = await fetch(`${h}/${CHAIN}/public/${round}`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`${h} said ${r.status}`); return await r.json(); } catch (e) { why = e; } } throw why; };
export const lock = async (round, text) => { const { timelockEncrypt, Buffer: B } = await import('tlock-js'); return timelockEncrypt(round, (B ?? Buffer).from(text), client(async () => { throw new Error('Not needed'); })); };
export const unlock = async (round, box) => { const { timelockDecrypt } = await import('tlock-js'); return (await timelockDecrypt(box, client(() => ask(round)))).toString(); };
