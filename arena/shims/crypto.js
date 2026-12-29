// Just enough of node:crypto for the judge to run in a browser: createHash('sha256').
const K = [], H = [];
{ let n = 2; const part = (x) => (x - Math.floor(x)) * 4294967296 | 0; while (K.length < 64) { let prime = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { prime = false; break; } if (prime) { if (H.length < 8) H.push(part(n ** .5)); K.push(part(n ** (1 / 3))); } n++; } }
const turn = (x, n) => x >>> n | x << 32 - n;
export const sha256 = (text) => {
  const b = new TextEncoder().encode(text), m = new Uint8Array(((b.length + 8 >> 6) + 1) * 64), v = new DataView(m.buffer), out = [...H], w = new Int32Array(64);
  m.set(b); m[b.length] = 128; v.setUint32(m.length - 4, b.length * 8);
  for (let o = 0; o < m.length; o += 64) {
    let [a, b2, c, d, e, f, g, h] = out;
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = v.getInt32(o + i * 4);
      else { const p = w[i - 15], q = w[i - 2]; w[i] = w[i - 16] + w[i - 7] + (turn(p, 7) ^ turn(p, 18) ^ p >>> 3) + (turn(q, 17) ^ turn(q, 19) ^ q >>> 10) | 0; }
      const t = h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] | 0, u = (turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + (a & b2 ^ a & c ^ b2 & c) | 0;
      h = g; g = f; f = e; e = d + t | 0; d = c; c = b2; b2 = a; a = t + u | 0;
    }
    [a, b2, c, d, e, f, g, h].forEach((x, i) => { out[i] = out[i] + x | 0; });
  }
  return out.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
};
// The same few names come up again and again.
const known = new Map();
export const createHash = () => {
  let text = '';
  return { update(t) { text += t; return this; }, digest() { let r = known.get(text); if (!r) { r = sha256(text); if (known.size > 4000) known.clear(); known.set(text, r); } return r; } };
};
