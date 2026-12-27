// Bech32 encoding (BIP-173) for Cardano addresses, plus helpers to derive a
// wallet's login identity. Pure TypeScript; shared by Deno and the Node test.

const CHARSET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
const GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];

function polymod(values: number[]): number {
  let chk = 1;
  for (const v of values) {
    const top = chk >> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ v;
    for (let i = 0; i < 5; i++) if ((top >> i) & 1) chk ^= GEN[i];
  }
  return chk;
}

function hrpExpand(hrp: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < hrp.length; i++) out.push(hrp.charCodeAt(i) >> 5);
  out.push(0);
  for (let i = 0; i < hrp.length; i++) out.push(hrp.charCodeAt(i) & 31);
  return out;
}

function toWords(bytes: Uint8Array): number[] {
  let acc = 0;
  let bits = 0;
  const out: number[] = [];
  for (const b of bytes) {
    acc = (acc << 8) | b;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out.push((acc >> bits) & 31);
    }
  }
  if (bits > 0) out.push((acc << (5 - bits)) & 31);
  return out;
}

export function bech32Encode(hrp: string, bytes: Uint8Array): string {
  const words = toWords(bytes);
  const mod = polymod([...hrpExpand(hrp), ...words, 0, 0, 0, 0, 0, 0]) ^ 1;
  const checksum: number[] = [];
  for (let i = 0; i < 6; i++) checksum.push((mod >> (5 * (5 - i))) & 31);
  return hrp + '1' + [...words, ...checksum].map((w) => CHARSET[w]).join('');
}

/** Bech32 form of a Shelley address given as raw bytes. */
export function addressToBech32(addr: Uint8Array): string {
  const type = addr[0] >> 4;
  const testnet = (addr[0] & 0x0f) === 0;
  const isReward = type === 14 || type === 15;
  const hrp = isReward ? (testnet ? 'stake_test' : 'stake') : testnet ? 'addr_test' : 'addr';
  return bech32Encode(hrp, addr);
}

/**
 * Stable login identity for a wallet account.
 * Base addresses with a key stake credential → that stake (reward) address, so
 * every receive address of the account maps to one Gigsy user. Otherwise the
 * address itself.
 */
export function walletIdentity(addr: Uint8Array): string {
  const type = addr[0] >> 4;
  const networkId = addr[0] & 0x0f;
  if ((type === 0 || type === 1) && addr.length === 57) {
    const reward = new Uint8Array(29);
    reward[0] = 0xe0 | networkId; // type 14: reward address, key stake credential
    reward.set(addr.slice(29, 57), 1);
    return addressToBech32(reward);
  }
  return addressToBech32(addr);
}

/**
 * The address to pay a signed-in wallet at. `payAddr` comes from the browser
 * and is not signed, so it is only taken if it belongs to the same stake
 * account that was. Returns null if it doesn't fit.
 */
export function payoutAddress(signed: Uint8Array, payAddr: Uint8Array | null): string | null {
  const isReward = signed[0] >> 4 === 14;
  if (!isReward) return addressToBech32(signed);
  if (!payAddr || payAddr.length !== 57 || payAddr[0] >> 4 > 1) return null;
  return walletIdentity(payAddr) === addressToBech32(signed) ? addressToBech32(payAddr) : null;
}
