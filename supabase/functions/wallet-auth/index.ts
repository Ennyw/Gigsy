// wallet-auth: sign in (or link a wallet) with a CIP-30 signData signature
// that is verified here, server-side.
//
//   POST {action: "challenge"}
//     → {nonce, message}. The client asks the wallet to signData(message).
//   POST {action: "verify", nonce, addressHex, signature, key, walletName, payAddressHex}
//     → {token_hash}. The client calls supabase.auth.verifyOtp({type: "magiclink", token_hash}).
//   POST {action: "link", ...same fields} with the user's session JWT
//     → {linked: true}. Attaches the wallet to an existing (e.g. Google) account.
//
// A nonce is single-use and expires after 5 minutes. The signature must cover
// the exact message we issued, come from the key that identifies the account
// (the stake key, for any wallet that has one: sign with the stake address), and be
// on an address of the configured network (Preprod unless CARDANO_NETWORK=Mainnet).
//
// Deploy with verify_jwt = false: signed-out callers may only have a
// publishable key, which is not a JWT. "link" checks the session itself.
//
// Secrets: none beyond the defaults (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).
// Optional: ALLOWED_ORIGINS (see _shared/cors.ts), WALLET_EMAIL_DOMAIN.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { blake2b } from 'npm:@noble/hashes@1.8.0/blake2b';
import { corsHeaders, json } from '../_shared/cors.ts';
import { verifyCip8, hexToBytes, bytesToHex } from '../_shared/cip8.ts';
import { payoutAddress, walletIdentity } from '../_shared/bech32.ts';

const NONCE_TTL_MS = 5 * 60 * 1000;
// Preprod unless the CARDANO_NETWORK secret is set to Mainnet.
const MAINNET = Deno.env.get('CARDANO_NETWORK') === 'Mainnet';
const EMAIL_DOMAIN = Deno.env.get('WALLET_EMAIL_DOMAIN') ?? 'wallet.gigsy.invalid';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const admin = createClient(Deno.env.get('SUPABASE_URL')!, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const blake2b224 = (data: Uint8Array) => blake2b(data, { dkLen: 28 });

function randomHex(bytes: number): string {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(bytes)));
}

function buildMessage(origin: string, nonce: string, issued: Date, expires: Date): string {
  return [
    'Gigsy wants you to sign in with your Cardano wallet.',
    '',
    'This request will not trigger a blockchain transaction or cost any fees.',
    '',
    `URI: ${origin}`,
    `Network: ${MAINNET ? 'Mainnet' : 'Preprod'}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issued.toISOString()}`,
    `Expiration Time: ${expires.toISOString()}`,
  ].join('\n');
}

/**
 * The placeholder email of a new wallet account. Keyed with a secret, because
 * identities are public: if this could be worked out, someone could register it
 * first and be waiting inside the account when its owner arrives.
 */
async function syntheticEmail(identity: string): Promise<string> {
  const enc = new TextEncoder();
  const secret = await crypto.subtle.importKey('raw', enc.encode(SERVICE_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = new Uint8Array(await crypto.subtle.sign('HMAC', secret, enc.encode(`gigsy-wallet:${identity}`)));
  return `w_${bytesToHex(digest).slice(0, 32)}@${EMAIL_DOMAIN}`;
}

async function challenge(req: Request): Promise<Response> {
  // Opportunistic cleanup of expired challenges.
  await admin.from('wallet_auth_nonces').delete().lt('expires_at', new Date().toISOString());

  const nonce = randomHex(16);
  const issued = new Date();
  const expires = new Date(issued.getTime() + NONCE_TTL_MS);
  const origin = corsHeaders(req)['Access-Control-Allow-Origin'];
  const message = buildMessage(origin, nonce, issued, expires);

  const { error } = await admin
    .from('wallet_auth_nonces')
    .insert({ nonce, message, expires_at: expires.toISOString() });
  if (error) {
    console.error('nonce insert failed', error);
    return json(req, { error: 'Could not start sign-in' }, 500);
  }
  return json(req, { nonce, message });
}

interface SignedBody {
  nonce?: unknown;
  addressHex?: unknown;
  signature?: unknown;
  key?: unknown;
  walletName?: unknown;
  payAddressHex?: unknown;
}

/** Burns the nonce and checks the signature. Returns the verified address bytes. */
async function verifySigned(body: SignedBody): Promise<{ address: Uint8Array } | { error: string }> {
  const { nonce, addressHex, signature, key } = body;
  if ([nonce, addressHex, signature, key].some((v) => typeof v !== 'string' || v.length > 4096)) {
    return { error: 'Missing or malformed fields' };
  }

  // Mark used first, atomically, so a nonce can never be replayed.
  const { data: row, error } = await admin
    .from('wallet_auth_nonces')
    .update({ used_at: new Date().toISOString() })
    .eq('nonce', nonce as string)
    .is('used_at', null)
    .gt('expires_at', new Date().toISOString())
    .select('message')
    .maybeSingle();
  if (error) {
    console.error('nonce lookup failed', error);
    return { error: 'Could not verify sign-in' };
  }
  if (!row) return { error: 'Sign-in request expired or already used. Try again.' };

  const result = await verifyCip8({
    signatureHex: signature as string,
    keyHex: key as string,
    addressHex: addressHex as string,
    expectedPayload: new TextEncoder().encode(row.message),
    blake2b224,
    networkId: MAINNET ? 1 : 0,
  });
  if (!result.ok) return { error: `Wallet signature rejected: ${result.reason}` };
  return { address: hexToBytes(result.addressHex) };
}

function walletNameOf(body: SignedBody): string | null {
  return typeof body.walletName === 'string' && /^[a-z0-9_-]{1,32}$/i.test(body.walletName) ? body.walletName : null;
}

/** Where to pay this wallet, if we can tell. Never fails a sign-in. */
function payoutOf(address: Uint8Array, body: SignedBody): string | null {
  let pay: Uint8Array | null = null;
  try {
    if (typeof body.payAddressHex === 'string' && body.payAddressHex.length <= 256) pay = hexToBytes(body.payAddressHex);
  } catch {
    // not hex: go without
  }
  return payoutAddress(address, pay);
}

/** Links a verified wallet to a profile. The payout address is a nicety: if another profile already lists it, link without it. */
async function saveWallet(userId: string, identity: string, address: Uint8Array, body: SignedBody) {
  const wallet = { wallet_identity: identity, cardano_wallet: walletNameOf(body) };
  const pay = payoutOf(address, body);
  const save = (row: Record<string, unknown>) => admin.from('profiles').update(row).eq('user_id', userId);
  const { error } = await save(pay ? { ...wallet, cardano_address: pay } : wallet);
  if (error?.code === '23505' && pay && /cardano_address/.test(error.message)) return (await save(wallet)).error;
  return error;
}

async function verify(req: Request, body: SignedBody): Promise<Response> {
  const verified = await verifySigned(body);
  if ('error' in verified) return json(req, { error: verified.error }, 401);

  const identity = walletIdentity(verified.address);

  // Existing wallet user?
  const { data: existing } = await admin
    .from('profiles')
    .select('user_id')
    .eq('wallet_identity', identity)
    .maybeSingle();

  let email: string;
  if (existing) {
    const { data: userData, error } = await admin.auth.admin.getUserById(existing.user_id);
    if (error || !userData.user?.email) return json(req, { error: 'Account lookup failed' }, 500);
    email = userData.user.email;
  } else {
    email = await syntheticEmail(identity);
    const { error: createError } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { auth_method: 'cardano_wallet' },
    });
    // "already registered" means an earlier attempt created the user but not the
    // profile link; carry on and finish it below.
    if (createError && !/already.*registered|exists/i.test(createError.message)) {
      console.error('createUser failed', createError);
      return json(req, { error: 'Could not create account' }, 500);
    }
  }

  const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: 'magiclink', email });
  if (linkError || !link?.properties?.hashed_token || !link.user) {
    console.error('generateLink failed', linkError);
    return json(req, { error: 'Could not start session' }, 500);
  }

  if (!existing) {
    const profileError = await saveWallet(link.user.id, identity, verified.address, body);
    if (profileError) {
      console.error('profile link failed', profileError);
      return json(req, { error: 'Could not link wallet to profile' }, 500);
    }
  }

  return json(req, { token_hash: link.properties.hashed_token });
}

async function linkWallet(req: Request, body: SignedBody): Promise<Response> {
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: userData } = jwt ? await admin.auth.getUser(jwt) : { data: { user: null } };
  const user = userData?.user;
  if (!user) return json(req, { error: 'Sign in first to link a wallet' }, 401);

  const verified = await verifySigned(body);
  if ('error' in verified) return json(req, { error: verified.error }, 401);

  const identity = walletIdentity(verified.address);
  const { data: owner } = await admin
    .from('profiles')
    .select('user_id')
    .eq('wallet_identity', identity)
    .maybeSingle();
  if (owner && owner.user_id !== user.id) {
    return json(req, { error: 'This wallet is already linked to another Gigsy account' }, 409);
  }

  const error = await saveWallet(user.id, identity, verified.address, body);
  if (error) {
    console.error('link update failed', error);
    return json(req, { error: 'Could not link wallet' }, 500);
  }
  return json(req, { linked: true });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, { error: 'Method not allowed' }, 405);

  let body: SignedBody & { action?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(req, { error: 'Body must be JSON' }, 400);
  }

  switch (body.action) {
    case 'challenge':
      return challenge(req);
    case 'verify':
      return verify(req, body);
    case 'link':
      return linkWallet(req, body);
    default:
      return json(req, { error: 'Unknown action' }, 400);
  }
});
