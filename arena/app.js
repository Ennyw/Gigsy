import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { HALF, hurdleOf, stadium } from './stadium.js';
import { runners } from './runner.js';

import EVENTS from './round-1.json';
import { REPO_URL, ROUND2, ROUND3 } from '../src/config/challenge.ts';
import { came, connect, hello, signIn, trouble, whoAmI } from './me.js';
import { readCommits } from './commits.js';
import { picture } from './names.js';
import { DAILY, LEVEL, POINTS, add as plus, dailies, dailyPoints, held1, holding, hours, levelOf, pointsOf, readMoves as readMoves2, round1 } from './moves.js';
import { readRound as readRound2 } from './thread.js';
import { EMPTY, PACER, clansOf, costsAt, nextDrop, readGame3 } from './game3.js';
import ROUND2_END from './round-2.json';

// Challenge 3 takes over the race once it has a thread.
const three = ROUND3.on, ENDS = Date.parse(three ? ROUND3.ends : ROUND2.ends);
document.body.classList.toggle('three', three);
let game = { ...EMPTY, entries: [], start: 0 };
const readRound = three ? (now) => readGame3(now).then((g) => ({ reigns: g.reigns, field: g.field, game: g })) : readRound2, readMoves = three ? (now) => readGame3(now).then((g) => g.moves) : readMoves2;
// What people did before this one still counts towards their level.
const past = three ? [...round1, ...ROUND2_END.moves] : round1, pastHeld = three ? plus(held1, ROUND2_END.held) : held1;
const nameOf = (n) => (n === PACER ? 'Gigsy' : n);

// Gigsy's race: everything people have really done in the challenge, as a race to the cheapest contract.
// Nothing in it is made up. How far ahead somebody is comes from what their contract costs, levels come from
// what they've posted on GitHub, and a new move happens live in front of whoever is watching.
const $ = (i) => document.getElementById(i);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = Math.min(innerWidth, innerHeight) < 600;
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a), mix = (a, b, t) => a + (b - a) * t, pick = (a) => a[Math.random() * a.length | 0], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), ada = (n) => (n / 1e6).toFixed(4) + ' ₳';
const SUN = '#FFD66B', PINK = '#FF8FB0', SKY = '#8FCBFF', WHITE = '#ffffff';

// ------------------------------------------------------------------ the track
const R = new T.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' });
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const S = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 0.1, 260);

const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
const gold = M('#f2b03a', { metalness: 1, roughness: 0.17, envMapIntensity: 1.5 }), glow = (c, k = 2, o = {}) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false, ...o });
const mesh = (g, m, o = {}) => { const x = new T.Mesh(g, m); x.castShadow = !!o.cast; x.receiveShadow = !!o.get; if (o.at) x.position.set(...o.at); if (o.rx) x.rotation.x = o.rx; (o.to ?? S).add(x); return x; };
const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
const adaSign = (x, cx, cy, r) => { x.lineCap = 'round'; x.lineWidth = r * .17; x.beginPath(); x.moveTo(cx - r * .6, cy + r * .75); x.lineTo(cx, cy - r * .8); x.lineTo(cx + r * .6, cy + r * .75); x.stroke(); x.lineWidth = r * .11; for (const d of [.08, .36]) { x.beginPath(); x.moveTo(cx - r * .85, cy + r * d); x.lineTo(cx + r * .85, cy + r * d); x.stroke(); } };

const PACE0 = calm ? 2.5 : 11; let gone0 = 0, scroll = PACE0;
const ground0 = stadium({ S, R, phone, calm, paint, adaSign, mesh, M, glow }), { hit } = ground0;
const gapOf = (n) => `${n < 0 ? '−' : '+'}${Math.abs(n).toLocaleString('en-GB')}`;

// The vault, far ahead. It's where they're all running to, and it never gets closer until Monday.
const far = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), fog: false, toneMapped: false }), solid = (c, o) => M(c, { fog: false, ...o });
const door = new T.Group(); door.position.set(0, 13, 96); door.rotation.y = Math.PI; door.scale.setScalar(1.25); S.add(door); const steel = solid('#b9c2d6', { metalness: .95, roughness: .28, envMapIntensity: 1.6 }), dark = solid('#2b3450', { metalness: .85, roughness: .42, envMapIntensity: 1.2 });
const spin1 = new T.Group(), spin2 = new T.Group(); door.add(spin1, spin2);
mesh(new T.CylinderGeometry(12.4, 12.4, 1.6, 96), dark, { rx: Math.PI / 2, to: door }); mesh(new T.TorusGeometry(12.2, .75, 16, 120), steel, { to: door, at: [0, 0, .8] }); mesh(new T.TorusGeometry(10.9, .12, 8, 120), far('#2f7bff', 2.6), { to: door, at: [0, 0, 1.2] });
for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; mesh(new T.CylinderGeometry(.42, .42, .9, 12), steel, { rx: Math.PI / 2, to: spin1, at: [Math.cos(a) * 9.4, Math.sin(a) * 9.4, 1.1] }); }
mesh(new T.TorusGeometry(7.7, .5, 14, 100), steel, { to: spin1, at: [0, 0, 1] }); mesh(new T.TorusGeometry(6.8, .1, 8, 100), far(SUN, 2), { to: spin1, at: [0, 0, 1.2] });
for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, s = mesh(new T.CapsuleGeometry(.4, 5, 6, 12), steel, { to: spin2, at: [Math.cos(a) * 2.9, Math.sin(a) * 2.9, 1.8] }); s.rotation.z = a - Math.PI / 2; mesh(new T.SphereGeometry(.75, 20, 14), far('#ffb52e', 1.1), { to: spin2, at: [Math.cos(a) * 5.7, Math.sin(a) * 5.7, 1.8] }); }
// What they're racing for: a big ADA coin in the middle of it.
{ const face = paint(512, 512, (x, n) => { x.fillStyle = '#ffc94d'; x.fillRect(0, 0, n, n); x.strokeStyle = '#ffe9ae'; x.lineWidth = 18; x.beginPath(); x.arc(n / 2, n / 2, n * .43, 0, 7); x.stroke(); x.strokeStyle = '#0B1B4D'; adaSign(x, n / 2, n / 2, n * .24); });
  mesh(new T.CylinderGeometry(4.700, 4.700, 1, 72), solid('#d9931a', { metalness: .7, roughness: .3 }), { rx: Math.PI / 2, to: door, at: [0, 0, 2.200] }); mesh(new T.CircleGeometry(4.600, 72), new T.MeshBasicMaterial({ map: face, fog: false, toneMapped: false }), { to: door, at: [0, 0, 2.750] }); }
// Challenge 3's eight contracts, set into the rim of the vault: a padlock until they open, then their number, then the face of whoever holds the crown.
const seals = !three ? [] : Array.from({ length: 8 }, (_, i) => {
  const a = Math.PI / 2 - (i + .5) / 8 * 6.2832, at = [Math.cos(a) * 11.7, Math.sin(a) * 11.7], t = paint(192, 192, () => {}), rim = far('#4d63c4', 1), face = new T.MeshBasicMaterial({ map: t, fog: false, toneMapped: false });
  mesh(new T.CylinderGeometry(2.25, 2.25, .9, 40), rim, { rx: Math.PI / 2, to: door, at: [...at, 2] }); mesh(new T.CircleGeometry(1.95, 40), face, { to: door, at: [...at, 2.5] }); return { t, rim };
});
const sealed = (i, c, key) => {
  const { t, rim } = seals[i], x = t.image.getContext('2d'), n = 192, crowned = c && pix[c]; if (seals[i].key === key) return; seals[i].key = key; rim.color.set(crowned ? SUN : key === 'open' ? '#ffffff' : '#4d63c4').multiplyScalar(crowned ? 1.7 : key === 'open' ? 1.5 : 1);
  x.imageSmoothingEnabled = false; x.fillStyle = key === 'open' ? '#0052FF' : '#0B1B4D'; x.fillRect(0, 0, n, n); x.fillStyle = x.strokeStyle = key === 'open' ? '#fff' : '#b9c6ff';
  if (crowned) x.drawImage(pix[c], 0, 0, n, n); else if (key === 'open') { x.font = '900 112px Unbounded'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i + 1, n / 2, n / 2 + 8); } else { x.lineWidth = 15; x.beginPath(); x.arc(n / 2, 84, 25, Math.PI, 0); x.stroke(); x.fillRect(n / 2 - 40, 84, 80, 60); }
  t.needsUpdate = true;
};
// Streaks of air, so it feels fast
const wind = (() => { const n = phone ? 70 : 130, m = new T.InstancedMesh(new T.BoxGeometry(.018, .018, 1), glow('#dfe9ff', .5, { transparent: true, opacity: .16 }), n), o = new T.Object3D(), at = Array.from({ length: n }, () => [rnd(1.2, 7.6) * (Math.random() < .5 ? -1 : 1), rnd(.3, 6), rnd(0, 70), rnd(.7, 1.5)]); m.frustumCulled = false; m.visible = !calm; S.add(m); return (rush) => { at.forEach(([x, y, z, k], i) => { o.position.set(x, y, ((z - gone0 * 1.8 * k) % 70 + 70) % 70 - 45); o.scale.set(1, 1, (1.2 + rush * 4) * k); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }; })();
// Hurdles. Everybody clears them, all day long. When somebody posts a contract, they're the judge's.
const newHurdle = hurdleOf(mesh, M, paint), hurdles = Array.from({ length: 4 }, () => { const g = newHurdle(); g.visible = false; S.add(g); return g; }); let nextHurdle = 0, often = 0;
const hurdle = (z = 40) => { const h = hurdles.find((q) => !q.visible); if (h) { h.visible = true; h.position.z = z; h.id2 = Math.random(); } return h; };
const roll = (dt) => {
  const d = scroll * dt; gone0 += d; ground0.roll(gone0); wind(Math.max(0, scroll / PACE0 - 1));
  if (!calm && (nextHurdle -= dt) < 0) { nextHurdle = often || rnd(5, 9); hurdle(); }
  for (const h of hurdles) { if (!h.visible) continue; h.position.z -= d; if (h.position.z < -40) { h.visible = false; continue; } for (const p of people) { const gap = h.position.z - p.pos.z; if (gap < 0 || gap > scroll * .24 || p.busyBody || p.cleared === h.id2) continue; p.cleared = h.id2; if (p.trip) { p.trip = false; h.visible = false; const at = V(p.pos.x, .7, p.pos.z + .6); burst(at, 60, ['#ffd66b', '#ff6fa8', WHITE], 9, { size: 1.2 }); flash(at, PINK, 90); sfx.glass(); jolt(.4); tumble(p); } else p.hop = .001; } }
};

// ------------------------------------------------------------------ the crown
const crown = (() => { const g = new T.BufferGeometry(), P = [], I = [], N = 200, K = 7, w = K * 2; for (let i = 0; i <= N; i++) { const a = i / N * 6.28318, u = (i % 40) / 40, top = .30 + .46 * Math.pow(1 - Math.abs(2 * u - 1), 1) * 1; const h = .28 + (top - .30); for (let j = 0; j < w; j++) { const out = j < K, k = out ? j / (K - 1) : (w - 1 - j) / (K - 1), y = h * k, r = .50 + .15 * y + .05 * y * y + (out ? .022 : -.022) * (k > .98 ? .5 : 1); P.push(r * Math.sin(a), y, r * Math.cos(a)); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < w - 1; j++) { const p = i * w + j; I.push(p, p + w, p + w + 1, p, p + w + 1, p + 1); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const c = new T.Group(), m = gold.clone(); m.side = T.DoubleSide; mesh(g, m, { to: c, cast: true }); const band = (y, r, s) => mesh(new T.TorusGeometry(r, s, 12, 80), gold, { rx: Math.PI / 2, to: c, at: [0, y, 0], cast: true }); band(.02, .515, .042); band(.21, .545, .028);
  for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * 6.28318; mesh(new T.SphereGeometry(.072, 20, 14), gold, { to: c, cast: true, at: [.64 * Math.sin(a), .80, .64 * Math.cos(a)] }); for (let h = 0; h < 2; h++) { const q = a + h * .628318; mesh(new T.SphereGeometry(h ? .046 : .058, 16, 12), M(h ? '#ff2f6e' : '#0a4bff', { roughness: .08, emissive: h ? '#ff1f5e' : '#0a3bff', emissiveIntensity: .7 }), { to: c, at: [.548 * Math.sin(q), .115, .548 * Math.cos(q)] }); } }
  S.add(c); return c; })();

// ------------------------------------------------------------------ fighters: a GitHub picture carved into voxels
const COL = { ramosn: ['#E0562A', '#2B3A63'], Ryun1: ['#B0283C', '#565A66'], MoFayaz: ['#0A55FF', '#EDF0FC'], ItsDaveB: ['#2E3646', '#C05A3E'], iamwilco: ['#E6E8EE', '#3C414D'], thenic95: ['#F4A05A', '#23252C'], kenerik: ['#25AEE0', '#7C808A'], odinfree: ['#FFDf22', '#2B2B2B'], 'Posada-bot': ['#6FD6A8', '#2F7F5E'], Ennyw: ['#D2622F', '#FFE9DC'] };
const hash = (s) => { let h = 2166136261; for (const c of s.toLowerCase()) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const pix = {}; // login -> canvas of its face
const made = (login) => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), h = hash(login), hue = login === 'You' ? 342 : login === PACER ? 222 : login === '~lead' ? 44 : h % 360; COL[login] = [`hsl(${hue}, 80%, 52%)`, `hsl(${(hue + 190) % 360}, 75%, 62%)`];
  x.fillStyle = `hsl(${hue} 72% 64%)`; x.fillRect(0, 0, 16, 16); x.fillStyle = `hsl(${hue} 62% 34%)`; for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) if (h >> (r * 4 + k) & 1) { x.fillRect(k * 2, r * 2, 2, 2); x.fillRect(14 - k * 2, r * 2, 2, 2); }
  x.fillStyle = '#fff'; x.fillRect(2, 6, 5, 5); x.fillRect(9, 6, 5, 5); x.fillStyle = '#081238'; const e = h >> 8 & 1; x.fillRect(4 - e, 7, 3, 3); x.fillRect(9 + (e ? 0 : 1), 7, 3, 3); if (h >> 9 & 1) x.fillRect(4, 13, 8, 1); else { x.fillRect(5, 12, 6, 2); x.fillStyle = '#fff'; x.fillRect(6, 12, 4, 1); } return c; };
const heads = {}, rb = (x, y, z, r = .08) => new RoundedBoxGeometry(x, y, z, 3, r);
const racer = runners({ mesh, M, glow, paint, gold, phone, S }), build = (login) => { pix[login] ??= made(login); const clan = game.clans[login.toLowerCase()], h = clan && hash(clan.toLowerCase()) % 360; if (clan) COL[login] = [`hsl(${h}, 78%, 48%)`, `hsl(${(h + 45) % 360}, 85%, 66%)`]; return racer(login, COL[login], pix[login], nameOf(login), langOf(login)); };
/** The language somebody last used, for the back of their vest. */
const langOf = (login) => game.entries.filter((e) => e.login === login && e.lang).sort((a, b) => a.at.localeCompare(b.at)).at(-1)?.lang ?? '';

// ------------------------------------------------------------------ sparks, shockwaves and numbers
const MAXB = phone ? 420 : 760, bits = [], bm = new T.InstancedMesh(new T.BoxGeometry(1, .62, .08), new T.MeshBasicMaterial({ toneMapped: false }), MAXB); bm.frustumCulled = false; bm.setColorAt(0, new T.Color()); S.add(bm); const O = new T.Object3D(), tc = new T.Color();
const burst = (at, n, cols, f = 6, o = {}) => { for (let i = 0; i < n * (phone ? .6 : 1) && bits.length < MAXB; i++) { const d = V(rnd(-1, 1), rnd(o.up ?? -.3, 1), rnd(-1, 1)).normalize(); if (o.dir) d.addScaledVector(o.dir, 1.2).normalize(); bits.push({ p: at.clone(), v: d.multiplyScalar(f * rnd(.25, 1.15)), l: rnd(.5, 1.15) * (o.life ?? 1), s: rnd(.05, .125) * (o.size ?? 1), c: pick(cols), k: o.glow ?? 1.25, r: rnd(0, 6), g: o.g ?? 13, streak: o.streak }); } };
const waves = []; for (let i = 0; i < 5; i++) { const w = mesh(new T.RingGeometry(.86, 1, 96), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false })); w.visible = false; w.t = 1; waves.push(w); }
const wave = (at, c, size = 7, flat = true, dir) => { const w = waves.reduce((a, b) => (b.t > a.t ? b : a)); w.t = 0; w.size = size; w.visible = true; w.position.copy(at); w.rotation.set(flat ? -Math.PI / 2 : 0, 0, 0); if (dir) w.lookAt(at.clone().add(dir)); w.col = new T.Color(c); };
const floats = [], number = (s, at, c) => { const d = document.createElement('div'); d.className = 'dmg'; d.textContent = s; if (c) d.style.color = c; $('tags').append(d); floats.push({ d, p: at.clone(), t: 0 }); };
let shake = 0, zap = 0, fast = null, hype = 0, slow = { k: 1, left: 0 };
const jolt = (v) => { if (!calm) shake = Math.max(shake, v); }, freeze = (k, ms) => { slow = { k, left: ms }; }, flash = (at, c, v = 160) => { hit.position.copy(at); hit.color.set(c); hit.intensity = v; };
const banner = (t, c) => { const b = $('ban'); b.style.fontSize = `min(${102 / Math.max(6, t.length)}vw, 150px)`; b.textContent = t; b.style.color = c; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); };

// ------------------------------------------------------------------ sound, made on the spot
let ac = null, loud = false, out = null, score = null, clock = 0, manual = false, quiet = false;
const tone = (f, to, len, type = 'sine', v = .2, at = 0) => { if (score) { score.push(['t', clock + at, f, to, len, type, v]); return; } if (!loud) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(24, to), t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); };
const noise = (len, f, to, v = .3, q = 1, at = 0) => { if (score) { score.push(['n', clock + at, len, f, to, v, q]); return; } if (!loud) return; const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = b; k.type = 'bandpass'; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + len); s.connect(k).connect(g).connect(out); s.start(t); };
const sfx = { tap: () => tone(700, 500, .05, 'triangle', .12), dash: () => noise(.35, 400, 2600, .22, .8), punch: () => { tone(190, 50, .16, 'sine', .5); noise(.12, 1800, 300, .35, .7); }, ko: () => { tone(120, 28, .8, 'sine', .8); noise(.5, 900, 90, .5, .5); }, glass: () => { noise(.7, 5200, 1500, .4, .6); for (let i = 0; i < 9; i++) tone(rnd(1800, 5200), rnd(1500, 4000), rnd(.1, .4), 'triangle', .07, rnd(0, .35)); tone(90, 26, .9, 'sine', .8); }, ping: () => { tone(880, 860, .5, 'sine', .22); tone(1320, 1300, .35, 'sine', .12); noise(.2, 3000, 900, .15); }, crown: () => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, f, .5, 'triangle', .13, i * .07); }), roar: () => { noise(1.7, 500, 900, .16, .4); }, land: () => { tone(80, 30, .3, 'sine', .5); noise(.2, 300, 80, .3, .6); } };
// Four bars that loop, in D minor. `heat` adds layers: 1 is the race, 2 is a new move being judged.
const NOTE = (n) => 440 * 2 ** ((n - 69) / 12), ROOT = [38, 34, 41, 36], ARP = [[62, 65, 69, 74], [58, 62, 65, 70], [60, 65, 69, 72], [60, 64, 67, 72]], STEP = 60 / 126 / 4; let heat = 0;
const step = (i, at) => { const b = (i >> 4) % 4, k = i % 16, h = heat;
  if (h > 0 && (k % 4 === 0 || (h > 1 && k === 14))) { tone(150, 42, .17, 'sine', .5, at); noise(.02, 3000, 1500, .1, .7, at); } if (h > 1 && k % 8 === 4) noise(.14, 1900, 1100, .2, .8, at); if (h > 0 && k % 4 === 2) noise(.04, 8000, 7000, .07, 1.2, at); if (h > 2 && k % 2) noise(.025, 9500, 9000, .05, 1.5, at);
  if ([0, 3, 6, 8, 11, 14].includes(k)) tone(NOTE(ROOT[b] + (k === 14 ? 12 : 0)), NOTE(ROOT[b]), .2, 'sawtooth', h ? .085 : .04, at);
  if (k % 2 === 0 || h > 1) tone(NOTE(ARP[b][(i * 3) % 4] + (h > 1 && k > 7 ? 12 : 0)), NOTE(ARP[b][(i * 3) % 4] + (h > 1 && k > 7 ? 12 : 0)), .16, 'triangle', h > 1 ? .05 : .035, at);
  if (k === 0) for (const n of ARP[b].slice(0, 3)) tone(NOTE(n), NOTE(n), STEP * 15, 'sine', .028, at); };
let beat = 0, due = 0; const play = () => { if (!loud || manual || document.hidden) { due = 0; return; } if (due < ac.currentTime) due = ac.currentTime + .05; while (due < ac.currentTime + .35) { step(beat++, due - ac.currentTime); due += STEP; } }; setInterval(play, 100);
$('snd').onclick = () => { loud = !loud; try { if (!ac) { ac = new AudioContext(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .7; out.connect(g).connect(ac.destination); } ac.resume(); } catch { loud = false; } $('snd').setAttribute('aria-pressed', loud); };

// ------------------------------------------------------------------ people and time
const people = []; let holder = null, cr = { p: V(0, 3.1, 0), free: true, spin: 0, tilt: 0 }, jobs = [], run = 0, now = 0, speed = 1, paused = false, tick = null;
const over = (ms, fn) => new Promise((res) => jobs.push({ at: now, ms, fn, res, run })), wait = (ms) => over(ms, () => {});
const LANES = [.9, -1.6, 3, -3.4, .3, -2, 3.4]; // by place, so whoever is behind can be seen past whoever is in front
const add = (login, o = {}) => { const m = build(login), t = document.createElement('div'); t.className = 'tag'; t.textContent = o.label ?? nameOf(login); const clan = game.clans[login.toLowerCase()]; if (clan && !o.ghost) t.dataset.clan = clan; $('tags').append(t); const used = people.map((q) => q.lane), lane = LANES.findIndex((_, i) => !used.includes(i)); const p = { login, m, tag: t, pos: V(), home: V(0, 0, -16), lane: lane < 0 ? people.length % LANES.length : lane, ry: 0, spin: V(), pose: 'run', since: 0, t: rnd(0, 9), ph: rnd(0, 6), hop: 0, push: 0, j: { aL: V(), aR: V(), lL: 0, lR: 0, lean: 0, sq: 0, head: 0 }, ...o }; people.push(p); return p; };
const clear = () => { run++; jobs = []; bits.length = 0; for (const p of people) { S.remove(p.m.g); p.tag.remove(); } people.length = 0; holder = null; cr = { p: V(0, 3, 0), free: true, spin: 0, tilt: 0 }; often = 0; slow = { k: 1, left: 0 }; $('ban').classList.remove('on'); for (const f of floats) f.d.remove(); floats.length = 0; shot = front; };
const who = (l) => people.find((p) => p.login === l), pose = (p, s) => { p.pose = s; p.since = 0; };
const chest = (p) => p.pos.clone().add(V(0, 1.25, 0));
const leap = (p, to, ms, h = 0, spin = 0, ease = (k) => k) => { const a = p.pos.clone(); return over(ms, (k) => { const e = ease(k); p.pos.lerpVectors(a, to, e); p.pos.y += Math.sin(e * Math.PI) * h; p.spin.x = spin * e; }).then(() => { p.spin.x = 0; }); };
const rest = (p) => { pose(p, 'run'); p.busyBody = false; p.hop = 0; };
let costs = {};
/** Puts everybody where they belong: the crown in front, then the cheapest, with the gaps between them to scale. */
const lineUp = (c = costs, king = holder?.login, now0 = false) => {
  costs = c; const order = Object.keys(c).filter((n) => n !== king).sort((a, b) => c[a] - c[b]); if (king) order.unshift(king); const lead = c[king] ?? c[order[0]] ?? 0; let z = 0;
  order.forEach((n, i) => { const p = who(n); if (!p) return; z = i ? Math.min(z - 1.7, -(1.3 + Math.min(12, Math.sqrt(Math.max(0, c[n] - lead)) * .2))) : 0; p.home.set(LANES[i % LANES.length], 0, z); p.racing = true; });
  let k = 0; for (const p of people) if (p.ghost) p.ghost(z); else if (!order.includes(p.login)) { p.racing = false; p.home.set([2.4, -2.4, 0][k % 3], 0, (order.length ? z - 3.4 : -2) - (k / 3 | 0) * 2.2); k++; }
  for (const p of people) { if (!p.ghost) p.tag.textContent = p === you ? 'You' : nameOf(p.login); if (now0) { p.pos.copy(p.home); rest(p); } }
};
/** They trip, or get knocked over, roll, and get going again. */
const tumble = async (p, power = 1) => { if (p.busyBody && !p.hitNow) return; p.hitNow = false; p.busyBody = true; pose(p, 'hurt'); const back = p.pos.clone().add(V(0, 0, -3.2 * power)).setY(0); await leap(p, back, 620, 1.9 * power, -Math.PI * 2 * Math.ceil(power)); sfx.land(); jolt(.16); wave(back.clone().add(V(0, .03, 0)), SKY, 3); burst(back, 18, ['#9db7ff', '#5f7bd0'], 4, { glow: .8, up: .2 }); pose(p, 'down'); await leap(p, back.clone().add(V(0, 0, -1.6)), 420, .3); rest(p); };
const crownFly = async (p) => { cr.free = true; const a = cr.p.clone(); holder = null; sfx.dash(); await over(560, (k) => { const to = p ? p.pos.clone().add(V(0, 2.42, 0)) : V(0, 4.4, 0); cr.p.lerpVectors(a, to, smooth(k)); cr.p.y += Math.sin(k * Math.PI) * 1.8; cr.spin = k * 13; cr.tilt = Math.sin(k * Math.PI) * 2.4; }); cr.spin = cr.tilt = 0; if (p) { holder = p; cr.free = false; } };
/** Goes past whoever is in front, and the crown comes too. */
const takeLead = async (p, note, quick) => {
  const was = holder; p.push = 1; sfx.dash(); shot = quick ? front : passShot(p, was); const t0 = now; while (was && was !== p && p.pos.z < was.pos.z - .1 && now - t0 < 2600) await wait(50);
  const f = crownFly(p); if (was && was !== p && !was.busyBody) burst(chest(was).add(V(0, .9, 0)), 14, [SUN, WHITE], 5); await f; const c = p.pos.clone().add(V(0, 2.6, 0)); sfx.crown(); sfx.roar(); hype = Math.max(hype, quick ? .7 : 1.4); burst(c, quick ? 26 : 70, [SUN, WHITE], 7, { g: 7 }); flash(c, SUN, 60); wave(p.pos.clone().add(V(0, .03, 0)), SUN, 5); jolt(quick ? .08 : .2); if (note) number(note, c.clone().add(V(0, .8, 0))); pose(p, 'cheer'); wait(quick ? 500 : 1500).then(() => { if (p.pose === 'cheer' && !p.busyBody) pose(p, 'run'); });
};
/** Runs somebody down from behind. If it works, they go over. */
const tackle = async (p, target, works) => {
  p.push = 1; p.trail = 1; sfx.dash(); shot = passShot(p, target); p.busyBody = true; pose(p, 'run'); await leap(p, target.pos.clone().add(V((p.pos.x < target.pos.x ? -1 : 1) * .5, 0, -2.6)), 900, 0, 0, smooth); pose(p, 'lunge'); await leap(p, target.pos.clone().add(V((p.pos.x < target.pos.x ? -1 : 1) * .35, 0, -.55)), 230, .8); p.trail = 0; const at = chest(target).add(V(0, .3, -.2));
  if (works) { flash(at, PINK, 130); burst(at, 90, [PINK, WHITE, SUN], 12, { size: 1.2 }); wave(at, PINK, 6, false, V(0, 0, 1)); sfx.glass(); sfx.ko(); sfx.roar(); jolt(.6); zap = 1.3; hype = 1.6; freeze(.09, calm ? 0 : 480); target.hitNow = true; tumble(target, 1.5); await wait(260); rest(p); return; }
  flash(at, SKY, 100); burst(at, 40, [SKY, WHITE], 8, { dir: V(0, 0, -1) }); wave(at, SKY, 3, false, V(0, 0, 1)); sfx.ping(); sfx.punch(); jolt(.25); zap = .5; freeze(.07, calm ? 0 : 160); p.hitNow = true; await tumble(p, 1.2); };

// ------------------------------------------------------------------ poses: every frame, joints chase what the pose asks for
const act = (p, dt) => {
  const j = p.j, m = p.m, t = now / 1000 + p.t; p.since += dt; p.push = Math.max(0, p.push - dt * .35);
  // Where they are. Nobody stands still: they jockey a little, and close on their place when it changes.
  let vz = 0; if (!p.busyBody) { const go = p.home.z + Math.sin(t * .47) * .3 + Math.sin(t * .23 + 2) * .18 - p.pos.z, to = p.home.x + Math.sin(t * .31) * .16 - p.pos.x; vz = clamp(go * 1.5, -3.2, 3.4 + p.push * 3.4); p.pos.z += vz * dt; p.pos.x += clamp(to * 2, -2.4, 2.4) * dt; p.rush = clamp(Math.max(p.push, (vz - 1) / 3)); p.ry = clamp(to * .5, -.35, .35);
    if (p.hop > 0) { p.hop += dt / .5; if (p.hop >= 1) p.hop = 0; } else if (vz > .7) for (const q of people) if (q !== p && Math.abs(q.pos.x - p.pos.x) < .95 && q.pos.z > p.pos.z && q.pos.z - p.pos.z < 1.5) { p.hop = .001; p.over = 2.6; break; } if (!p.hop) p.over = 0; p.pos.y = p.hop ? Math.sin(p.hop * Math.PI) * (p.over || 1.35) : Math.max(0, p.pos.y - dt * 9); }
  const quickly2 = calm ? .35 : 1 + (p.rush ?? 0) * .45; p.ph += dt * 12.5 * quickly2; const c = Math.sin(p.ph), ac = Math.abs(Math.cos(p.ph)), air = p.pos.y > .25;
  const cc = Math.cos(p.ph), fold = (v) => .22 + 1.5 * Math.max(0, v) ** 1.3;
  let aL = [c * .85 + .12, 0, -.13], aR = [-c * .85 + .12, 0, .13], lL = -c * .88 - .2, lR = c * .88 - .2, kL = fold(cc), kR = fold(-cc), eL = -1.5 - c * .25, eR = -1.5 + c * .25, lean = .17 + (p.rush ?? 0) * .2, sq = .02 - ac * .1, hd = 0, quick = 40;
  if (air && !p.busyBody) { aL = [-1.3, 0, -.5]; aR = [.5, 0, .5]; lL = -1.5; lR = .7; kL = .25; kR = 1.45; eL = -.6; eR = -1.2; lean = .34; sq = 0; quick = 20; }
  switch (p.pose) {
    case 'cheer': aL = [-2.75, 0, -.35]; aR = [-2.75, 0, .35]; eL = eR = -.35; lean = .02; hd = -.12; break;
    case 'lunge': aL = [-1.5, 0, -.2]; aR = [-1.75, 0, .2]; eL = eR = -.3; lL = .9; lR = .5; kL = .5; kR = .3; lean = .75; quick = 30; break;
    case 'jump': aL = [-2.5, 0, -.35]; aR = [-2.7, 0, .35]; eL = eR = -.4; lL = -.9; lR = .5; kL = 1.2; kR = .9; lean = .12; quick = 16; break;
    case 'hurt': aL = [-2.4, 0, -1.1]; aR = [-2.2, 0, 1.1]; eL = eR = -.7; lL = -.9; lR = -.4; kL = 1.1; kR = .7; lean = -.3; hd = .3; quick = 26; break;
    case 'down': aL = [-2.7, 0, -.9]; aR = [-2.7, 0, .9]; eL = eR = -.4; lL = -.2; lR = .1; kL = .3; kR = .5; lean = 0; quick = 20; break;
  }
  const k = 1 - Math.exp(-dt * quick), L = (v, a) => { v.x = mix(v.x, a[0], k); v.y = mix(v.y, a[1], k); v.z = mix(v.z, a[2], k); }; L(j.aL, aL); L(j.aR, aR); j.lL = mix(j.lL, lL, k); j.lR = mix(j.lR, lR, k); for (const [n, v] of [['kL', kL], ['kR', kR], ['eL', eL], ['eR', eR]]) j[n] = mix(j[n] ?? v, v, k); j.lean = mix(j.lean, lean, k); j.sq = mix(j.sq, sq, k); j.head = mix(j.head, hd, k);
  m.g.rotation.y += (p.ry - m.g.rotation.y) * (1 - Math.exp(-dt * 9)); m.g.position.copy(p.pos);
  m.rig.rotation.x = p.spin.x + (p.pose === 'down' ? -1.45 : 0); m.rig.position.y = p.pose === 'down' ? .42 : 1 - j.sq; m.body.rotation.x = j.lean; m.body.rotation.y = c * .12; m.head.rotation.x = j.head - j.lean * .75; m.head.rotation.y = -c * .1; m.aL.rotation.set(j.aL.x, j.aL.y, j.aL.z); m.aR.rotation.set(j.aR.x, j.aR.y, j.aR.z); m.lL.rotation.x = j.lL; m.lR.rotation.x = j.lR; m.lL.low.rotation.x = j.kL; m.lR.low.rotation.x = j.kR; m.aL.low.rotation.x = j.eL; m.aR.low.rotation.x = j.eR; m.lL.foot.rotation.x = clamp(-(j.lL + j.kL) * .55, -.7, .5); m.lR.foot.rotation.x = clamp(-(j.lR + j.kR) * .55, -.7, .5); m.hips.rotation.y = -c * .1; m.mask.visible = !!p.mask;
  { const d = cam.position.distanceTo(chest(p)), over2 = idle && scene === 3 && !focus && you && p !== you && p.pos.z < you.pos.z; m.g.visible = p === focus || d > (idle ? (over2 ? 9 : 2.6) : p.show ? 1.6 : p === holder ? 2.6 : 6); } // nobody's head blocks the shot
  if (dt > 0 && (p.trail || (p.rush ?? 0) > .55) && Math.random() < .5) burst(p.pos.clone().add(V(rnd(-.2, .2), .25, -.4)), 2, [p === you ? PINK : COL[p.login]?.[0] ?? SKY, WHITE], 1.6, { g: 2, life: .5 }); };

// ------------------------------------------------------------------ the camera, which is really the director
let fit = 1, dockH = 0; const look = V(0, 1.4, 0), at = V(0, 5, 16);
const lead = () => (holder ?? people.reduce((a, b) => (!a || b.home.z > a.home.z ? b : a), null))?.pos ?? V(0, 0, 0), close = () => Math.min(fit, 1.5);
const front = (t) => { const p = lead(), a = Math.sin(t * .16) * .42, d = 7.6 * close(); return [V(p.x * .45 + Math.sin(a) * d, 2.35 + close() * .75, p.z + Math.cos(a) * d - 1), V(p.x * .4, 1.15, p.z - 2.4), 2.2]; };
const above = (t) => { const p = lead(), s = Math.sin(t * .1); return [V(p.x * .3 + s * 5.5, Math.min(9.6, 7.4 * close()), p.z + 7.5 * close()), V(0, .2, p.z - 4.6), 1.6]; };
const beside = (p) => (t) => { const s = p.pos.x >= 0 ? 1 : -1, k = close(); return [p.pos.clone().add(V(s * 3.5 * k + Math.sin(t * .5) * .3, 1.75, 4.1 * k)).setY(1.85), p.pos.clone().setY(1.25).add(V(0, 0, -.8)), 4]; };
const passShot = (p, q) => () => { const s = p.pos.x >= (q?.pos.x ?? 0) ? 1 : -1, z = q ? (p.pos.z + q.pos.z) / 2 : p.pos.z, d = q ? Math.min(6, Math.abs(p.pos.z - q.pos.z)) : 0, k = close(); return [V((p.pos.x + (q?.pos.x ?? p.pos.x)) / 2 + s * (4.4 + d * .35) * Math.min(k, 1.15), 2.3 + d * .15, z + (4.4 + d * .5) * k), V((p.pos.x + (q?.pos.x ?? p.pos.x)) / 2, 1.35, z), 4.4]; };
const behind = (p) => (t) => { const k = close(); return [V(p.pos.x + (p.pos.x > 0 ? -1.2 : 1.2) + Math.sin(t * .3) * .4, 3 + k * .5, p.pos.z - 4.4 * k), V(p.pos.x * .72, 1.5, p.pos.z + 7), 2.4]; };
const portrait = (p) => () => { const k = (1 + (p.tier ?? 0) * .045) * Math.min(1.25, Math.max(1, fit * .8)); return [p.pos.clone().add(V((p.pos.x > 1 ? -1 : 1) * 2.1 * k, 0, 4 * k)).setY(1.7 + k * .3), p.pos.clone().setY((phone ? 1 : 1.25) + k * .3), 4.5]; };
let shot = front, yaw = 0, tip = 0, turnedAt = -1e9, drag = null; const UP = V(0, 1, 0), now2ms = () => performance.now();
const direct = (dt, t) => { const [p, l, k] = (calm ? front : shot)(t), e = 1 - Math.exp(-dt * k); /* Turning right round is a cut, like on TV. Swinging there would go through the floor. */ if (tmp.copy(look).sub(at).setY(0).normalize().dot(V(l.x - p.x, 0, l.z - p.z).normalize()) < -.2) { at.copy(p); look.copy(l); } at.lerp(p, e); look.lerp(l, 1 - Math.exp(-dt * k * 1.25)); shake *= Math.exp(-dt * 6.5); cam.position.copy(at).add(V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(shake * .5)); if (!drag && now2ms() - turnedAt > 2600) { yaw *= Math.exp(-dt * 1.6); tip *= Math.exp(-dt * 1.6); } if (Math.abs(yaw) > .001 || Math.abs(tip) > .001) { cam.position.sub(look).applyAxisAngle(UP, yaw).add(look); cam.position.y += tip; } cam.position.y = clamp(cam.position.y, .8, 13); cam.position.x = clamp(cam.position.x, -5.6, 5.6); /* on the track, never in the stands or a gate */ cam.lookAt(look); cam.rotation.z += rnd(-1, 1) * shake * .03; };

// ------------------------------------------------------------------ the picture
const comp = new EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: phone ? 2 : 4 })), bloom = new UnrealBloomPass(new T.Vector2(4, 4), .3, .55, 1.15);
const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, z: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;uniform float z,t;varying vec2 u;void main(){vec2 d=u-.5;float r=dot(d,d);vec2 o=d*r*(.003+z*.075);vec3 c=vec3(texture2D(tDiffuse,u-o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u+o).b);c*=1.-smoothstep(.2,.7,r)*.5;c+=(fract(sin(dot(u*(t+1.),vec2(12.99,78.23)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}' });
comp.addPass(new RenderPass(S, cam)); comp.addPass(bloom); comp.addPass(lens); comp.addPass(new OutputPass());
let dprCap = phone ? 1.6 : 1.75;
const size = () => { const w = innerWidth, h = innerHeight, topH = w > 760 ? 46 : idle && started ? 60 : 138, d = document.querySelector('.dock:not([hidden])'); dockH = d ? d.offsetHeight - 16 : 0; const free = Math.max(h * .34, h - dockH - topH); const pr = Math.min(devicePixelRatio || 1, dprCap); R.setPixelRatio(pr); R.setSize(w, h, false); comp.setPixelRatio(pr); comp.setSize(w, h); cam.aspect = w / h; const a = w / free; fit = clamp(1.72 / a, 1, 2.3); cam.fov = 2 * Math.atan(Math.tan(19 * Math.PI / 180) * h / free) * 180 / Math.PI; const shift = (h - free) / 2 - topH; cam.setViewOffset(w, h, 0, shift, w, h); cam.updateProjectionMatrix(); };
let last = performance.now(), low = 0, frames = 0; const tmp = V();
const frame = (t) => { const real = Math.min(50, t - last); last = t; frames++; if (real > 34) { if (!manual && ++low > 70 && dprCap > .8) { if (ground0.shiny && (phone || dprCap < 1.3)) { ground0.shiny = false; ground0.thin(); } else dprCap *= .8; low = 0; size(); } } else low = Math.max(0, low - 1);
  if (slow.left > 0) slow.left -= real; const k = slow.left > 0 ? slow.k : 1, ms = paused ? 0 : real * speed * k, dt = ms / 1000, rt = real / 1000; now += ms;
  for (const j of [...jobs]) { if (j.run !== run) { jobs.splice(jobs.indexOf(j), 1); continue; } const e = Math.min(1, (now - j.at) / j.ms); j.fn(e); if (e >= 1) { jobs.splice(jobs.indexOf(j), 1); j.res(); } }
  scroll = mix(scroll, PACE0 * (slow.left > 0 ? 1 : 1 + zap * .25), 1 - Math.exp(-dt * 3)); if (!paused) tick?.(dt); roll(dt); gearUp(dt); for (const p of people) act(p, dt);
  if (holder && !cr.free) { holder.m.head.updateWorldMatrix(true, false); crown.position.set(0, .8, 0).applyMatrix4(holder.m.head.matrixWorld); crown.rotation.set(holder.m.rig.rotation.x, holder.m.g.rotation.y, 0); cr.p.copy(crown.position); } else { crown.position.copy(cr.p); if (cr.spin === 0) crown.position.y += Math.sin(now / 520) * .1; crown.rotation.set(cr.tilt, cr.spin || now / 1400, 0); }
  crown.scale.setScalar(cr.free && cr.spin === 0 ? 1.1 : .57);
  // Bits, waves and light
  let n = 0; for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.l -= dt * 1.1; if (b.l <= 0) { bits.splice(i, 1); continue; } b.v.y -= b.g * dt; b.v.multiplyScalar(Math.exp(-dt * 1.1)); b.p.addScaledVector(b.v, dt); b.p.z -= scroll * .55 * dt; if (b.p.y < .05 && Math.abs(b.p.x) < HALF && b.v.y < 0) { b.p.y = .05; b.v.y *= -.42; } O.position.copy(b.p); O.rotation.set(b.r + b.l * 7, b.r * 2 + b.l * 5, 0); O.scale.setScalar(b.s * Math.min(1, b.l * 2.5)); O.updateMatrix(); bm.setMatrixAt(n, O.matrix); bm.setColorAt(n++, tc.set(b.c).multiplyScalar(b.k * Math.min(1, b.l * 1.6))); } bm.count = n; bm.instanceMatrix.needsUpdate = true; bm.instanceColor.needsUpdate = true;
  for (const w of waves) if (w.visible) { w.t += dt * 1.7; if (w.t >= 1) { w.visible = false; continue; } w.position.z -= scroll * .7 * dt; w.scale.setScalar(.3 + w.size * (1 - (1 - w.t) ** 3)); w.material.color.copy(w.col).multiplyScalar((1 - w.t) ** 2 * 2.2); }
  heat = often ? 2 : 1;
  hit.intensity *= Math.exp(-dt * 7); zap *= Math.exp(-rt * 4.5); hype *= Math.exp(-dt * 1.1); ground0.light(now / 1000, dt, hype); spin1.rotation.z += dt * (.06 + hype * .5); spin2.rotation.z -= dt * (.1 + hype * .9);
  direct(paused ? 0 : rt * Math.min(speed, 2.5) * (slow.left > 0 ? .55 : 1), now / 1000);
  // Names and numbers sit over the 3D
  const W = innerWidth, H = innerHeight, put = []; for (const p of [...people].sort((a, b) => cam.position.distanceTo(a.pos) - cam.position.distanceTo(b.pos))) { tmp.copy(p.pos).add(V(0, p === holder ? 3.6 : 2.7, 0)).project(cam); const on = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && (idle || p.show || p === you) && p.m.g.visible && !put.some(([x, y]) => Math.abs((tmp.x - x) * W / 2) < 104 && Math.abs((tmp.y - y) * H / 2) < 17); if (on) put.push([tmp.x, tmp.y]); p.tag.className = 'tag' + (on ? ' on' : '') + (p === holder ? ' king' : ''); p.tag.style.transform = `translate(${(tmp.x + 1) / 2 * W}px,${(1 - tmp.y) / 2 * H}px) translate(-50%,-100%)`; }
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t += dt; if (f.t > 1.25) { f.d.remove(); floats.splice(i, 1); continue; } tmp.copy(f.p).add(V(0, f.t * .9, -f.t * 1.2)).project(cam); const s = f.t < .12 ? mix(2.2, 1, f.t / .12) : 1; f.d.style.transform = `translate(${clamp((tmp.x + 1) / 2 * W, 90, W - 90)}px,${clamp((1 - tmp.y) / 2 * H, 130, H)}px) translate(-50%,-50%) scale(${s}) rotate(-5deg)`; f.d.style.opacity = clamp((1.25 - f.t) * 4); }
  lens.uniforms.z.value = zap; lens.uniforms.t.value = t / 1000 % 10; if (!quiet) { const px = R.getPixelRatio(); ground0.mirror(cam, innerWidth * px, innerHeight * px); comp.render(); } if (!manual) requestAnimationFrame(frame); };
// For filming: moves time on by hand
const mixdown = async (secs) => { const list = score; score = null; loud = true; ac = new OfflineAudioContext(2, Math.ceil(secs * 48000), 48000); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .85; out.connect(g).connect(ac.destination); for (const [k, at, ...a] of list) k === 't' ? tone(a[0], a[1], a[2], a[3], a[4], at) : noise(a[0], a[1], a[2], a[3], a[4], at); const b = await ac.startRendering(), l = b.getChannelData(0), o = new Int16Array(l.length); for (let i = 0; i < l.length; i++) o[i] = clamp(l[i], -1, 1) * 32767; let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
let sq = 0; const reel = async (ms, skip) => { manual = true; quiet = !!skip; score ??= []; while (sq * STEP < clock + ms / 1000) { step(sq, sq * STEP - clock); sq++; } frame(last + ms); clock += ms / 1000; for (const a of document.getAnimations()) { a.pause(); const e = a.effect.getComputedTiming().endTime; if (a.currentTime + ms >= e) a.finish(); else a.currentTime += ms; } await new Promise((r) => setTimeout(r)); };
const film = async (ms) => { manual = true; for (let i = 0; i < ms; i += 25) { quiet = i + 25 < ms; frame(last + 25); await new Promise((r) => setTimeout(r)); } quiet = false; };

// ------------------------------------------------------------------ what's happened so far, run again
let R2 = [], entries = []; const OURS = { who: 'Ours', cost: ROUND2.today, hex: OURS_HEX }, num = (n) => n.toLocaleString('en-GB'), clock12 = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Europe/London' }).replace(' ', '').replace(':00', '');
const ago = (ms) => { const s = Math.round(ms / 1000), m = Math.round(s / 60), h = Math.floor(m / 60); return s < 90 ? `${s} seconds` : m < 60 ? `${m} minutes` : `${h} hour${h > 1 ? 's' : ''}${m % 60 ? ` ${m % 60} minutes` : ''}`; };
const price = (n) => { const el = $('pn'), from = Number(el.dataset.n || n); el.dataset.n = n; over(500, (k) => { el.textContent = num(Math.round(mix(from, n, smooth(k)))); }); };
let noticed = -1e9;
/** Says that something has happened. In the race it steps aside after a few seconds, for the scoreboard. */
const say = (who, t, s) => { noticed = now; $('nt').textContent = t; $('ns').textContent = s; $('nf').hidden = !who; if (who) $('nf').src = (pix[who] ??= made(who)).toDataURL(); const c = $('call'); c.classList.remove('in2'); void c.offsetWidth; c.classList.add('in2'); };
const status = (t, k) => { $('st').textContent = t; $('sb').style.width = `${(k ?? 0) * 100}%`; $('r2').hidden = !t; };
const dayOf = (at) => new Date(at).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'Europe/London' }), when = (at) => { $('pl').textContent = `${three ? 'To beat' : 'Cost of a payout'}, ${dayOf(at)} ${clock12(at)}`; };
/** Everybody's cheapest contract still standing at a moment in Round 2. */
const fieldAt = (t) => { if (three) return costsAt(entries, t); const out = {}; for (const e of entries) { const at0 = Date.parse(e.at); if (at0 > t || (e.down && Date.parse(e.down) <= t)) continue; out[e.who] = Math.min(out[e.who] ?? Infinity, e.cost); } const top1 = R2.filter((e) => Date.parse(e.at) <= t).at(-1); if (top1?.cost && out[top1.who]) out[top1.who] = top1.cost; /* they can have a cheaper one that isn't 1% cheaper yet */ return out; };
/** They come up from the back of the track. */
const arrive = (n) => { let p = who(n); if (p) return p; p = add(n); const back = Math.min(-9, ...people.filter((q) => q !== p).map((q) => q.pos.z - 2)); p.pos.set(LANES[p.lane], 0, Math.max(-20, back)); p.push = 1; kit(p, levelOf(sofar[n] ?? 0), true); return p; };
const only = (...list) => people.forEach((q) => { q.show = list.includes(q); });

// Round 1. Every entry and break-in, in the order they came.
const OLD1 = { take: 'crown', self: 'crown', break: 'robbery', miss: 'safe', note: 'find' }, BIG = (() => { const met = new Set(), last = EVENTS.findLastIndex((e) => e.kind === 'take'); return EVENTS.map((e, i) => { const first = e.kind === 'take' && !met.has(e.who); if (first) met.add(e.who); return first || i === last || e.kind === 'break' || e.kind === 'win'; }); })();
const replay1 = async () => {
  down(); clear(); label('Round 1, sped up'); document.body.classList.add('story'); status(''); sofar = {}; lasted = {}; costs = {}; speed = PACE; const mine = run; $('pn').dataset.n = 63486; $('pn').textContent = num(63486); $('pl').textContent = 'Cost of a payout, Sunday';
  for (const n of ['Ennyw', 'MoFayaz']) arrive(n); lineUp({}, null, true); banner('ROUND 1', SUN); say('', 'One contract. Make it cheaper.', 'The cheaper yours is, the further ahead you run. This all really happened.'); shot = front; await wait(3000);
  for (let i = 0; i < EVENTS.length && mine === run; i++) {
    const e = EVENTS[i], big = BIG[i], old = holder, before = Number($('pn').dataset.n), c = { ...costs }; if (e.kind === 'free') continue;
    const p = arrive(e.who), cost = e.price ?? (e.kind === 'miss' ? Math.round(parseFloat(/([\d.]+) ₳/.exec(e.t)?.[1] ?? 0) * 1e6) : 0); if (cost && !/stricter/.test(e.s)) c[e.who] = Math.min(c[e.who] ?? Infinity, cost);
    $('pl').textContent = `Cost of a payout, ${e.day.replace(/ \d+ \w+$/, '')} ${e.at}`; credit(e.who, OLD1[e.kind]);
    if (e.kind === 'take' || e.kind === 'self') { lineUp(c, e.who); say(e.who, old === p ? `${e.who} pulls further ahead` : old ? `${e.who} passes ${old.login}` : `${e.who} leads`, `${num(cost)} lovelace a payout.`); price(cost); only(p, old); p.push = 1; if (e.kind === 'take') await takeLead(p, big ? `-${Math.max(1, Math.round((1 - cost / before) * 100))}%` : '', !big); else sfx.dash(); await wait(big ? 900 : 420); }
    else if (e.kind === 'break') { p.mask = true; only(p); shot = beside(p); banner('BROKEN', '#FF9DBB'); say(e.who, e.t, 'They got through the escrow itself. Those holes are closed now.'); burst(chest(p), 80, [PINK, WHITE], 10, { size: 1.2 }); sfx.glass(); sfx.roar(); jolt(.5); hype = 1.4; pose(p, 'cheer'); await wait(2300); pose(p, 'run'); }
    else if (e.kind === 'win') { banner('WINNER', SUN); say(e.who, e.t, e.s); only(p); shot = portrait(p); sfx.roar(); for (let k = 0; k < 4; k++) { hype = 1.6; const b = p.pos.clone().add(V(rnd(-4, 4), rnd(3, 6), rnd(-4, 1))); burst(b, 70, [pick([SUN, PINK, SKY]), WHITE], 8, { g: 5, life: 1.3 }); flash(b, SUN, 70); pose(p, 'cheer'); sfx.crown(); await wait(560); } pose(p, 'run'); }
    else { lineUp(c, holder?.login); await wait(260); }
    if (big) shot = i % 2 ? above : front;
  }
};
/** Time on the crown, as the story reaches whoever took it next. */
let lasted = {}; const lasts = (n, ms) => { if (!n) return; const was = hours(lasted[n]); lasted[n] = (lasted[n] ?? 0) + Math.max(0, ms); const up = hours(lasted[n]) - was; if (up < 1) return; sofar[n] = (sofar[n] ?? 0) + up; const p = who(n); if (p) { kit(p, levelOf(sofar[n])); number(`+${up}h`, p.pos.clone().add(V(0, 3.2, 0))); } };
/** What they did, in plain words where they've said, or in numbers. */
const flex = (e, old) => e.trick || (old?.bytes > e.bytes ? `${num(old.bytes - e.bytes)} byte${old.bytes - e.bytes === 1 ? '' : 's'} smaller than the one it beat.` : `Cheaper to run, at ${num(e.cost)} lovelace a payout.`);
const place = () => { you = me.login || started ? who(myName()) ?? add(myName()) : null; if (you) { you.tag.textContent = 'You'; you.tag.style.color = '#ff9dbb'; } };
/** The race as it stood after the first `k` crowns, or at a moment. */
const settle = (k, t) => { down(); clear(); const c = R2[k - 1]; costs = fieldAt(t ?? (c ? Date.parse(c.at) : 0)); for (const n of new Set([...(c ? [c.who] : []), ...Object.keys(costs)])) add(n); place(); if (c) { holder = who(c.who); cr.free = false; } lineUp(costs, c?.who, true); $('pn').dataset.n = c?.cost ?? OURS.cost; $('pn').textContent = num(c?.cost ?? OURS.cost); };
/** A contract posted in Challenge 3, whichever one it was for. */
const happen3 = async (x, live) => {
  const e = x.m ?? R2[x.i], t = Date.parse(e.at), them = holder, prev = x.m ? null : R2[x.i - 1]; if (prev) lasts(prev.who, t - Date.parse(prev.at)); when(e.at); const p = arrive(e.who), what = e.level ? `${e.level.name.replace(/^The /, 'the ')}${e.lang ? ` in ${e.lang}` : ''}` : 'a contract'; only(p, them); p.push = 1; p.m.lang = e.lang;
  if (live) { say(e.who, `${e.who} posts ${what}`, 'Now it has to work.'); shot = beside(p); often = .85; hype = .6; const checks = e.checks || 20_000; await over(4200, (k) => { status(`The judge: ${num(Math.floor(checks * k))} of ${num(checks)} transactions`, k); }); often = 0; }
  if (e.kind === 'unsafe') { p.trip = true; hurdle(p.pos.z + 9); for (let i = 0; i < 40 && p.trip; i++) await wait(50); banner('NOT YET', '#FF9DBB'); say(e.who, `${e.who} hits a hurdle`, 'The judge found a transaction it gets wrong.'); status(''); credit(e.who, e.kind); await wait(live ? 2800 : 1500); return; }
  if (live) { status('It works. Every answer matches.', 1); banner(e.first ? e.lang.toUpperCase().slice(0, 12) : 'IT WORKS', '#9fe8b8'); sfx.crown(); pose(p, 'cheer'); await wait(1100); pose(p, 'run'); }
  const c = fieldAt(t), order = Object.keys(c).sort((a, b) => c[a] - c[b]), k = order.indexOf(e.who) + 1; status(''); const cost = `${what[0].toUpperCase()}${what.slice(1)}, for ${num(e.one ?? 0)} lovelace.`;
  if (x.m) { lineUp(c, them?.login); say(e.who, e.kind === 'crown' ? `${e.who} takes a crown` : e.first ? `${e.who} is first in ${e.lang}` : `${e.who} is ${nth(k)}`, cost); if (live || e.kind === 'crown' || e.first) banner(e.kind === 'crown' ? 'NEW CROWN' : e.first ? 'NEW LANGUAGE' : `${nth(k).toUpperCase()}`, SUN); sfx.crown(); credit(e.who, e.kind); await wait(live ? 3400 : 1700); return; }
  lineUp(c, e.who); price(e.cost); if (live) banner(them && them !== p ? 'OVERTAKE' : 'NEW BEST', SUN); say(e.who, them === p ? `${e.who} pulls further ahead` : them ? `${e.who} passes ${nameOf(them.login)}` : `${e.who} leads`, cost); credit(e.who, 'crown');
  if (them === p) { sfx.dash(); burst(chest(p), 30, [SUN, WHITE], 6); await wait(500); } else await takeLead(p, `-${num((prev?.cost ?? game.start) - e.cost)}`, false); await wait(live ? 3400 : 1300);
};
/** The contracts open: the vault, a lot of light, and everybody starts level. */
const drop = async (levels) => {
  settle(R2.length, Date.now()); for (const p of people) { p.show = true; kit(p, levelOf(got[p.login] ?? 0), true); } document.body.classList.add('story'); label('Live'); status(''); when(new Date().toISOString()); shot = you ? behind(you) : (t) => [V(Math.sin(t * .3) * .8, 3.6, -14), V(0, 7, 40), 2.4]; say(null, 'Eight contracts', 'Here they come.'); holding8 = 0; eights(); sfx.roar(); hype = 1.2;
  await over(2600, (k) => { spin1.rotation.z += k * .12; spin2.rotation.z -= k * .2; hype = Math.max(hype, .6 + k); }); banner('ALL OPEN', SUN); sfx.crown(); sfx.roar(); hype = 2; for (let i = 0; i < levels.length; i++) { holding8 = i + 1; eights(); sfx.dash(); burst(V(rnd(-5, 5), rnd(3, 8), 14 + i * 2.4), 30, [SUN, WHITE, SKY], 9, { up: .5 }); await wait(210); } holding8 = null; for (const p of people) pose(p, 'cheer');
  say(null, `All ${levels.length} are open`, 'Pick your favourite, and write it in any language.'); await wait(4600); for (const p of people) pose(p, 'run');
};
/** One move in Round 2. `live` gives it the full treatment, with the judge's hurdles. */
const happen = async (x, live) => {
  if (three) return happen3(x, live);
  const e = x.m ?? R2[x.i], prev = x.m ? null : R2[x.i - 1], t = Date.parse(e.at), them = holder; if (prev) lasts(prev.who, t - Date.parse(prev.at)); when(e.at); const p = arrive(e.who), robbing = e.how === 'robbery' || e.kind === 'held'; only(p, them); p.push = 1;
  if (!robbing && e.how !== 'standing') {
    // A contract. The judge comes first.
    const checks = e.checks || 50_000; if (live) { say(e.who, `${e.who} posts a contract`, e.made ? `Made with ${e.made}.` : e.cost ? `${num(e.cost)} lovelace a payout, if it’s safe.` : 'Now it has to be safe.'); shot = beside(p); often = .85; hype = .6; await over(4600, (k) => { status(`The judge: ${num(Math.floor(checks * k))} of ${num(checks)} transactions`, k); }); often = 0; }
    if (e.kind === 'unsafe') { p.trip = true; hurdle(p.pos.z + 9); for (let i = 0; i < 40 && p.trip; i++) await wait(50); banner('NOT SAFE', '#FF9DBB'); say(e.who, `${e.who} hits a hurdle`, 'Cheap, but not safe. The judge found a transaction it gets wrong.'); status(''); credit(e.who, e.kind); await wait(live ? 2800 : 1500); return; }
    if (live) { status(`Safe. All ${num(checks)} answers match.`, 1); banner('SAFE', '#9fe8b8'); sfx.crown(); pose(p, 'cheer'); await wait(1100); pose(p, 'run'); }
  }
  const c = fieldAt(t); status('');
  if (robbing) {
    const from = them?.login; say(e.who, `${e.who} goes for ${from === e.who ? 'their own contract' : from}`, 'One transaction is all it takes.'); await wait(live ? 1100 : 400); const works = e.how === 'robbery'; if (them && them !== p) await tackle(p, them, works);
    if (!works) { banner('IT HOLDS', SUN); say(e.who, `${from}’s contract holds`, 'It gave the right answer, so there’s no way past that one.'); credit(e.who, 'held'); shot = front; await wait(live ? 2800 : 1400); return; }
    banner('ROBBED', '#FF9DBB'); p.mask = true; lineUp(c, e.who); await takeLead(p, '', false); say(e.who, `${e.who} robbed ${e.from}`, e.fixBy ? `They have until ${clock12(e.fixBy)} to post a contract that can’t be robbed the same way.` : `One transaction that ${e.from}’s contract got wrong.`); price(e.cost); credit(e.who, 'robbery'); await wait(live ? 3200 : 1800); p.mask = false; return;
  }
  if (x.m) { lineUp(c, them?.login); const king = them?.login, n = Object.entries(c).filter(([w, v]) => w !== king && v < c[e.who]).length + (king && king !== e.who ? 2 : 1), near = king && king !== e.who && c[king] > c[e.who], short = e.needs ? e.cost - e.needs : 0, close2 = short > 0 && short <= e.needs * .01; say(e.who, king === e.who ? `${e.who} beats their own` : `${e.who} is ${nth(n)}`, close2 ? `So close. ${num(short)} less and ${king === e.who ? 'it’s a new best' : 'the crown was theirs'}.` : near && e.needs ? `${num(c[king] - e.cost)} cheaper than ${king}, but the lead takes 1%: ${num(e.needs)} or less.` : e.needs ? `${num(e.cost)} lovelace. It takes ${num(e.needs)} or less to lead.` : 'Safe, but not cheap enough to lead.'); if (live || close2) banner(close2 ? 'SO CLOSE' : n <= 3 ? `${nth(n).toUpperCase()}` : 'ON THE TRACK', SUN); sfx.crown(); credit(e.who, e.kind); await wait(live ? 3400 : 1700); return; }
  lineUp(c, e.who); price(e.cost); const old = prev?.cost ?? OURS.cost;
  if (e.how === 'standing') { say(e.who, `The crown goes to ${e.who}`, 'Nobody posted a fix in time, and theirs is the cheapest still standing.'); await takeLead(p, '', !live); await wait(1600); return; }
  if (live) banner(them && them !== p ? 'OVERTAKE' : 'NEW BEST', SUN); say(e.who, them === p ? `${e.who} pulls further ahead` : them ? `${e.who} passes ${them.login}` : `${e.who} leads`, live ? flex(e, prev) : `${num(e.cost)} lovelace, ${num(old - e.cost)} less than ${prev ? 'before' : 'where it started'}.`); credit(e.who, 'crown');
  if (them === p) { sfx.dash(); burst(chest(p), 30, [SUN, WHITE], 6); await wait(500); } else await takeLead(p, `-${num(old - e.cost)}`, false); await wait(live ? 3400 : 1300);
};
/** Round 2 up to now. With `skip`, only what came after that many moves. */
const replay2 = async (skip = 0) => {
  const all = story(), head = all.slice(0, skip), from = Math.max(skip, all.length - 14); label(skip ? 'What you missed' : three ? 'So far, sped up' : 'Round 2, sped up'); settle(all.slice(0, from).filter((x) => !x.m).length + (three ? 1 : 0), from ? Date.parse(all[from - 1].at) : 0); document.body.classList.add('story'); speed = PACE; status(''); sofar = head.length ? { ...got } : pointsOf(past, pastHeld); lasted = { ...pastHeld }; for (const p of people) kit(p, levelOf(sofar[p.login] ?? 0), true); shot = front;
  if (!skip) { banner(three ? 'ANY LANGUAGE' : 'ROUND 2', SUN); sfx.roar(); hype = 1.3; if (three) say('', 'Eight contracts to win', 'Write them in any language. The cheaper yours are, the further ahead you run.'); else say('', 'New contract, back to the start', 'Now you can rob the leader too. Find a hole in their contract, and the crown is yours.'); await wait(3200); }
  const mine = run; for (const x of all.slice(from)) { if (mine !== run) return; await happen(x); shot = x.i % 2 ? above : front; await wait(300); }
};

// ------------------------------------------------------------------ you, and everybody else
/** What a racer gets, and at which level. Levels only come from real moves, so all of this is earned. */
const UNLOCKS = [[2, 'Racing gloves'], [3, 'Shoulder armour'], [4, 'Light-up shoes'], [5, 'Camera drone'], [6, 'Jet pack'], [7, 'Second drone'], [8, 'Shin guards'], [10, 'Gold armour'], [12, 'Third drone'], [14, 'Fourth drone'], [17, 'Fifth drone'], [20, 'Sixth drone']];
const IRON = M('#27345f', { metalness: .75, roughness: .35, envMapIntensity: 1.5 }), PALE = M('#dfe6ff', { metalness: .3, roughness: .4 }), GEAR = {};
/** Puts a fighter in the gear for their level. What's new pops on. */
const kit = (p, lv, quietly) => {
  const old = p.lv ?? 0; if (old === lv) return; p.lv = lv; const tier = UNLOCKS.filter(([n]) => n <= lv).length; if (p.tier === tier) return; const was = p.tier ?? 0; p.tier = tier;
  p.gear ??= { on: {}, guns: [], bots: [], jets: [] }; const { body, aL, aR, g } = p.m, c = p === you ? '#ff5f95' : COL[p.login]?.[0] ?? SUN, lit = (GEAR[c] ??= glow(c, 2.1)), pair = [aL, aR];
  const group = (to, x, y, z) => { const q = new T.Group(); q.position.set(x, y, z); to.add(q); return q; };
  const tube = (r1, r2, h) => new T.CylinderGeometry(r1, r2, h, 22), blur = (GEAR.blur ??= new T.MeshBasicMaterial({ color: '#cfd8ee', transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide }));
  const bot = (n) => { const q = group(g, 0, 2.5, 0); q.scale.setScalar(.85); mesh(rb(.3, .12, .42, .055), IRON, { to: q, cast: true }); mesh(rb(.2, .06, .26, .03), PALE, { to: q, at: [0, .075, -.02] }); mesh(new T.SphereGeometry(.065, 16, 12), IRON, { to: q, at: [0, -.075, .18] }); mesh(new T.CircleGeometry(.03, 12), lit, { to: q, at: [0, -.075, .247] }); const spin = []; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const a = mesh(rb(.04, .03, .34, .012), IRON, { to: q, at: [x * .19, .03, z * .2] }); a.rotation.y = x * z * .78; mesh(tube(.035, .04, .07), PALE, { to: q, at: [x * .31, .06, z * .32] }); mesh(new T.CircleGeometry(.2, 22), blur, { to: q, rx: -Math.PI / 2, at: [x * .31, .1, z * .32] }); spin.push(mesh(rb(.38, .008, .025, .003), IRON, { to: q, at: [x * .31, .105, z * .32] })); mesh(new T.SphereGeometry(.014, 8, 6), z > 0 ? lit : (GEAR.red ??= glow('#ff3b30', 2.4)), { to: q, at: [x * .31, .015, z * .32] }); } p.gear.bots.push({ q, n, spin }); return q; };
  const { lL, lR } = p.m, make = {
    2: () => pair.map((a) => { const q = group(a.low, 0, -.34, 0); mesh(rb(.16, .2, .18, .06), IRON, { to: q, cast: true }); mesh(new T.TorusGeometry(.083, .011, 8, 24), lit, { to: q, rx: Math.PI / 2, at: [0, .1, 0] }); return q; }),
    3: () => pair.map((a, i) => { const q = group(a, (i ? 1 : -1) * .035, .025, 0), s = mesh(new T.SphereGeometry(.175, 24, 14, 0, 6.284, 0, 1.45), IRON, { to: q, cast: true }); s.scale.set(1, .85, 1.05); s.rotation.z = (i ? -1 : 1) * .5; const l = mesh(new T.TorusGeometry(.165, .009, 8, 32), lit, { to: q, rx: Math.PI / 2, at: [(i ? 1 : -1) * .035, .012, 0] }); l.rotation.y = (i ? -1 : 1) * .5; return q; }),
    4: () => [lL, lR].map((l) => { const q = group(l.foot, 0, -.068, .09); mesh(rb(.196, .02, .462, .009), lit, { to: q }); return q; }),
    6: () => { const q = group(body, 0, .36, -.3); mesh(rb(.3, .4, .13, .05), IRON, { to: q, cast: true }); for (const x of [-.13, .13]) { mesh(new T.CapsuleGeometry(.085, .28, 6, 18), PALE, { to: q, cast: true, at: [x, .02, -.07] }); mesh(tube(.06, .095, .12), IRON, { to: q, cast: true, at: [x, -.26, -.07] }); const f = mesh(new T.ConeGeometry(.055, .42, 14), lit, { to: q, at: [x, -.52, -.07] }); f.rotation.x = Math.PI; p.gear.jets.push(f); } return [q]; },
    8: () => [lL, lR].map((l) => { const q = group(l.low, 0, -.22, .035); const s = mesh(new T.CylinderGeometry(.118, .082, .36, 20, 1, true, -1.2, 2.4), GEAR.plate ??= M('#dfe6ff', { metalness: .5, roughness: .25, side: T.DoubleSide }), { to: q, cast: true }); s.position.z = -.02; return q; }),
    10: () => { p.m.gild(); return []; },
  };
  for (const [n] of UNLOCKS) { if (n > lv || p.gear.on[n]) continue; const parts = (make[n] ?? (() => [bot(p.gear.bots.length)]))(); p.gear.on[n] = parts; if (!quietly && was < tier) parts.forEach((q) => { q.scale.setScalar(.01); over(480, (k) => q.scale.setScalar(Math.max(.01, 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2))); }); }
};
const gearUp = (dt) => { for (const p of people) { const e = p.gear; if (!e) continue; const t = now / 1000 + p.t; for (const b of e.bots) { const a = b.n * 2.4 + 1.1; b.q.position.set(Math.sin(a) * (1.35 + (b.n % 3) * .3), 2.45 + (b.n % 2) * .55 + Math.sin(t * 2.2 + b.n * 1.7) * .13, Math.cos(a) * .7 - .2); b.q.rotation.set(.16, 0, Math.sin(t * 1.7 + b.n) * .1); for (const r2 of b.spin) r2.rotation.y += dt * 46; } for (const f of e.jets) f.scale.y = .8 + Math.random() * .5; for (const u of e.guns) { u.kick *= Math.exp(-dt * 11); if (u.z !== null) u.q.position.z = u.z - u.kick * .3 * u.k; } } };
let you = null, idle = false, scene = 0, started = false, focus = null, me = { signedIn: false, login: '' }, sofar = {};
/** Every move so far, and what everybody has earned from them. */
let moves = [], got = {}, had = {}, goals = [], won = {}, tallied = 0; const mine = () => got[me.login] ?? 0, LASTS = ENDS + (three ? 0 : 24 * 3600e3);
const heldSince = () => Math.max(0, Math.min(Date.now(), LASTS) - Date.parse(now2().at));
const tally = () => { tallied = performance.now(); had = plus(pastHeld, holding(R2.map((e) => ({ who: e.who, at: Date.parse(e.at) })), Math.min(Date.now(), LASTS))); got = pointsOf([...past, ...(moves.length ? moves : R2.map((e) => ({ who: e.who, kind: e.how === 'robbery' ? 'robbery' : 'crown' })))], had); goals = dailies(entries, Date.now(), ENDS); won = dailyPoints(goals); got = plus(got, won); };
/** As the story goes along, people pick up the gear they had by then. */
const credit = (n, kind) => { if (!n || !kind) return; sofar[n] = (sofar[n] ?? 0) + POINTS[kind]; const p = who(n); if (p) kit(p, levelOf(sofar[n])); };
const now2 = () => R2.at(-1), waiting2 = () => !!now2().fixBy;
// Everybody else who has the arena open right now. `queue` is whose bricks are about to land.
let crowd = [], here = 0, sending = false, gone = {}, heard = 0; const guests = new Set(), MOST = phone ? 7 : 12;
const seenSoFar = () => R2.length * 2 + (waiting2() ? 0 : 1);
/** Says hello, and hears who else is here. */
const settleUp = async () => {
  if (sending || !R2.length) return false;
  sending = true; const id = now2().id, t = await hello(id, 0, seenSoFar()); sending = false;
  if (!t || id !== now2().id) return false;
  here = t.here; crowd = t.players.filter((p) => p.login !== me.login); $('here').hidden = false; $('hn').textContent = here < 2 ? 'Just you right now' : `${num(here)} watching now`;
  if (idle) mingle();
  if (t.seen > seenSoFar() && performance.now() - heard > 45_000) { heard = performance.now(); catchUp(true); }
  return true;
};
/** Whoever has just arrived joins at the back, warming up, and whoever has left drops away. */
const mingle = async (quietly) => {
  const want = crowd.slice(0, MOST).map((p) => p.login), token = run;
  for (const n of [...guests]) { if (want.includes(n)) { gone[n] = 0; continue; } gone[n] = (gone[n] ?? 0) + 1; const p = who(n); if (gone[n] < 3) continue; guests.delete(n); if (p && !p.racing && p !== you) { p.busyBody = true; leap(p, p.pos.clone().add(V(0, 0, -16)), 1600, 0, 0, (k) => k * k).then(() => { S.remove(p.m.g); p.tag.remove(); const k = people.indexOf(p); if (k >= 0) people.splice(k, 1); lineUp(); }); } }
  const fresh = want.filter((n) => !guests.has(n)); if (!fresh.length) return;
  fresh.forEach((n) => guests.add(n)); await faces(fresh); if (token !== run) { if (!idle) fresh.forEach((n) => guests.delete(n)); return; }
  fresh.forEach((n) => { gone[n] = 0; if (who(n)) return; const p = add(n); kit(p, levelOf(got[n] ?? 0), true); p.pos.set(0, 0, -24); p.push = 1; }); lineUp(costs, holder?.login); if (quietly) { for (const n of fresh) { const p = who(n); if (!p.racing) p.pos.copy(p.home); } return; }
  hype = Math.max(hype, .8); sfx.dash(); const n = fresh[0]; joined = now; say(n, fresh.length > 1 ? `${n} and ${fresh.length - 1} more joined` : `${n} is here`, who(n).racing ? `${nth(raceNow().findIndex((r) => r.n === n) + 1)} in the race.` : 'Warming up at the back.');
};
let joined = -1e9;
const down = () => { idle = false; document.body.classList.remove('ready', 'idle', 'story'); speed = 1; $('skip').textContent = 'Skip to now'; often = 0; tick = null; focus = null; };
/** The real judge, for trying a move by hand. It only loads when somebody does. */
let judge = null; const askJudge = (tx) => new Promise((ok) => { const id = now2().id; if (judge?.id !== id) { judge?.w.terminate(); try { judge = { id, w: new Worker(window.ATTACKER) }; judge.w.postMessage({ start: [now2().hex, OURS.hex] }); } catch { ok({ no: 'This browser can’t run the judge.' }); return; } } judge.w.onmessage = ({ data }) => ok(data.said); judge.w.onerror = (e) => { e.preventDefault(); ok({ no: 'This browser can’t run the judge.' }); }; judge.w.postMessage({ tx }); setTimeout(() => ok({ no: 'The judge is still loading. Try again in a moment.' }), 12000); });
const small = (t) => t.replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase()), nextOf = (lv) => UNLOCKS.find(([n]) => n > lv), myName = () => me.login || 'You', champ = () => now2().who, mineIsUp = () => champ() === me.login;
const count = (l, one, many = `${one}s`) => (l.length ? `${l.length} ${l.length === 1 ? one : many}` : '');
/** What somebody has done to get where they are. */
const record = (n) => { const all = [...past, ...moves].filter((m) => m.who === n), of = (...k) => all.filter((m) => k.includes(m.kind)); return [count(of('crown', 'fix'), 'crown'), count(of('robbery'), 'break-in'), count(of('safe', 'unsafe', 'held'), 'near miss', 'near misses'), count(of('find'), 'bug found', 'bugs found'), count(Array(won[n] / DAILY || 0), 'daily goal'), hours(had[n]) ? `${hours(had[n])} hour${hours(had[n]) === 1 ? '' : 's'} on the crown` : ''].filter(Boolean).join(', '); };
const clockOf = (ms) => { const q = Math.floor(ms / 60e3), h = Math.floor(q / 60), d = Math.floor(h / 24); return d ? `${d}d ${h % 24}h` : h ? `${h}h ${q % 60}m` : `${q}m`; };
/** Somebody's numbers, all from GitHub. */
const statsOf = (n) => { const all = [...past, ...moves].filter((m) => m.who === n), of = (...k) => all.filter((m) => k.includes(m.kind)).length, best = (three ? moves.filter((m) => m.who === n) : all).filter((m) => m.cost).sort((a, b) => a.cost - b.cost)[0]; return { crowns: of('crown', 'fix'), robberies: of('robbery'), misses: of('safe', 'unsafe', 'held'), hours: hours(had[n]), best: best?.cost ?? 0 }; };
const nth = (n) => `${n}${['th', 'st', 'nd', 'rd'][(n % 100 >> 3 ^ 1) && n % 10] || 'th'}`, tiles = (el, list) => { const key = list.join('|'); if (el.dataset.key === key) return; el.dataset.key = key; el.replaceChildren(...list.map(([v, l]) => { const d = document.createElement('div'), b = document.createElement('b'), t = document.createElement('span'); b.textContent = v; t.textContent = l; d.append(b, t); return d; })); };
const DID = { crown: three ? 'took a crown' : 'took the lead', fix: 'fixed it and kept the crown', robbery: 'robbed the crown', safe: three ? 'posted one that works' : 'posted a safe one', unsafe: three ? 'hit a hurdle' : 'wasn’t safe', find: 'found a bug', held: 'tried a robbery and missed' }, brief = (ms) => { const q = Math.max(0, Math.floor(ms / 60e3)); return q < 1 ? 'just now' : q < 60 ? `${q}m ago` : q < 48 * 60 ? `${Math.floor(q / 60)}h ago` : `${Math.floor(q / 1440)}d ago`; };
/** The race right now: whoever has the crown, then everybody else with a safe contract, cheapest first. */
const raceNow = (t = Date.now()) => { const then2 = R2.filter((e) => Date.parse(e.at) <= t), c = fieldAt(t), top1 = then2.at(-1)?.who, o = Object.keys(c).filter((n) => n !== top1).sort((a, b) => c[a] - c[b]).map((n) => ({ n, cost: c[n] })); return top1 ? [{ n: top1, cost: then2.length === R2.length && waiting2() ? 0 : then2.at(-1).cost }, ...o] : o; };
/** What takes the lead, and how far off everybody's cheapest is, the closest first. Nothing until there's a contract to beat. */
const chaseNow = () => {
  const c = now2(); if (!c || waiting2() || Date.now() > ENDS) return null;
  const need = three ? c.cost - 1 : Math.floor(c.cost * .99), best = three ? fieldAt(Date.now()) : {}; if (!three) for (const e of entries) if (!e.down) best[e.who] = Math.min(best[e.who] ?? Infinity, e.cost);
  return { need, list: Object.keys(best).map((n) => ({ n, cost: best[n], gap: best[n] - need })).filter((x) => x.gap > 0).sort((a, b) => a.gap - b.gap) };
};
/** Somebody you can see through: the contract that takes the lead, out in front, and your own last best, behind you. */
const crowdT = ground0.crowdU.t, spectre = (key2, like, tint, label2, home) => {
  pix[key2] = pix[like] ?? made(like); COL[key2] = COL[like] ?? [tint, tint]; const p = add(key2, { label: label2, ghost: (back) => p.home.copy(home(back)) }), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(tint) }, t: crowdT }, vertexShader: 'varying float f,y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y;vec4 v=viewMatrix*w;f=1.-clamp(abs(dot(normalize(normalMatrix*normal),normalize(-v.xyz))),0.,1.);gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform vec3 c;uniform float t;varying float f,y;void main(){float l=.72+.28*sin(y*70.-t*5.);gl_FragColor=vec4(c*(pow(clamp(f,.0001,1.),2.2)*.8+.03)*l,1.);}' });
  p.m.g.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; if (o === p.m.hm) o.visible = false; } }); p.tag.style.color = tint; p.show = true; p.ghost(0); p.pos.copy(p.home); return p;
};
const haunt = () => {
  const c = chaseNow(); if (!c) return; const top1 = holder; if (top1 && !three) spectre('~lead', '~lead', '#ffd66b', `${num(c.need)} takes it`, () => V(3.1, 0, 1.1));
  const mine2 = entries.filter((e) => e.who === me.login && me.login && !e.down).map((e) => e.cost), now3 = Math.min(...mine2), old = Math.min(...mine2.filter((x) => x > now3)); if (you && Number.isFinite(old)) spectre('~you', me.login, '#ff9dbb', `Your last, ${gapOf(old - now3)}`, () => you.home.clone().add(V(you.home.x > 0 ? 1.1 : -1.1, 0, -2.3)));
};
/** How close second place is. They can be cheaper and still behind, because the lead has to be beaten by 1%. */
const rival = (r, c) => (r.cost < c.cost && !three ? `${num(r.cost - Math.floor(c.cost * .99))} short of taking it` : `${num(r.cost - c.cost)} behind`);
/** How long until it's over. Entries close first, then there's a day of robberies. */
const finish = () => { const t = Date.now(), ends = ENDS, d3 = three && nextDrop(t); if (d3) return `All eight open in ${clockOf(d3 - t)}`; return t < ends ? `Finish line in ${clockOf(ends - t)}` : t < LASTS ? `Entries closed. Robberies for ${clockOf(LASTS - t)}` : 'It’s over'; };
/** The whole race on one line: everybody by how far they have to go, the post they have to reach, and whoever leads past it. */
// Challenge 3's is a plain leaderboard: the first few, and always you.
const ranks = () => {
  $('fin').textContent = finish(); const box = $('ranks'), all = raceNow().filter((r) => r.n !== PACER), W = box.clientWidth; if (!W) return;
  const held = {}, done = {}; for (const e of Object.values(game.crowns)) if (e) held[e.login] = (held[e.login] ?? 0) + 1; for (const l of game.levels) for (const n of new Set(game.entries.filter((e) => e.id === l.id).map((e) => e.login))) done[n] = (done[n] ?? 0) + 1;
  const fits = Math.max(3, Math.min(6, Math.floor(W / 72))), self = all.findIndex((r) => r.n === me.login), list = all.slice(0, fits).map((r, i) => ({ ...r, i })); if (self >= fits) list[fits - 1] = { ...all[self], i: self }; else if (self < 0) { if (list.length === fits) list.pop(); list.push({ n: myName(), i: -1 }); }
  const key = JSON.stringify([list.map((r) => [r.n, r.cost, held[r.n], done[r.n], !!pix[r.n]]), me.login]); if (ranks.key === key) return; ranks.key = key;
  box.replaceChildren(...list.map((r) => {
    const d = document.createElement('li'), f = document.createElement('i'), p = document.createElement('img'), k = document.createElement('u'), n = document.createElement('b'), t = document.createElement('span'), h = document.createElement('em'), c = held[r.n] ?? 0, out = r.i < 0;
    d.className = `${r.i === 0 ? 'top' : ''} ${out || r.n === me.login ? 'me' : ''} ${out ? 'out' : ''}`; p.alt = ''; p.src = (pix[r.n] ??= made(r.n)).toDataURL(); f.append(p); if (!out) { k.textContent = r.i + 1; f.append(k); }
    n.textContent = out || r.n === me.login ? 'You' : nameOf(r.n); t.textContent = out ? 'Not in yet' : num(r.cost); h.textContent = out ? '' : `${c} crown${c === 1 ? '' : 's'}`; d.append(f, n, t, h); const left = game.levels.length - (done[r.n] ?? 0); if (!out && left > 0) { const q = document.createElement('em'); q.className = 'left'; q.textContent = `${left} left`; d.append(q); } return d;
  }));
};
const spots = new Map(), line2 = () => {
  if (three) { ranks(); return; }
  const all = raceNow(), box = $('vs'), W = box.clientWidth; $('fin').textContent = finish(); if (!all.length || !W) return;
  const king = all[0], race2 = chaseNow(), base = race2?.need ?? (king.cost || (all[1]?.cost ?? 0)), key = [...all.map((r) => r.n + r.cost), base, me.login, W].join(); if (line2.key === key) return; line2.key = key;
  const STEP = 54, post = W - 72, room = post - 36, off = 30, rest = all.slice(1).map((r) => ({ ...r, gap: Math.max(0, r.cost - base) })).sort((a, b) => a.gap - b.gap), self = rest.findIndex((r) => r.n === me.login), out = self < 0 && king.n !== me.login;
  const fits = Math.max(2, Math.floor((room - off) / STEP) + (out ? 0 : 1)), kept = rest.slice(0, fits); if (self >= fits) kept[fits - 1] = rest[self];
  // The last bit is the hardest, so it gets the most room.
  const far = Math.log1p(Math.max(1, ...kept.map((r) => r.gap)) / 60), low = off + (out ? STEP + 8 : 0), xs = kept.map((r) => low + (room - low) * (1 - Math.log1p(r.gap / 60) / far));
  for (let i = 1; i < xs.length; i++) xs[i] = Math.min(xs[i], xs[i - 1] - STEP); for (let i = xs.length - 1, m = low; i >= 0; i--, m += STEP) xs[i] = Math.max(xs[i], m);
  const seen = new Set(), put = (n, x, label, chip, kind) => {
    let d = spots.get(n); seen.add(n); if (!d) { d = document.createElement('div'); const i = document.createElement('img'), b = document.createElement('b'), t = document.createElement('span'); i.alt = ''; d.append(i, b, t); d.style.left = `${off}px`; box.append(d); spots.set(n, d); void d.offsetWidth; }
    const [i, b, t] = d.children; d.className = `r ${kind}`; i.src = (pix[n] ??= made(n)).toDataURL(); b.textContent = label; t.textContent = chip; d.style.left = `${x}px`;
  };
  let flag = box.querySelector('.post'); if (!flag) { flag = document.createElement('i'); flag.className = 'post'; box.prepend(flag); } flag.style.left = `${post}px`;
  if (out) put(myName(), off, 'You', 'Not in yet', 'me out'); kept.forEach((r, i) => put(r.n, xs[i], r.n === me.login ? 'You' : nameOf(r.n), race2 ? `+${num(r.gap)}` : num(r.cost), r.n === me.login ? 'me' : '')); put(king.n, W - 30, king.n === me.login ? 'You' : nameOf(king.n), king.cost ? num(king.cost) : three ? 'Gets ready' : 'Robbed', 'king');
  for (const [n, d] of spots) if (!seen.has(n)) { d.remove(); spots.delete(n); }
};
/** The eight, on the vault and in the row at the top. `shown` holds some back while they're opening. */
const LOCK = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/><rect x="5" y="11" width="14" height="10" rx="2.500" fill="currentColor"/></svg>';
let holding8 = null;
const eights = (shown = holding8 ?? game.levels.length) => {
  if (!three) return; const box = $('eight'); if (!box.children.length) for (let i = 0; i < 8; i++) box.append(document.createElement('i')); let held = 0;
  [...box.children].forEach((el, i) => {
    const l = i < shown ? game.levels[i] : null, c = l && game.crowns[l.id]?.login, key = !l ? 'shut' : c ? `${c} ${!!pix[c]}` : 'open'; if (c) held++; sealed(i, c, key); if (el.dataset.key === key) return; el.dataset.key = key; el.className = !l ? '' : c ? (c === me.login ? 'won mine' : 'won') : 'on';
    if (c) { const f = document.createElement('img'), b = document.createElement('b'); f.alt = ''; f.src = (pix[c] ??= made(c)).toDataURL(); b.textContent = i + 1; el.replaceChildren(f, b); } else if (l) el.textContent = i + 1; else el.innerHTML = LOCK;
  });
  box.setAttribute('aria-label', !shown ? 'Eight contracts, locked for now. Show more info.' : `Eight contracts, ${held} with a crown. Show more info.`);
};
/** Who's in front, and the contract that put them there. */
const leader = () => {
  const c = now2(), up = mineIsUp(), won = Date.now() > LASTS, robbed = waiting2(), el = $('lead'), a = robbed ? `${up ? 'You' : c.who} just robbed the crown` : `${up ? 'Your' : `${c.who}’s`} Cardano contract ${won ? 'won at' : 'leads at'} ₳${(c.cost / 1e6).toFixed(6)}`, b = robbed ? `No contract yet. ${up ? 'You have' : 'They have'} until ${clock12(c.fixBy)}. ` : '', key = a + b + c.url; if (el.dataset.key === key) return; el.dataset.key = key;
  if (three) { el.dataset.key = key; const soon = !game.levels.length, k3 = game.levels.length; el.firstChild.textContent = soon ? 'Write it in any language' : c.who === PACER ? `Nobody has beaten ours yet` : `Lowest total for all ${k3} wins. Any not done count at full price`; el.lastChild.textContent = ''; el.removeAttribute('href'); return; }
  el.firstChild.textContent = a; el.lastChild.textContent = b; if (!robbed && c.url) { const u = document.createElement('u'); u.textContent = `See ${up ? 'your' : 'the'} contract`; el.lastChild.append(u); el.href = c.url; } else el.removeAttribute('href');
};
/** The scoreboard: what it takes, how you're doing (or whoever you've tapped), and what happened last. */
const card = () => {
  if (performance.now() - tallied > 15_000) { const was = got[champ()]; tally(); if (started && got[champ()] > was && holder) { number(`+${got[champ()] - was}`, holder.pos.clone().add(V(0, 3.4, 0))); sfx.crown(); kit(holder, levelOf(got[champ()])); } }
  line2(); eights(); document.body.classList.toggle('notice', started && now - noticed < 5200);
  leader(); const c = now2(), up = mineIsUp(), all = raceNow(), k = all.findIndex((r) => r.n === me.login), closed = Date.now() > ENDS, lastOne = all.at(-1);
  const race2 = chaseNow(), first = race2?.list.find((x) => x.n !== c.who), mine3 = race2?.list.find((x) => x.n === me.login);
  $('goal').textContent = Date.now() > LASTS ? `${up ? 'You' : c.who} won` : waiting2() ? 'Robbed!' : up ? 'You’re in front' : closed ? 'Last robberies' : mine3 ? `${num(mine3.gap)} to go` : `Cut it to ${num(Math.floor(c.cost * .99))}`;
  if (three) $('goal').textContent = Date.now() > LASTS ? `${up ? 'You' : nameOf(c.who)} won` : !game.levels.length ? 'Opens soon' : up ? 'You’re in front' : mine3 ? `You’re ${nth(k + 1)}` : c.who === PACER ? 'Be the first' : `${nameOf(c.who)} leads`;
  const nextUp = k > 1 ? ` ${nameOf(all[k - 1].n)} is ${num(mine3.cost - all[k - 1].cost)} ahead.` : '';
  $('goalsub').textContent = waiting2() ? 'If there’s no fix, the lead goes to the cheapest one standing.' : closed ? (Date.now() < LASTS ? `No more contracts, but ${up ? 'yours' : `${c.who}’s`} can still be robbed.` : `${c.who} won, at ${num(c.cost)}.`) : up ? `You’ve led for ${clockOf(heldSince())}.${mine3 && mine3.cost < c.cost ? ` Your ${num(mine3.cost)} is so close to a new best.` : ''}` : mine3 ? `${mine3.gap <= race2.need * .01 ? 'So close. ' : ''}You’re ${nth(k + 1)}.${nextUp || ` ${first.n === me.login ? 'You’re the closest challenger' : `${first.n} is the closest challenger`}.`}` : first ? `${first.n} is so close. ${all.length > 1 ? `Or start small: under ${num(lastOne.cost)} beats ${lastOne.n}.` : ''}` : `Any safe one under ${num(OURS.cost)} gets you racing.`;
  if (three) $('goalsub').textContent = !game.levels.length ? 'Eight Cardano smart contracts, all opening together. Get your language working on the warm-up first.' : Date.now() > LASTS ? 'Thank you for playing.' : up ? `You’ve led for ${clockOf(heldSince())}.` : mine3 ? `${num(mine3.gap)} more off your total puts you in front.${nextUp}` : 'One contract that beats ours puts you in the race. Any you haven’t done yet count at our price.';
  const n = focus?.login ?? myName(), key = n === 'You' ? '' : n, b = got[key] ?? 0, lv = levelOf(b), from = LEVEL(lv), to = LEVEL(lv + 1), t = statsOf(key), self = n === myName(), next = nextOf(lv);
  $('lw').textContent = self ? 'You' : nameOf(n); $('lv').textContent = `Level ${lv}`; $('lg').textContent = !b ? 'One move gets you to level 2' : next ? `${num(to - b)} to level ${lv + 1}` : 'Top gear'; $('lb').style.width = `${((b - from) / (to - from)) * 100}%`;
  { const o = raceNow(), k = o.findIndex((r) => r.n === key); tiles($('tiles'), [[k < 0 ? '–' : nth(k + 1), k < 0 ? 'not racing yet' : `of ${o.length}`], [num(t.crowns), t.crowns === 1 ? 'crown' : 'crowns'], t.robberies ? [num(t.robberies), t.robberies === 1 ? 'robbery' : 'robberies'] : [num(t.misses), t.misses === 1 ? 'other try' : 'other tries'], [`${num(t.hours)}h`, 'on the crown'], [t.best ? num(t.best) : '–', 'best']]); }
  const last = moves.slice(-1), day = goals.at(-1), you2 = (x) => (x === me.login ? 'You' : x), goal = (g, t) => (g ? `${you2(g.who)}, ${t(g)}` : `nobody yet, +${DAILY}`); $('feed').hidden = false;
  tiles($('feed'), [...(day && !day.done ? [['Today’s biggest jump', goal(day.jump, (g) => `−${num(g.by)}`)], ['Today’s best newcomer', goal(day.fresh, (g) => num(g.cost))]] : []), ...last.map((m) => [`${m.who === me.login ? 'You' : m.who} ${DID[m.kind] ?? ''}${m.cost && m.kind !== 'robbery' ? `, ${num(m.cost)}` : ''}`, brief(Date.now() - Date.parse(m.at))])]);
  if (three) tiles($('feed'), [...game.levels.map((l) => { const e = game.crowns[l.id]; return [l.name, e ? `${you2(e.login)}, ${num(e.cost)}${e.lang ? ` in ${e.lang}` : ''}` : `beat ${num(l.par)}`]; }), ...clansOf(game, game.entries).slice(0, 3).map((x, i) => [`${nth(i + 1)} clan: ${x.name}`, num(x.total)]), ...(game.firsts.length ? [['Languages', game.firsts.length > 3 ? `${game.firsts.length} so far` : game.firsts.map((f) => f.lang).join(', ')]] : [])]);
  // Your card if you're in it, and the leader's if you aren't.
  if (three) {
    const mine = game.entries.some((e) => e.login === me.login), who = mine ? me.login : c.who === PACER ? null : c.who, at3 = all.findIndex((r) => r.n === me.login), n3 = Object.values(game.crowns).filter((e) => e?.login === who).length, crowns3 = n3 ? ` with ${n3} of the ${game.levels.length} crowns` : '';
    const words = !who ? 'Eight Cardano smart contracts, in any language. The cheapest wins.' : mine ? (up ? `I'm leading the Gigsy race${crowns3}. Eight Cardano smart contracts, any language. Catch me.` : `I'm ${nth(at3 + 1)} in the Gigsy race${crowns3}. Eight Cardano smart contracts, any language. Come and beat me.`) : `${who} leads the Gigsy race${crowns3}. Eight Cardano smart contracts, any language. Who can beat that?`;
    $('brag').hidden = !game.levels.length; const to = `https://x.com/intent/post?text=${encodeURIComponent(words)}&url=${encodeURIComponent(`https://gigsy-demo.vercel.app${who ? `/win/${who}` : '/challenges'}`)}`; if ($('brag').getAttribute('href') !== to) $('brag').href = to;
  }
  const ask = invited(); $('join').textContent = three ? 'Write one' : 'Make it cheaper'; { const mark = champ(), off = up || waiting2() || Date.now() > LASTS; $('rob').hidden = off; if (three) { $('rob').hidden = Date.now() > LASTS; $('rob').textContent = 'Clans'; } else $('rob').textContent = `Rob ${String(mark).length > 10 ? 'the leader' : mark}`; } $('ai').hidden = !ask;
  committed(); if (ask) { const since = moves.filter((m) => m.who === me.login && Date.parse(m.at) > ask.at).at(-1); $('ait').textContent = since ? `Your AI’s last move: ${DID[since.kind]}, ${brief(Date.now() - Date.parse(since.at))}` : me.login ? `Waiting for ${ask.ai} to post its first move` : `Waiting for ${ask.ai}. Sign in, so its moves count as yours`; $('ai').classList.toggle('in', !!since); }
};
/** Whether they've taken an invite. The arena can't see their AI, only what it posts. */
const ASKED = 'gigsy-arena:invited', invited = () => (invited.v !== undefined ? invited.v : (invited.v = (() => { try { return JSON.parse(localStorage.getItem(ASKED) ?? 'null'); } catch { return null; } })())), took = () => { invited.v = { at: invited()?.at ?? Date.now(), ai: AIS[ai] }; try { localStorage.setItem(ASKED, JSON.stringify(invited.v)); } catch { /* until they leave */ } };
/** They're in. Their fighter lands, and then the whole story plays, from the first contract to now. */
const start = async () => { if (started) return; started = true; checkCommits(); document.body.classList.remove('ready'); badge(); size(); const from = before, watch = await since(from); if (watch) await missed(from.at); else await welcome(); show(); };
let commit = null, commitsFor = '';
/** Your last commit, on your own screen. A new one while you're playing gets you a burst of speed, and nothing else. */
const committed = () => { const c = commit && Date.now() - Date.parse(commit.at) < 7 * 864e5 ? commit : null; $('cm').hidden = !c; if (c) { $('cmt').textContent = c.text; $('cmr').textContent = `${c.repo}, ${brief(Date.now() - Date.parse(c.at))}`; } };
const checkCommits = async () => {
  if (!started || !me.login || document.hidden) return; const n = me.login, list = await readCommits(n); if (!list || n !== me.login) return;
  if (commitsFor !== n) { commitsFor = n; commit = list[0] ?? null; committed(); return; }
  const fresh = list[0]; if (!fresh || fresh.sha === commit?.sha || Date.parse(fresh.at) <= Date.parse(commit?.at ?? 0)) return;
  commit = fresh; committed(); if (!idle || !you || !$('since').hidden) return;
  you.push = 1; you.trail = 1; wait(1400).then(() => { if (you) you.trail = 0; }); number('COMMIT', you.pos.clone().add(V(0, 3, 0)), '#7ff0b0'); burst(chest(you), 30, ['#7ff0b0', WHITE], 6); sfx.dash(); hype = Math.max(hype, .6); say(n, 'You just committed', fresh.text);
};
/** When they were last here, as who, and with what. */
const LAST = 'gigsy-arena:last', AWAY = 20 * 60e3, lastTime = () => { try { return JSON.parse(localStorage.getItem(LAST) ?? 'null'); } catch { return null; } }, before = lastTime(), leaving = () => { if (started && $('since').hidden) try { localStorage.setItem(LAST, JSON.stringify({ at: Date.now(), login: me.login, points: mine() })); } catch { /* fine without */ } };
const after = (t) => story().filter((x) => Date.parse(x.at) > t);
/** Everything after a moment, played as a race. */
const missed = async (t) => { await replay2(story().length - after(t).length); if (idle) return; shot = front; await wait(900); podium(); };
/** "Since you last played": what changed while they were away. Says true if they want to watch it. */
const since = async (from) => {
  if (!from?.at || Date.now() - from.at < AWAY || !R2.length) return false;
  const list = after(from.at), self = from.login === me.login && me.login, was = raceNow(from.at), all = raceNow(), k0 = was.findIndex((x) => x.n === self) + 1, k1 = all.findIndex((x) => x.n === self) + 1, king = was[0]?.n, c = now2(), up = self ? mine() - from.points : 0, call = (n) => (n === me.login ? 'You' : nameOf(n));
  const ahead = self && k0 && k1 > k0 ? all.slice(0, k1 - 1).filter((x) => was.findIndex((y) => y.n === x.n) + 1 > k0 || !was.some((y) => y.n === x.n)).map((x) => x.n) : [];
  $('sh').textContent = self && k0 && k1 ? (k1 > k0 ? `You dropped to ${nth(k1)}` : k1 < k0 ? `You’re up to ${nth(k1)}` : k1 === 1 ? 'You’re still in front' : `You’re still ${nth(k1)}`) : list.length ? `${list.length} new move${list.length === 1 ? '' : 's'}` : 'You’ve missed nothing';
  $('sw').textContent = `Since you last played, ${brief(Date.now() - from.at)}`;
  $('sp').textContent = [ahead.length ? `${ahead.join(' and ')} went past you.` : '', king && king !== c.who ? `${call(c.who)} took the lead from ${king === me.login ? 'you' : nameOf(king)}.` : c.who === me.login ? `You’ve led for ${clockOf(heldSince())}.` : `${nameOf(c.who)} still has the lead, ${clockOf(heldSince())} now.`, up > 0 ? `You earned ${up} point${up === 1 ? '' : 's'}.` : ''].filter(Boolean).join(' ');
  tiles($('sl'), list.slice(-4).reverse().map((x) => { const e = x.m ?? R2[x.i], kind = x.m?.kind ?? (e.how === 'robbery' ? 'robbery' : 'crown'); return [`${call(e.who)} ${DID[kind]}${e.cost && kind !== 'robbery' ? `, ${num(e.cost)}` : ''}`, brief(Date.now() - Date.parse(e.at))]; })); $('sl').hidden = !list.length;
  const next = k1 > 1 ? all[k1 - 2] : null, gap2 = chaseNow()?.list.find((x) => x.n === self); $('sn').textContent = k1 === 1 ? (all[1] ? `${nameOf(all[1].n)} is ${rival(all[1], c)}.` : '') : next ? k1 === 2 && gap2 ? `${num(gap2.gap)} more and the crown’s yours.` : `Get under ${num(next.cost)} to pass ${nameOf(next.n)}.` : ''; $('sn').hidden = !$('sn').textContent;
  $('watchit').hidden = !list.length; $('carry').textContent = list.length ? 'Straight to the race' : 'Back to the race'; $('carry').classList.toggle('main', !list.length); $('since').hidden = false; $('sinceIn').focus({ preventScroll: true }); sfx.crown();
  const watch = await new Promise((ok) => { $('watchit').onclick = () => ok(true); $('carry').onclick = () => ok(false); $('since').onclick = (e) => { if (e.target === $('since')) ok(false); }; });
  $('since').hidden = true; leaving(); return watch;
};
/** They left it open, and they've come back to it. */
const comeBack = async () => {
  if (busy || !$('since').hidden) return; busy = true; const from = lastTime();
  try { const [{ reigns, field, game: g2 }, fresh] = await Promise.all([readRound(true), readMoves(true).catch(() => moves)]); if (reigns.length >= R2.length) { if (g2) game = g2; await faces([...reigns, ...field, ...fresh].map((e) => e.who)); R2 = reigns; entries = field; moves = fresh; tally(); } } catch { /* with what we had */ } finally { busy = false; }
  podium(); if (await since(from)) missed(from.at);
};
// The recap plays once, at a good pace, and can be skipped at any point. After that they're in the game.
const SEEN = 'gigsy-arena:recapped', recapped = () => { try { localStorage.setItem(SEEN, '1'); } catch { /* it'll play again next time */ } }, label = (t) => { $('lab').textContent = t; };
const show = async () => {
  let old = false; try { old = !!localStorage.getItem(SEEN); } catch { /* play it */ }
  if (!old && !show.done) { show.done = true; await stay(3200); await tellAll(); }
};
const tellAll = async () => { speed = PACE; if (three && !story().length) { recapped(); podium(); return; } if (!three) { await replay1(); if (idle) return; } await replay2(0); if (idle) return; shot = front; await wait(1200); recapped(); podium(); };
const PACE = 1.3;
$('skip').onclick = () => { if (idle) { focus = null; tellAll(); } else { recapped(); podium(); banner('IN THE RACE', SUN); sfx.crown(); hype = 1.2; } };
/** Waits here for a while. Longer if they're looking round. */
const stay = async (ms) => { let until = now + ms; stay.more = (n) => { until = Math.max(until, now + n); }; while (now < until) await wait(400); };
/** Round 2 so far, in order: everyone who took the crown, and everyone who had a go. */
const story = () => [...R2.map((e, i) => ({ at: e.at, i, key: `${e.who} ${e.at} ${e.id}` })).slice(three ? 1 : 0), ...moves.filter((m) => (three ? m.kind !== 'find' && !m.leads : ['safe', 'unsafe', 'held'].includes(m.kind))).map((m) => ({ at: m.at, m, key: m.n }))].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
/*REPLAY*/
/** The cameras for watching: from the front, from above, up close, and over your own shoulder. */
const orbit = (t) => { if (focus && people.includes(focus)) return portrait(focus)(t); if (you && you !== holder && scene === 3) return behind(you)(t); if (you && scene === 4) return portrait(you)(t); if (scene === 2) return beside(lead2p())(t); if (scene === 1) return above(t); return front(t); };
const lead2p = () => holder ?? people[0], ORDER = [0, 3, 1, 2, 0, 4];
/** They run on from the back. */
const welcome = async () => {
  landed = false; place(); const lv = levelOf(mine()), n = me.login, k = raceNow().findIndex((r) => r.n === n) + 1; banner(n ? (n.length > 11 ? 'WELCOME' : n.toUpperCase()) : 'YOU’RE IN', '#FF9DBB'); say(myName(), n ? `You’re in, ${n}` : 'You’re in', k ? `${nth(k)} in the race, at level ${lv}.` : 'You start at the back. One good contract moves you up.'); sfx.roar(); hype = 1.5;
  lineUp(costs, holder?.login); kit(you, lv, true); you.pos.copy(you.home).z -= 9; you.push = 1; pose(you, 'cheer'); shot = portrait(you); sfx.dash(); await wait(2200); pose(you, 'run'); scene = 3; shot = orbit; await wait(1600);
};
/** Where it all stands right now. */
const podium = () => {
  settle(R2.length, Date.now()); const c = now2(); idle = true; lineUp(costs, c.who, true); for (const p of people) { p.show = true; kit(p, levelOf(got[p.login] ?? 0), true); }
  run++; jobs = []; guests.clear(); document.body.classList.add('idle'); $('skip').textContent = 'From the start'; mingle(true); haunt(); status('');
  scene = 0; shot = orbit; document.body.classList.toggle('ready', !started); const all = raceNow(), over2 = Date.now() > LASTS;
  $('gt').textContent = over2 ? `${c.who} won` : mineIsUp() ? 'You’re in front' : 'The race is on'; $('gp').textContent = over2 ? `The cheapest contract still standing, at ${num(c.cost)} lovelace a payout.` : waiting2() ? `${c.who} has just robbed the leader. New contract by ${clock12(c.fixBy)}.` : `The cheaper your Cardano smart contract, the further ahead you run. ${mineIsUp() ? 'You lead' : `${c.who} leads`}${all[1] ? `, and ${all[1].n === me.login ? 'you’re' : `${all[1].n} is`} ${rival(all[1], c)}` : ''}.`; if (three) { const L = game.levels, d3 = nextDrop(); $('gt').textContent = over2 ? `${nameOf(c.who)} won` : !L.length ? 'Write it in anything' : mineIsUp() ? 'You’re in front' : 'The race is on'; $('gp').textContent = over2 ? `The lowest total for all ${L.length} contracts, at ${num(c.cost)} lovelace.` : !L.length ? `Eight Cardano smart contracts. Write them in any language, and make them cheaper than everyone else’s. ${d3 ? `They all open ${dayOf(d3)} at ${clock12(d3)}.` : 'They’re opening now.'}` : `Eight Cardano smart contracts, in any language. The cheaper yours are, the further ahead you run.${c.who === PACER ? ' Nobody has beaten ours yet.' : ` ${mineIsUp() ? 'You lead' : `${c.who} leads`}.`}`; } badge(); noticed = -1e9; card(); size(); if (news) { $('gp').textContent = news; $('ns').textContent = news; news = ''; }
  let clockS = now, turn = 0, next = now + 2500;
  tick = () => { if (!idle) return; if (now > next) { next = now + rnd(3000, 6500); const p = pick(people.filter((q) => !q.ghost && !q.busyBody && q.pose === 'run')); if (p) { if (Math.random() < .5) { pose(p, 'cheer'); wait(900).then(() => { if (p.pose === 'cheer') pose(p, 'run'); }); } else p.push = Math.max(p.push, .5); } }
    if (now - clockS > 7500) { clockS = now; scene = ORDER[++turn % ORDER.length]; if (!you && scene > 2) scene = 0; } card(); };
};
// Drag to look round. Tap a racer to see what they've done.
{ const c = $('c'); c.onpointerdown = (e) => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; c.setPointerCapture(e.pointerId); };
  c.onpointermove = (e) => { if (!drag) return; yaw -= (e.clientX - drag.x) * .007; tip = clamp(tip + (e.clientY - drag.y) * .02, -4, 8); drag.x = e.clientX; drag.y = e.clientY; turnedAt = performance.now(); stay.more?.(6000); };
  c.onpointercancel = () => { drag = null; };
  c.onpointerup = (e) => { const d = drag; drag = null; if (!d || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 9 || !idle || !started) return; if (focus) { focus = null; return; }
    let best = null, near = phone ? 62 : 70; for (const p of people) { if (p.ghost) continue; tmp.copy(p.pos).add(V(0, 1.5, 0)).project(cam); const l = Math.hypot((tmp.x + 1) / 2 * innerWidth - e.clientX, (1 - tmp.y) / 2 * innerHeight - e.clientY); if (tmp.z < 1 && l < near) { near = l; best = p; } }
    if (!best) return; focus = best; yaw = tip = 0; stay.more?.(7000); pose(best, 'cheer'); wait(1200).then(() => { if (best.pose === 'cheer') pose(best, 'run'); }); sfx.crown();
    noticed = -1e9; const token = run; wait(9000).then(() => { if (token === run && focus === best) focus = null; }); }; }
setInterval(leaving, 20_000); setInterval(checkCommits, 60_000); addEventListener('pagehide', leaving);
document.addEventListener('visibilitychange', () => { if (document.hidden) leaving(); else { settleUp(); if (started && lastTime()?.at < Date.now() - AWAY) comeBack(); else catchUp(); } });
// ------------------------------------------------------------------ controls
let round = 2;
const mode = (n) => { $('who').hidden = true; $('note').hidden = false; round = n; delete $('pn').dataset.n; $('gate').hidden = $('join').hidden = n !== 2; if (n !== 2) $('rob').hidden = true; $('note').textContent = n === 2 ? 'Test network, no real money.' : 'Round 1, while we fetch the race. Test network, no real money.'; size(); if (n !== 2) { replay1(); return; }
  podium(); if (landed || way) start(); if (way === 'connect') $('join').onclick(); way = ''; };
// Connecting an AI, or trying a move by hand. The arena carries on behind it.
const AIS = { claude: 'Claude Code', codex: 'Codex', cursor: 'Cursor', other: 'your AI' }; let ai = 'claude';
const invite = () => { for (const b of document.querySelectorAll('#ais button')) b.setAttribute('aria-pressed', b.dataset.ai === ai); $('copy').textContent = 'Copy the invite'; $('s2').textContent = `Paste it into ${AIS[ai]}`; $('paste').textContent = phone ? 'Best on a computer. You’ll need a free GitHub account.' : 'You’ll need a free GitHub account.'; $('ln').textContent = ai === 'other' ? 'Your AI' : AIS[ai]; $('send').hidden = !(phone && navigator.share); };
$('send').onclick = () => navigator.share({ title: 'Gigsy arena', text: $('prompt').textContent }).then(took).catch(() => {});
const how = (hand) => { $('wai').hidden = hand; $('whand').hidden = !hand; $('swap').textContent = hand ? 'Connect an AI instead' : 'No AI? Try a move yourself'; $('enter').firstElementChild.scrollTop = 0; }; $('swap').onclick = () => how($('whand').hidden);
const clanSheet = () => { $('join').onclick(); $('wai').hidden = true; $('wclan').hidden = false; $('swap').hidden = true; const list = clansOf(game, game.entries), mine3 = game.clans[me.login.toLowerCase()]; $('cq').textContent = mine3 ? `You’re in ${mine3}. You can change once a day.` : 'A clan’s score is the best its members have for each contract, so a small one can beat a big one.'; const names = [...new Set([...list.map((x) => x.name), ...Object.values(game.clans)])]; $('clist').replaceChildren(...names.slice(0, 6).map((n) => { const b = document.createElement('button'), t = list.find((x) => x.name === n); b.textContent = t ? `${n}, ${num(t.total)}` : n; b.onclick = () => { $('cname').value = n; $('cname').oninput(); }; return b; })); $('cname').oninput(); };
$('cname').oninput = () => { const ok = /^[A-Za-z0-9][A-Za-z0-9 _-]{0,18}[A-Za-z0-9]$/.test($('cname').value.trim()); $('cgo').disabled = !ok; $('cgo').textContent = ok ? `Copy /clan ${$('cname').value.trim()}` : 'Pick a clan, or name a new one'; };
$('cgo').onclick = async () => { const t = `/clan ${$('cname').value.trim()}`; try { await navigator.clipboard.writeText(t); $('cgo').textContent = 'Copied. Now post it on the thread'; } catch { $('cgo').textContent = `Post ${t} on the thread`; } };
$('rob').onclick = () => { if (three) { clanSheet(); return; } $('join').onclick(); how(true); $('hh').textContent = $('rob').textContent; };
// "More info" opens the scoreboard. It stays how they left it.
const INFO = 'gigsy-arena:info', info = (on) => { document.body.classList.toggle('more', on); $('info').setAttribute('aria-expanded', on); $('il').textContent = on ? 'Less info' : 'More info'; size(); delete line2.key; if (idle && started) card(); };
$('eight').onclick = () => $('info').onclick(); $('again').onclick = () => $('skip').onclick(); $('info').onclick = () => { const on = !document.body.classList.contains('more'); info(on); try { localStorage.setItem(INFO, on ? '1' : ''); } catch { /* fine without */ } }; { let on = ''; try { on = localStorage.getItem(INFO); } catch { /* fine without */ } if (on) info(true); }
const shut = () => { $('enter').hidden = true; $('join').focus({ preventScroll: true }); };
$('join').onclick = () => { stay.more?.(20000); $('lf').src = (pix[myName()] ??= made(myName())).toDataURL(); $('lm').textContent = myName(); $('can').textContent = mineIsUp() ? 'Your AI rewrites your Cardano contract to cost even less, so it’s harder to pass.' : `Your AI rewrites ${champ()}’s Cardano smart contract so it costs less to run. You don’t need to know how.`; if (three) { $('enter').querySelector('#wai h2').textContent = 'Write it in anything'; $('can').textContent = game.levels.length ? 'Pick a language. Your AI writes the contract, tests it, and makes it cheaper. You don’t need to know how.' : 'Pick a language, and your AI gets it working on the warm-up, so you’re ready when the contracts open.'; $('swap').hidden = true; } $('wclan').hidden = true; ai = ai || 'claude'; invite(); how(false); $('enter').hidden = false; $('sheet').focus({ preventScroll: true }); };
for (const b of document.querySelectorAll('#ais button')) b.onclick = () => { ai = b.dataset.ai; invite(); };
$('enter').onclick = (e) => { if (e.target === $('enter')) shut(); }; $('close').onclick = shut;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('prompt').textContent); took(); $('copy').textContent = 'Copied'; $('paste').textContent = `Now paste it into ${AIS[ai]}. When it posts, you’ll see yourself move up in here.`; } catch { $('prompt').hidden = false; getSelection().selectAllChildren($('prompt')); took(); $('copy').textContent = 'Selected, now copy it'; } };
$('mytx').value = `{\n  "spend": [\n    { "lock": 100, "poster": "alice",\n      "do": { "award": "bob" } },\n    { "wallet": "alice", "ada": 50 }\n  ],\n  "pay": [["bob", 100]],\n  "signed": ["alice"]\n}`;
$('trytx').onclick = async () => { const out = $('said'); let tx; out.className = ''; try { tx = JSON.parse($('mytx').value); } catch { out.textContent = 'That isn’t finished JSON yet. Check the commas, quotes and brackets.'; return; } out.textContent = 'Asking the judge.'; if (waiting2()) { out.textContent = 'It has just been robbed, so there’s nothing to break until there’s a new contract.'; return; } const a = await askJudge(tx), name = now2().who; $('copytx').hidden = true; if (a.no) { out.textContent = a.no; return; } const did = a.opened ? 'let the ADA out' : 'said no'; if (a.opened === a.should) { out.textContent = `It holds. ${name}'s contract ${did}, and that’s the right answer.`; out.className = 'held'; } else { out.textContent = `ROBBED. ${name}'s contract ${did}, and it shouldn’t have. Copy this and post it before somebody else does.`; out.className = 'won'; $('copytx').hidden = false; } };
$('go').onclick = () => { if (!idle) podium(); start(); };
$('copytx').onclick = async () => { const t = `/break\n${$('mytx').value}`; try { await navigator.clipboard.writeText(t); $('copytx').textContent = 'Copied'; } catch { $('mytx').value = t; $('mytx').select(); $('copytx').textContent = 'Selected, now copy it'; } };
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!$('since').hidden) $('carry').click(); else if (!$('enter').hidden) shut(); });
addEventListener('resize', size); new ResizeObserver(() => size()).observe($('watch').firstElementChild);

// ------------------------------------------------------------------ off we go, once every face is in
const faces = (names) => Promise.all([...new Set(names)].filter((n) => n && n !== PACER && !heads[n]).map((n) => new Promise((done) => { const i = new Image(), t = setTimeout(done, 2500), end = () => { clearTimeout(t); done(); }; if (!COL[n]) made(n); i.crossOrigin = 'anonymous'; i.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true }), q = i.width * .1; x.imageSmoothingQuality = 'high'; x.fillStyle = '#14286a'; x.fillRect(0, 0, 24, 24); x.drawImage(i, q, q * .7, i.width - q * 2, i.width - q * 2, 0, 0, 24, 24); { const d = x.getImageData(0, 0, 24, 24).data; let lo = 255, hi = 0; for (let k = 0; k < d.length; k += 4) { const l = d[k] * .3 + d[k + 1] * .6 + d[k + 2] * .1; lo = Math.min(lo, l); hi = Math.max(hi, l); } if (hi - lo < 14) { end(); return; } } /* some people's picture is just black */ heads[n] = true; const big = document.createElement('canvas'); big.width = big.height = 256; const bx = big.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(i, 0, 0, 256, 256); pix[n] = big; } catch { /* they get a made-up face */ } end(); }; i.onerror = end; i.src = picture(n); })));
const sign = (r) => r.map((e) => `${e.who} ${e.at} ${e.id} ${e.fixBy}`).join(); let busy = false;
/** Looks at the thread again. Anything new happens in front of whoever is watching. */
const catchUp = async (now = false) => {
  if (busy || document.hidden) return;
  busy = true;
  try {
    const [{ reigns, field, game: g2 }, fresh] = await Promise.all([readRound(now), readMoves(now).catch(() => moves)]);
    if (reigns.length < R2.length || !reigns.length) return;
    const old = new Set(story().map((x) => x.key)), from = R2.length, till = Math.max(0, ...story().map((x) => Date.parse(x.at))), was = sign(R2), mine0 = levelOf(mine());
    await faces([...reigns, ...field, ...fresh].map((e) => e.who)); R2 = reigns; entries = field; moves = fresh; const opened = g2 ? g2.levels.filter((l) => !game.levels.some((x) => x.id === l.id)) : []; if (g2) game = g2; tally();
    const news2 = story().filter((x) => !old.has(x.key)); if (!news2.length && sign(R2) === was && !opened.length) return;
    if (round !== 2) { mode(2); return; } if (!started && !idle) return;
    if (started) if (opened.length) await drop(opened);
    if (started && from && news2.length) {
      // It happens now, whatever they were watching
      settle(from, till); document.body.classList.add('story'); status(''); sofar = { ...got }; for (const p of people) kit(p, levelOf(got[p.login] ?? 0), true); label('Live from GitHub'); shot = front; for (const p of people) p.show = true; banner('LIVE', '#7ff0b0'); sfx.crown(); sfx.roar(); hype = 1.6; say(null, 'Just posted on GitHub', 'This is happening right now.'); await wait(2200);
      for (const x of news2) { await happen(x, true); }
      const lv = levelOf(mine()); if (lv > mine0 && who(me.login)) { const p = who(me.login), n = UNLOCKS.filter(([q]) => q > mine0 && q <= lv).pop(); shot = portrait(p); banner(`LEVEL ${lv}`, '#FF9DBB'); sfx.crown(); sfx.roar(); pose(p, 'cheer'); burst(chest(p), 60, [PINK, WHITE], 7, { up: .3 }); say(me.login, n ? `${n[1]} unlocked` : `Level ${lv}`, 'You earned that one.'); await wait(3600); }
    }
    podium();
  } catch { /* GitHub is busy. Next time. */ } finally { busy = false; }
};
const GITHUB = '<svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>';
/** Who they're playing as, or one button to put that right. */
const badge = () => {
  $('who').hidden = !!me.login || !idle; $('note').hidden = !me.login && idle; $('me').textContent = me.login ? `Playing as ${me.login}.` : ''; if (me.login) return;
  $('gh').innerHTML = `${GITHUB}<span>${me.signedIn ? 'Connect GitHub' : 'Sign in with GitHub'}</span>`;
  $('gh').onclick = async () => { $('gh').disabled = true; $('gh').lastChild.textContent = 'Going to GitHub'; try { await (me.signedIn ? connect() : signIn()); } catch { $('gh').disabled = false; badge(); $('ns').textContent = 'GitHub couldn’t be reached. You can still play, and try again in a minute.'; } };
};
// Coming back with the back button brings the page as it was left.
addEventListener('pageshow', (e) => { if (e.persisted) { came(); $('gh').disabled = false; badge(); } });
// The challenges page sends people straight in, or straight to connecting their AI.
let way = ['go', 'connect'].find((k) => new URLSearchParams(location.search).has(k)) ?? ''; if (way) { const u = new URL(location); u.searchParams.delete(way); history.replaceState(null, '', u.pathname + u.search + u.hash); }
let news = trouble(), landed = came() && !news;
// Nothing gets to keep somebody waiting. Whatever is late joins in when it's ready.
const within = (ms, p, instead) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(instead), ms))]), tardy = setTimeout(() => { $('lt').textContent = 'Fetching the contracts from GitHub'; }, 2500);
const reading = Promise.all([readRound(), within(6000, readMoves().catch(() => []), [])]).then(([a, m]) => { moves = m; if (a.game) game = a.game; return a; }).catch(() => ({ reigns: [], field: [] })), asking = whoAmI(), unsure = { signedIn: false, login: '', late: true };
const [opening, someone] = await Promise.all([within(9000, reading, { reigns: [], field: [] }), within(landed ? 8000 : 3000, asking, unsure)]); clearTimeout(tardy); R2 = opening.reigns; entries = opening.field; me = someone; tally();
if (me.late) asking.then(async (m) => { me = m; badge(); if (!m.login) return; await faces([m.login]); await settleUp(); if (idle) { podium(); if (started) show(); } }); landed &&= !!me.login; badge();
await faces([...EVENTS, ...R2, ...entries, ...moves].map((e) => e.who).concat(me.login));
if (R2.length) { await Promise.race([settleUp(), new Promise((ok) => setTimeout(ok, 1200))]); } else { reading.then(async ({ reigns, field }) => { if (!reigns.length) return; await faces([...reigns, ...field].map((e) => e.who)); R2 = reigns; entries = field; tally(); mode(2); }); }
if (Date.now() > LASTS) $('join').hidden = true;
size(); mode(R2.length ? 2 : 1); requestAnimationFrame(frame); $('load').classList.add('off'); setInterval(catchUp, 31_000); // Gigsy's copy is kept for a minute, so this is never more than about 90 seconds behind
setInterval(() => catchUp(true), 150_000 + Math.random() * 60_000); // and GitHub's own answer now and then. The first to see something new tells everyone else.
{ let miss = 0; const beat = async () => { if (!document.hidden) miss = (await settleUp()) ? 0 : Math.min(miss + 1, 8); setTimeout(beat, 4000 * 1.5 ** miss); }; setTimeout(beat, 4000); }
// For trying it out: /arena?film lets a script move time on by hand.
if (new URLSearchParams(location.search).has('film')) window.arena = { get now() { return { idle, started, story: document.body.className, price: $('pn').textContent, say: $('nt').textContent, sub: $('ns').textContent, when: $('pl').textContent, level: $('lv').textContent, got, moves: moves.length, here, crowd: crowd.map((p) => p.login), race: people.map((p) => `${p.login}:${p.home.z.toFixed(1)}`), gear: people.map((p) => `${p.login}:${p.lv ?? 0}`), holder: holder?.login, round: R2.length }; }, set scene(v) { scene = v; }, set shot(v) { shot = ({ front, above, beside: beside(holder), portrait: portrait(holder), behind: behind(people.at(-1)) })[v]; }, checkCommits, go: (m, live) => { document.body.classList.add('story'); document.body.classList.remove('idle', 'ready'); idle = false; tick = null; return happen({ m }, live); }, set speed(v) { speed = v; }, catchUp, settleUp, film, reel, mixdown };