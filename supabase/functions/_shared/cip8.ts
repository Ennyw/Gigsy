// Verification of CIP-30 signData results (CIP-8 / COSE_Sign1 with Ed25519).
//
// Pure TypeScript with no runtime-specific imports, so the same file runs in
// the Deno edge runtime and in the Node test (scripts/test-cip8.mjs). The
// caller supplies blake2b-224 (it isn't in WebCrypto).
//
// What it checks:
//   1. COSE_Key is an Ed25519 OKP key; COSE_Sign1 uses alg EdDSA (-8).
//   2. The payload is not hashed and equals the exact message we issued.
//   3. The Ed25519 signature over Sig_structure verifies with that key.
//   4. The protected header's address is the address the client claimed, and
//      the credential that identifies the account is blake2b-224 of that key.
//   5. The address is on the expected network (testnet by default).

export type Blake2b224 = (data: Uint8Array) => Uint8Array;

export interface VerifyInput {
  signatureHex: string; // COSE_Sign1, hex
  keyHex: string; // COSE_Key, hex
  addressHex: string; // address the client says it signed with (CIP-30 hex bytes)
  expectedPayload: Uint8Array; // exact bytes of the message we issued
  blake2b224: Blake2b224;
  /** 0 = testnet (Preprod, the default), 1 = mainnet. */
  networkId?: 0 | 1;
}

export type VerifyResult =
  | { ok: true; addressHex: string; networkId: number }
  | { ok: false; reason: string };

// ---------------------------------------------------------------------------
// Minimal CBOR (RFC 8949) decoder: enough for COSE_Sign1 and COSE_Key.
// Maps decode to Map so integer and text keys stay distinct.
// ---------------------------------------------------------------------------
type Cbor = number | bigint | string | boolean | null | undefined | Uint8Array | Cbor[] | Map<Cbor, Cbor>;

class Reader {
  pos = 0;
  private buf: Uint8Array;
  constructor(buf: Uint8Array) {
    this.buf = buf;
  }
  byte(): number {
    if (this.pos >= this.buf.length) throw new Error('CBOR: unexpected end');
    return this.buf[this.pos++];
  }
  bytes(n: number): Uint8Array {
    if (this.pos + n > this.buf.length) throw new Error('CBOR: unexpected end');
    const out = this.buf.slice(this.pos, this.pos + n);
    this.pos += n;
    return out;
  }
  done(): boolean {
    return this.pos === this.buf.length;
  }
}

function readLength(r: Reader, info: number): number {
  if (info < 24) return info;
  if (info === 24) return r.byte();
  if (info === 25) return (r.byte() << 8) | r.byte();
  if (info === 26) return ((r.byte() << 24) >>> 0) + (r.byte() << 16) + (r.byte() << 8) + r.byte();
  if (info === 27) {
    let n = 0n;
    for (let i = 0; i < 8; i++) n = (n << 8n) | BigInt(r.byte());
    if (n > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('CBOR: length too large');
    return Number(n);
  }
  throw new Error('CBOR: indefinite lengths are not supported');
}

function decodeItem(r: Reader, depth = 0): Cbor {
  if (depth > 16) throw new Error('CBOR: nested too deep');
  const first = r.byte();
  const major = first >> 5;
  const info = first & 0x1f;
  switch (major) {
    case 0:
      return readLength(r, info);
    case 1:
      return -1 - readLength(r, info);
    case 2:
      return r.bytes(readLength(r, info));
    case 3:
      return new TextDecoder('utf-8', { fatal: true }).decode(r.bytes(readLength(r, info)));
    case 4: {
      const n = readLength(r, info);
      const arr: Cbor[] = [];
      for (let i = 0; i < n; i++) arr.push(decodeItem(r, depth + 1));
      return arr;
    }
    case 5: {
      const n = readLength(r, info);
      const map = new Map<Cbor, Cbor>();
      for (let i = 0; i < n; i++) {
        const k = decodeItem(r, depth + 1);
        map.set(k, decodeItem(r, depth + 1));
      }
      return map;
    }
    case 6:
      readLength(r, info); // ignore tag number
      return decodeItem(r, depth + 1);
    case 7:
      if (info === 20) return false;
      if (info === 21) return true;
      if (info === 22) return null;
      if (info === 23) return undefined;
      throw new Error('CBOR: floats are not expected here');
  }
  throw new Error('CBOR: bad major type');
}

export function decodeCbor(buf: Uint8Array): Cbor {
  const r = new Reader(buf);
  const item = decodeItem(r);
  if (!r.done()) throw new Error('CBOR: trailing bytes');
  return item;
}

// CBOR encoding for Sig_structure = ["Signature1", protected, external_aad, payload]
function head(major: number, len: number): number[] {
  const m = major << 5;
  if (len < 24) return [m | len];
  if (len < 0x100) return [m | 24, len];
  if (len < 0x10000) return [m | 25, len >> 8, len & 0xff];
  return [m | 26, (len >>> 24) & 0xff, (len >> 16) & 0xff, (len >> 8) & 0xff, len & 0xff];
}

function concat(...parts: (Uint8Array | number[])[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

export function sigStructure(protectedBytes: Uint8Array, payload: Uint8Array): Uint8Array {
  const context = new TextEncoder().encode('Signature1');
  return concat(
    [0x84],
    head(3, context.length),
    context,
    head(2, protectedBytes.length),
    protectedBytes,
    head(2, 0),
    head(2, payload.length),
    payload,
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
export function hexToBytes(hex: string): Uint8Array {
  if (typeof hex !== 'string' || hex.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(hex)) {
    throw new Error('Invalid hex');
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function equal(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/**
 * The key-hash credential a signer must own for this address to identify them.
 *
 * It must be the same part of the address walletIdentity() builds the login
 * from. A base address is two independent halves, and anyone can join their
 * own payment key to somebody else's stake key. The login is the stake half,
 * so only the stake key proves it; a payment-key signature proves nothing.
 * Returns [] for script credentials or address types we don't accept.
 */
function keyCredentials(addr: Uint8Array): Uint8Array[] {
  const type = addr[0] >> 4;
  switch (type) {
    case 0: // base: key payment, key stake
    case 1: // base: script payment, key stake
      return addr.length === 57 ? [addr.slice(29, 57)] : [];
    case 2: // base: key payment, script stake
      return addr.length === 57 ? [addr.slice(1, 29)] : [];
    case 6: // enterprise: key payment
      return addr.length === 29 ? [addr.slice(1, 29)] : [];
    case 14: // reward: key stake
      return addr.length === 29 ? [addr.slice(1, 29)] : [];
    default:
      return [];
  }
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------
export async function verifyCip8(input: VerifyInput): Promise<VerifyResult> {
  try {
    const claimedAddress = hexToBytes(input.addressHex);

    // COSE_Key
    const key = decodeCbor(hexToBytes(input.keyHex));
    if (!(key instanceof Map)) return { ok: false, reason: 'COSE_Key is not a map' };
    if (key.get(1) !== 1) return { ok: false, reason: 'COSE_Key kty must be OKP' };
    if (key.has(3) && key.get(3) !== -8) return { ok: false, reason: 'COSE_Key alg must be EdDSA' };
    if (key.get(-1) !== 6) return { ok: false, reason: 'COSE_Key curve must be Ed25519' };
    const publicKey = key.get(-2);
    if (!(publicKey instanceof Uint8Array) || publicKey.length !== 32) {
      return { ok: false, reason: 'COSE_Key has no Ed25519 public key' };
    }

    // COSE_Sign1
    const sign1 = decodeCbor(hexToBytes(input.signatureHex));
    if (!Array.isArray(sign1) || sign1.length !== 4) return { ok: false, reason: 'Not a COSE_Sign1' };
    const [protectedBytes, unprotected, payload, signature] = sign1;
    if (!(protectedBytes instanceof Uint8Array)) return { ok: false, reason: 'Bad protected header' };
    if (!(unprotected instanceof Map)) return { ok: false, reason: 'Bad unprotected header' };
    if (!(payload instanceof Uint8Array)) return { ok: false, reason: 'Detached payloads are not accepted' };
    if (!(signature instanceof Uint8Array) || signature.length !== 64) {
      return { ok: false, reason: 'Bad signature length' };
    }
    if (unprotected.get('hashed') === true) return { ok: false, reason: 'Hashed payloads are not accepted' };

    const prot = decodeCbor(protectedBytes);
    if (!(prot instanceof Map)) return { ok: false, reason: 'Protected header is not a map' };
    if (prot.get(1) !== -8) return { ok: false, reason: 'Signature alg must be EdDSA' };
    const headerAddress = prot.get('address');
    if (!(headerAddress instanceof Uint8Array)) return { ok: false, reason: 'No address in protected header' };
    if (!equal(headerAddress, claimedAddress)) return { ok: false, reason: 'Signed address does not match' };

    if (!equal(payload, input.expectedPayload)) return { ok: false, reason: 'Signed message does not match' };

    // Address ownership and network
    const networkId = claimedAddress[0] & 0x0f;
    const expected = input.networkId ?? 0;
    if (networkId !== expected) {
      return { ok: false, reason: expected === 0 ? 'Only testnet (Preprod) addresses are accepted' : 'Only mainnet addresses are accepted' };
    }
    const keyHash = input.blake2b224(publicKey);
    if (!keyCredentials(claimedAddress).some((cred) => equal(cred, keyHash))) {
      return { ok: false, reason: 'Key does not own this account' };
    }

    // Signature
    const cryptoKey = await crypto.subtle.importKey('raw', publicKey, { name: 'Ed25519' }, false, ['verify']);
    const valid = await crypto.subtle.verify('Ed25519', cryptoKey, signature, sigStructure(protectedBytes, payload));
    if (!valid) return { ok: false, reason: 'Invalid signature' };

    return { ok: true, addressHex: bytesToHex(claimedAddress), networkId };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : 'Verification failed' };
  }
}
