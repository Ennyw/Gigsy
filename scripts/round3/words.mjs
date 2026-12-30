// Reading what people post for Challenge 3.
import { LEVELS } from './levels.mjs';

export const ENTER = /^\/cheaper\b([^\n]*)/im, CLAN = /^\/clan\b([^\n]*)/im, BUG = /^\/bug\b([^\n]*)/im;
const slug = (t) => t.toLowerCase().replace(/^the /, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Which contract they mean: its name, its id, or its number. */
export const which = (words) => {
  const t = slug(words); return LEVELS.findIndex((l, i) => { const names = [l.id, slug(l.name), `${i + 1}`]; return names.some((n) => t === n || t.startsWith(`${n}-`)); });
};
// Spelt the way each language spells itself. Anything else is kept as it's written.
const KNOWN = ['Aiken', 'Python', 'OpShin', 'TypeScript', 'JavaScript', 'plu-ts', 'Rust', 'Rustus', 'Scala', 'Scalus', 'Haskell', 'Plutarch', 'PlutusTx', 'Helios', 'Blood', 'Nash', 'Plu-Stan', 'Aeri', 'Elci', 'SPARK', 'Pebble', 'UPLC', 'Go', 'C', 'Zig', 'OCaml', 'Lean', 'Agda'];
// The same thing under two names, so nobody can claim it twice.
const ALSO = { opshin: 'Python', 'plu-ts': 'TypeScript', javascript: 'TypeScript', js: 'TypeScript', ts: 'TypeScript', py: 'Python', rustus: 'Rust', scalus: 'Scala', plutustx: 'Haskell', 'plutus-tx': 'Haskell', 'plu-stan': 'OCaml' };
/** The language in "/cheaper 1 in Rust", or null. */
export const language = (words) => {
  const t = /\bin\s+([A-Za-z][A-Za-z0-9+#.-]{0,19}(?:\s[A-Z][A-Za-z0-9]{0,11})?)\s*$/.exec(words.trim())?.[1]; if (!t) return null;
  return ALSO[t.toLowerCase()] ?? KNOWN.find((k) => k.toLowerCase() === t.toLowerCase()) ?? t;
};
/** A clan's name: { clan }, { clan: null } to leave, or { bad }. */
export const clanName = (words) => {
  const t = words.trim().replace(/\s+/g, ' '); if (/^(leave|none)$/i.test(t)) return { clan: null };
  return /^[A-Za-z0-9][A-Za-z0-9 _-]{0,18}[A-Za-z0-9]$/.test(t) ? { clan: t } : { bad: 'A clan\'s name is 2 to 20 letters and numbers, like `/clan Rust`. To leave yours, it\'s `/clan leave`.' };
};
