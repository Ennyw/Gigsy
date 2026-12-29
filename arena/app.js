import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import EVENTS from './round-1.json';
import { ROUND2 } from '../src/config/challenge.ts';
import { came, connect, hello, signIn, trouble, whoAmI } from './me.js';
import { picture } from './names.js';
import { LEVEL, POINTS, add as plus, held1, holding, hours, levelOf, pointsOf, readMoves, round1 } from './moves.js';
import { readRound } from './thread.js';

// Gigsy's arena: everything people have really done in the challenges, played out as fights between them.
// Nothing in it is made up. Every fight is an entry or a robbery somebody posted on GitHub, levels come from
// those and nothing else, and a new one happens live in front of whoever is watching.
const $ = (i) => document.getElementById(i);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = Math.min(innerWidth, innerHeight) < 600;
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a), mix = (a, b, t) => a + (b - a) * t, pick = (a) => a[Math.random() * a.length | 0], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), ada = (n) => (n / 1e6).toFixed(4) + ' ₳';
const SUN = '#FFD66B', PINK = '#FF8FB0', SKY = '#8FCBFF', WHITE = '#ffffff';
const DAIS = 1.15, RING = 6.3, SHIELD = 2.75;

// ------------------------------------------------------------------ the stadium
const R = new T.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' });
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const S = new T.Scene(); S.background = new T.Color('#050B26'); S.fog = new T.FogExp2('#081542', 0.0165);
S.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.34;
const cam = new T.PerspectiveCamera(38, 1, 0.1, 140);
const key = new T.SpotLight('#ffe9c4', 470, 40, 0.52, 0.55, 1.75); key.position.set(3, 17, 9); key.target.position.set(0, 1, 0); key.castShadow = true; key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.camera.near = 6; key.shadow.camera.far = 32;
const rimL = new T.DirectionalLight('#3f7bff', 2.6), rimR = new T.DirectionalLight('#ff7fb2', 1.1), hit = new T.PointLight('#fff', 0, 18, 1.6);
rimL.position.set(-9, 7, -10); rimR.position.set(10, 5, -8); S.add(key, key.target, rimL, rimR, hit, new T.HemisphereLight('#5d86ff', '#0a1440', 0.75));

const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
const gold = M('#ffb52e', { metalness: 1, roughness: 0.2, envMapIntensity: 2.6 }), glow = (c, k = 2) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false });
const mesh = (g, m, o = {}) => { const x = new T.Mesh(g, m); x.castShadow = !!o.cast; x.receiveShadow = !!o.get; if (o.at) x.position.set(...o.at); if (o.rx) x.rotation.x = o.rx; (o.to ?? S).add(x); return x; };

// The floor: engraved rings, marks and an ADA sign that light up on a hit
const paint = (n, fn) => { const c = document.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const adaSign = (x, cx, cy, r) => { x.lineCap = 'round'; x.lineWidth = r * .17; x.beginPath(); x.moveTo(cx - r * .6, cy + r * .75); x.lineTo(cx, cy - r * .8); x.lineTo(cx + r * .6, cy + r * .75); x.stroke(); x.lineWidth = r * .11; for (const d of [.08, .36]) { x.beginPath(); x.moveTo(cx - r * .85, cy + r * d); x.lineTo(cx + r * .85, cy + r * d); x.stroke(); } };
const lines = paint(1024, (x, n) => { x.fillStyle = '#000'; x.fillRect(0, 0, n, n); const c = n / 2; x.strokeStyle = '#3f86ff';
  for (const [r, w] of [[.985, 7], [.93, 2], [.70, 3], [.60, 1.5], [.41, 4]]) { x.lineWidth = w; x.beginPath(); x.arc(c, c, c * r, 0, 7); x.stroke(); }
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, l = i % 8 ? .905 : .85; x.lineWidth = i % 8 ? 2 : 5; x.beginPath(); x.moveTo(c + Math.cos(a) * c * .93, c + Math.sin(a) * c * .93); x.lineTo(c + Math.cos(a) * c * l, c + Math.sin(a) * c * l); x.stroke(); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .13; x.save(); x.translate(c + Math.cos(a) * c * .78, c + Math.sin(a) * c * .78); x.rotate(a + Math.PI / 2); x.strokeStyle = i % 3 ? '#2456b8' : '#ffc94d'; adaSign(x, 0, 0, 26); x.restore(); } });
const floor = mesh(new T.CylinderGeometry(9.6, 10.4, 1.3, 96, 1), [M('#122a72', { metalness: .7, roughness: .35 }), M('#0d1f58', { metalness: .25, roughness: .62, envMapIntensity: .5, emissive: '#fff', emissiveMap: lines, emissiveIntensity: 1.1 }), M('#081238')], { get: true, at: [0, -.65, 0] });
const edge = mesh(new T.TorusGeometry(9.72, .055, 8, 160), glow('#2f7bff', 2.4), { rx: Math.PI / 2, at: [0, -.04, 0] });
const pod = new T.Group(); S.add(pod);
mesh(new T.CylinderGeometry(2.05, 2.35, .5, 64), M('#1a3a96', { metalness: .6, roughness: .3 }), { cast: true, get: true, to: pod, at: [0, .25, 0] });
mesh(new T.CylinderGeometry(1.62, 1.8, .62, 64), M('#5f79c9', { metalness: .55, roughness: .38 }), { cast: true, get: true, to: pod, at: [0, .8, 0] });
mesh(new T.TorusGeometry(1.62, .07, 12, 96), gold, { rx: Math.PI / 2, to: pod, at: [0, DAIS - .05, 0], cast: true }); mesh(new T.TorusGeometry(2.2, .035, 8, 96), glow(SUN, 1.8), { rx: Math.PI / 2, to: pod, at: [0, .51, 0] });

// The vault door behind it all
const door = new T.Group(); door.position.set(0, 8.5, -25); S.add(door); const steel = M('#5777cc', { metalness: .85, roughness: .34, envMapIntensity: 1.6 }), dark = M('#122768', { metalness: .8, roughness: .45 });
const spin1 = new T.Group(), spin2 = new T.Group(); door.add(spin1, spin2);
mesh(new T.CylinderGeometry(12.4, 12.4, 1.6, 96), dark, { rx: Math.PI / 2, to: door }); mesh(new T.TorusGeometry(12.2, .75, 16, 120), steel, { to: door, at: [0, 0, .8] }); mesh(new T.TorusGeometry(10.9, .07, 8, 120), glow('#2f7bff', 2.6), { to: door, at: [0, 0, 1.2] });
for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; mesh(new T.CylinderGeometry(.42, .42, .9, 12), steel, { rx: Math.PI / 2, to: spin1, at: [Math.cos(a) * 9.4, Math.sin(a) * 9.4, 1.1] }); }
mesh(new T.TorusGeometry(7.7, .5, 14, 100), steel, { to: spin1, at: [0, 0, 1] }); mesh(new T.TorusGeometry(6.8, .06, 8, 100), glow(SUN, 2), { to: spin1, at: [0, 0, 1.2] });
for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, s = mesh(new T.CapsuleGeometry(.4, 5, 6, 12), steel, { to: spin2, at: [Math.cos(a) * 2.9, Math.sin(a) * 2.9, 1.8] }); s.rotation.z = a - Math.PI / 2; mesh(new T.SphereGeometry(.75, 20, 14), gold, { to: spin2, at: [Math.cos(a) * 5.7, Math.sin(a) * 5.7, 1.8] }); }
mesh(new T.SphereGeometry(1.5, 32, 20), gold, { to: spin2, at: [0, 0, 1.6] });

// Two thousand people, drawn in one go. They bob, and jump when something happens.
const crowdU = { t: { value: 0 }, hype: { value: 0 } }; {
  const g = new RoundedBoxGeometry(.62, 1.05, .5, 1, .12), n = phone ? 1300 : 2200, seat = new Float32Array(n * 4), tint = new Float32Array(n * 3), cols = ['#1b3fae', '#16307f', '#2450c4', '#0f2466', '#1a2f8a', '#102a78', '#3b2a74', '#5e3264', '#8a6a2c'].map((c) => new T.Color(c));
  const ig = new T.InstancedBufferGeometry(); ig.index = g.index; ig.attributes.position = g.attributes.position; ig.attributes.normal = g.attributes.normal; ig.instanceCount = n;
  for (let i = 0; i < n; i++) { const row = i % 11, a = rnd(0, 6.283); seat.set([a, 14.5 + row * 1.15 + rnd(-.15, .15), -1.3 + row * .82, rnd()], i * 4); const c = pick(cols); tint.set([c.r, c.g, c.b], i * 3); }
  ig.setAttribute('seat', new T.InstancedBufferAttribute(seat, 4)); ig.setAttribute('tint', new T.InstancedBufferAttribute(tint, 3));
  const m = new T.ShaderMaterial({ uniforms: crowdU, vertexShader: `attribute vec4 seat;attribute vec3 tint;uniform float t,hype;varying vec3 c;varying float d;
    void main(){vec3 p=position;float w=seat.w*6.283;float up=abs(sin(t*(3.+seat.w*2.)+w))*(.05+hype*.75);float s=sin(seat.x),k=cos(seat.x);
    float head=step(.18,p.y);p.xz*=mix(1.,.72,head);p.y+=up;vec3 q=vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k)+vec3(-s*-seat.y,seat.z,k*seat.y)*vec3(1.,1.,1.);
    vec3 nn=vec3(normal.x*k+normal.z*s,normal.y,-normal.x*s+normal.z*k);vec3 toC=normalize(vec3(-q.x,3.,-q.z));float l=max(dot(nn,toC),0.);
    c=tint*(.10+l*(.34+hype*.75))+vec3(.95,.7,.5)*head*l*(.05+hype*.10);c+=vec3(1.,.95,.8)*step(.985,fract(seat.w*91.+floor(t*1.7+seat.w*9.)*.137))*head*1.5;
    vec4 mv=modelViewMatrix*vec4(q,1.);d=-mv.z;gl_Position=projectionMatrix*mv;}`, fragmentShader: `varying vec3 c;varying float d;void main(){gl_FragColor=vec4(mix(vec3(.004,.011,.05),c,exp(-d*.021)),1.);}` });
  const crowd = new T.Mesh(ig, m); crowd.frustumCulled = false; S.add(crowd);
  for (let i = 0; i < 11; i++) mesh(new T.CylinderGeometry(15.1 + i * 1.15, 15.1 + i * 1.15, .8, 96, 1, true), new T.MeshBasicMaterial({ color: new T.Color('#0a1a52').multiplyScalar(1 - i * .05), side: T.BackSide }), { at: [0, -2.1 + i * .82, 0] });
  mesh(new T.CylinderGeometry(29, 29, 26, 64, 1, true), new T.MeshBasicMaterial({ color: '#050d30', side: T.BackSide }), { at: [0, 18, 0] });
}
// Spotlights sweeping through the haze
const beams = []; for (let i = 0; i < 8; i++) { const g = new T.ConeGeometry(2.3, 21, 32, 1, true); g.translate(0, -10.5, 0);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { c: { value: new T.Color(i % 3 === 0 ? '#ffc65a' : i % 3 === 1 ? '#2f74ff' : '#7aa8ff') }, k: { value: .11 } }, vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=pow(clamp(abs(dot(n,normalize(-p.xyz))),0.0001,1.),2.2);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float k;varying vec2 u;varying float f;void main(){gl_FragColor=vec4(c*pow(clamp(u.y,0.0001,1.),1.7)*f*k*2.2,1.);}' });
  const b = new T.Mesh(g, m), a = i / 8 * 6.283; b.position.set(Math.cos(a) * 11, 17.5, Math.sin(a) * 11 - 1); S.add(b); beams.push(b); }
// Dust in the light
const dust = (() => { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([rnd(-11, 11), rnd(0, 11), rnd(-11, 9)], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const d = new T.Points(g, new T.PointsMaterial({ size: .045, color: '#9fc4ff', transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending })); S.add(d); return d; })();

// ------------------------------------------------------------------ the shield: real panes of glass, each one able to fly off
const makeShield = (scale = 1) => {
  const u = { t: { value: 0 }, hitDir: { value: V(0, 0, 1) }, hitT: { value: 9 }, out1: { value: 0 }, form: { value: 1 }, tint: { value: new T.Color(SKY) }, heat: { value: new T.Color('#fff') } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: `attribute vec3 mid,bar;attribute float rand,val;uniform vec3 hitDir;uniform float hitT,out1,t,form;varying vec3 b,vN,vP;varying float w,fade,r,vv;
    mat3 rot(vec3 a,float s){float c=cos(s),i=1.-c,n=sin(s);return mat3(a.x*a.x*i+c,a.x*a.y*i-a.z*n,a.z*a.x*i+a.y*n,a.x*a.y*i+a.z*n,a.y*a.y*i+c,a.y*a.z*i-a.x*n,a.z*a.x*i-a.y*n,a.y*a.z*i+a.x*n,a.z*a.z*i+c);}
    void main(){vec3 d=normalize(mid);float ang=acos(clamp(dot(d,normalize(hitDir)),-.9999,.9999));float ring=ang-hitT*3.4;w=exp(-ring*ring*22.)*exp(-hitT*1.5);
    float lag=clamp(out1*1.5-ang*.16,0.,1.);float e=lag*lag*(1.5-lag*.5);vec3 q=(position-mid)*mix(1.,.55,e);q=rot(normalize(vec3(rand-.5,rand*.7-.2,.4)),e*(4.+rand*12.))*q;
    vec3 away=normalize(d+hitDir*(.9+rand)*exp(-ang*1.1)+vec3(.001));vec3 o=mid+away*e*(4.+rand*13.)+vec3(0.,-e*e*5.,0.)+d*w*.24;
    float f=smoothstep(0.,.35,form*1.35-((d.y+1.)*.5));q*=f;fade=(1.-e*.92)*f;vec4 mv=modelViewMatrix*vec4(o+q,1.);vN=normalize(normalMatrix*d);vP=-mv.xyz;b=bar;r=rand;vv=val;gl_Position=projectionMatrix*mv;}`, fragmentShader: `uniform vec3 tint,heat;uniform float t;varying vec3 b,vN,vP;varying float w,fade,r,vv;
    void main(){float e=min(b.x,min(b.y,b.z));float line=1.-smoothstep(0.,.10,e);float fres=pow(clamp(1.-abs(dot(normalize(vN),normalize(vP))),0.0001,1.),2.4);float tw=.5+.5*sin(t*1.3+r*40.);
    vec3 c=tint*(.012+fres*.42+line*(.13+fres*.5)+vv*vv*.13+tw*tw*.018)+heat*w*(.55+line*1.6);gl_FragColor=vec4(c*fade,1.);}` });
  const x = new T.Mesh(new T.BufferGeometry(), m); x.scale.setScalar(scale); x.renderOrder = 3; x.frustumCulled = false; x.u = u; x.rad = SHIELD * scale; S.add(x);
  /** One hexagonal pane for each byte, spread evenly over a ball. Brighter bytes glow more. */
  x.build = (bytes) => { const n = bytes.length, size = Math.sqrt(4 * Math.PI / n) * SHIELD * .56, P = [], Q = [], B = [], K = [], L = []; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.399963, d = V(Math.cos(a) * q, y, Math.sin(a) * q), c = d.clone().multiplyScalar(SHIELD), e = V(0, 1, .001).cross(d).normalize(), f = d.clone().cross(e), k = Math.random(), v = bytes[i] / 255;
      for (let h = 0; h < 6; h++) { const g = (o) => c.clone().addScaledVector(e, Math.cos(o) * size).addScaledVector(f, Math.sin(o) * size), p1 = g(h * 1.0472), p2 = g((h + 1) * 1.0472); for (const [p, b] of [[c, 1], [p1, 0], [p2, 0]]) { P.push(p.x, p.y, p.z); Q.push(c.x, c.y, c.z); B.push(b, 1, 1); K.push(k); L.push(v); } } }
    const g = new T.BufferGeometry(); for (const [nm, a, w] of [['position', P, 3], ['mid', Q, 3], ['bar', B, 3], ['rand', K, 1], ['val', L, 1]]) g.setAttribute(nm, new T.Float32BufferAttribute(a, w)); x.geometry.dispose(); x.geometry = g; };
  return x; };
const plain = Array.from({ length: 300 }, () => Math.random() * 255), shield = makeShield(), trial = makeShield(.64); shield.position.set(0, DAIS + 1.15, 0); shield.build(plain); trial.build(plain); trial.visible = false;
const ripple = (dir, c = WHITE, x = shield) => { x.u.hitDir.value.copy(dir).applyAxisAngle(V(0, 1, 0), -x.rotation.y).normalize(); x.u.hitT.value = 0; x.u.heat.value.set(c); };
let shatter = 0; // counts up while the glass is flying, then it re-forms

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
const made = (login) => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), h = hash(login), hue = login === 'You' ? 342 : h % 360; COL[login] = [`hsl(${hue}, 80%, 52%)`, `hsl(${(hue + 190) % 360}, 75%, 62%)`];
  x.fillStyle = `hsl(${hue} 72% 64%)`; x.fillRect(0, 0, 16, 16); x.fillStyle = `hsl(${hue} 62% 34%)`; for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) if (h >> (r * 4 + k) & 1) { x.fillRect(k * 2, r * 2, 2, 2); x.fillRect(14 - k * 2, r * 2, 2, 2); }
  x.fillStyle = '#fff'; x.fillRect(2, 6, 5, 5); x.fillRect(9, 6, 5, 5); x.fillStyle = '#081238'; const e = h >> 8 & 1; x.fillRect(4 - e, 7, 3, 3); x.fillRect(9 + (e ? 0 : 1), 7, 3, 3); if (h >> 9 & 1) x.fillRect(4, 13, 8, 1); else { x.fillRect(5, 12, 6, 2); x.fillStyle = '#fff'; x.fillRect(6, 12, 4, 1); } return c; };
const headGeo = (cv) => { const n = cv.width, d = cv.getContext('2d').getImageData(0, 0, n, n).data, s = 1.16 / n, P = [], N = [], C = [], c = new T.Color(), tone2 = new T.Color(), box = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], cut = n * .15;
  const gone = (i, j) => { if (i < 0 || j < 0 || i >= n || j >= n) return true; const x = Math.max(cut - i - .5, i + .5 - (n - cut), 0), y = Math.max(cut - j - .5, j + .5 - (n - cut), 0); return x * x + y * y > cut * cut; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (gone(i, j)) continue; const o = (j * n + i) * 4; c.setRGB(d[o] / 255, d[o + 1] / 255, d[o + 2] / 255, T.SRGBColorSpace); const lum = (d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11) / 255, x = (i + .5) * s - .58, y = .58 - (j + .5) * s, zf = .43 + lum * .10, zb = -.43, h = s / 2 * .985;
    for (const [a, b, e] of box) { if (a && gone(i + a, j) && Math.abs(i - n / 2 + .5) > n * .3) { const w = (zf - zb) / n; for (let q = 0; q < n; q++) { const u = a > 0 ? n - 1 - q : q, m = (j * n + u) * 4; tone2.setRGB(d[m] / 255, d[m + 1] / 255, d[m + 2] / 255, T.SRGBColorSpace); const X = x + a * h, z0 = zb + q * w + w * .01, z1 = zb + (q + 1) * w - w * .01, e = [[X, y - h, z0], [X, y - h, z1], [X, y + h, z1], [X, y + h, z0]]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...e[k]); N.push(a, 0, 0); C.push(tone2.r, tone2.g, tone2.b); } } continue; } const q = a ? [[a * h, -h, 1], [a * h, h, 1], [a * h, h, 0], [a * h, -h, 0]] : b ? [[-h, b * h, 1], [h, b * h, 1], [h, b * h, 0], [-h, b * h, 0]] : [[-h, -h, e > 0 ? 1 : 0], [h, -h, e > 0 ? 1 : 0], [h, h, e > 0 ? 1 : 0], [-h, h, e > 0 ? 1 : 0]];
      const flip = a > 0 || b < 0 || e < 0, id = flip ? [0, 3, 2, 0, 2, 1] : [0, 1, 2, 0, 2, 3], v = q.map(([X, Y, Z]) => [x + X, y + Y, Z ? zf : zb]); if (b) id.reverse(); for (const k of a ? (a > 0 ? [0, 3, 2, 0, 2, 1] : [0, 1, 2, 0, 2, 3]) : b ? (b > 0 ? [0, 1, 2, 0, 2, 3] : [0, 3, 2, 0, 2, 1]) : id) { P.push(...v[k]); N.push(a, b, e); C.push(c.r, c.g, c.b); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
const heads = {}, headMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: T.DoubleSide }), rb = (x, y, z, r = .08) => new RoundedBoxGeometry(x, y, z, 3, r);
const LIMB = rb(.21, .52, .23), LEG = rb(.24, .42, .27), GLOVE = rb(.29, .28, .31, .11), BOOT = rb(.29, .2, .42, .08), BODY = rb(.72, .64, .46, .14), BELT = rb(.75, .13, .49, .05);
const build = (login) => {
  if (!pix[login]) pix[login] = made(login); heads[login] ??= headGeo(pix[login]);
  const [a, b] = COL[login], ca = M(a, { roughness: .42 }), cb = M(b, { roughness: .4 }), g = new T.Group(), rig = new T.Group(), k = { cast: true, get: true }; g.add(rig); rig.position.y = 1;
  const hips = new T.Group(); hips.position.y = -.42; rig.add(hips); const body = new T.Group(); hips.add(body); mesh(BODY, ca, { ...k, to: body, at: [0, .32, 0] }); mesh(BELT, cb, { ...k, to: body, at: [0, .06, 0] }); mesh(rb(.2, .2, .06, .03), gold, { to: body, at: [0, .06, .24] });
  const head = new T.Group(); head.position.y = .66; body.add(head); const hm = mesh(heads[login], headMat, { ...k, to: head, at: [0, .56, 0] });
  const limb = (x, y, geo, len, end, m1, m2, z = 0, to = body) => { const p = new T.Group(); p.position.set(x, y, 0); to.add(p); mesh(geo, m1, { ...k, to: p, at: [0, -len / 2, 0] }); mesh(end, m2, { ...k, to: p, at: [0, -len, z] }); return p; };
  const aL = limb(-.48, .52, LIMB, .5, GLOVE, ca, cb), aR = limb(.48, .52, LIMB, .5, GLOVE, ca, cb), lL = limb(-.19, 0, LEG, .4, BOOT, cb, ca, .06, hips), lR = limb(.19, 0, LEG, .4, BOOT, cb, ca, .06, hips);
  const cg = new T.PlaneGeometry(.86, 1.12, 5, 9); cg.translate(0, -.56, 0); const cape = mesh(cg, M(b, { side: T.DoubleSide, roughness: .7 }), { cast: true, to: body, at: [0, .6, -.27] }); cape.rest = cg.attributes.position.array.slice();
  const mask = new T.Group(); mask.visible = false; head.add(mask); mesh(rb(1.2, .27, 1.1, .05), M('#0b0f1f', { roughness: .8 }), { to: mask, at: [0, .64, .03], cast: true }); for (const s of [-1, 1]) mesh(rb(.24, .1, .05, .02), glow('#fff', 1.7), { to: mask, at: [s * .25, .64, .585] }); for (const s of [-1, 1]) { const t = mesh(rb(.13, .5, .05, .02), M('#0b0f1f'), { to: mask, at: [s * .1, .45, -.58] }); t.rotation.z = s * .3; }
  S.add(g); return { g, rig, hips, body, head, hm, aL, aR, lL, lR, cape, mask, cb: b };
};

// ------------------------------------------------------------------ sparks, shockwaves and numbers
const MAXB = phone ? 420 : 760, bits = [], bm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ toneMapped: false }), MAXB); bm.frustumCulled = false; bm.setColorAt(0, new T.Color()); S.add(bm); const O = new T.Object3D(), tc = new T.Color();
const burst = (at, n, cols, f = 6, o = {}) => { for (let i = 0; i < n * (phone ? .6 : 1) && bits.length < MAXB; i++) { const d = V(rnd(-1, 1), rnd(o.up ?? -.3, 1), rnd(-1, 1)).normalize(); if (o.dir) d.addScaledVector(o.dir, 1.2).normalize(); bits.push({ p: at.clone(), v: d.multiplyScalar(f * rnd(.25, 1.15)), l: rnd(.5, 1.15) * (o.life ?? 1), s: rnd(.05, .15) * (o.size ?? 1), c: pick(cols), k: o.glow ?? 2.4, r: rnd(0, 6), g: o.g ?? 13, streak: o.streak }); } };
const waves = []; for (let i = 0; i < 5; i++) { const w = mesh(new T.RingGeometry(.86, 1, 96), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false })); w.visible = false; w.t = 1; waves.push(w); }
const wave = (at, c, size = 7, flat = true, dir) => { const w = waves.reduce((a, b) => (b.t > a.t ? b : a)); w.t = 0; w.size = size; w.visible = true; w.position.copy(at); w.rotation.set(flat ? -Math.PI / 2 : 0, 0, 0); if (dir) w.lookAt(at.clone().add(dir)); w.col = new T.Color(c); };
const MAXT = phone ? 260 : 460, shots = [], tm = new T.InstancedMesh(new T.BoxGeometry(.045, .045, 1), new T.MeshBasicMaterial({ toneMapped: false }), MAXT); tm.frustumCulled = false; tm.setColorAt(0, new T.Color()); S.add(tm); let storm = null;
/** Transactions raining on a shield. Each streak stands for many, and all of them bounce. */
const rain = (dt) => { if (storm && dt > 0) { storm.due += dt * storm.rate * (phone ? .6 : 1); while (storm.due > 1 && shots.length < MAXT) { storm.due--; const d = V(rnd(-1, 1), rnd(-.05, 1), rnd(-1, 1)).normalize(), c = storm.at.position, p = c.clone().addScaledVector(d, rnd(8, 12)), to = c.clone().add(V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(storm.at.rad * .55)); shots.push({ p, v: to.sub(p).normalize().multiplyScalar(30), l: 1, sh: storm.at, c: storm.c, k: 3.2 }); } }
  let n = 0; for (let i = shots.length - 1; i >= 0; i--) { const b = shots[i]; b.p.addScaledVector(b.v, dt); if (!b.off) { const d = b.p.clone().sub(b.sh.position), l = d.length(); if (l < b.sh.rad) { d.divideScalar(l); b.v.reflect(d).multiplyScalar(.55); b.off = true; b.k = 1.6; if (Math.random() < .25) { ripple(d, b.c, b.sh); } if (Math.random() < .4) burst(b.p, 2, [b.c, WHITE], 3, { life: .4, size: .6 }); } } else b.l -= dt * 2.6; if (b.l <= 0 || b.p.y < 0) { shots.splice(i, 1); continue; } O.position.copy(b.p); O.lookAt(b.p.clone().add(b.v)); O.scale.set(1, 1, .9 * b.l); O.updateMatrix(); tm.setMatrixAt(n, O.matrix); tm.setColorAt(n++, tc.set(b.c).multiplyScalar(b.k * b.l)); } tm.count = n; tm.instanceMatrix.needsUpdate = true; tm.instanceColor.needsUpdate = true; };
const floats = [], number = (s, at, c) => { const d = document.createElement('div'); d.className = 'dmg'; d.textContent = s; if (c) d.style.color = c; $('tags').append(d); floats.push({ d, p: at.clone(), t: 0 }); };
let shake = 0, zap = 0, fast = null, hype = 0, slow = { k: 1, left: 0 };
const jolt = (v) => { if (!calm) shake = Math.max(shake, v); }, freeze = (k, ms) => { slow = { k, left: ms }; }, flash = (at, c, v = 160) => { hit.position.copy(at); hit.color.set(c); hit.intensity = v; };
const banner = (t, c) => { const b = $('ban'); b.style.fontSize = `min(${102 / Math.max(6, t.length)}vw, 150px)`; b.textContent = t; b.style.color = c; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); };

// ------------------------------------------------------------------ sound, made on the spot
let ac = null, loud = false, out = null, score = null, clock = 0, manual = false, quiet = false;
const tone = (f, to, len, type = 'sine', v = .2, at = 0) => { if (score) { score.push(['t', clock + at, f, to, len, type, v]); return; } if (!loud) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(24, to), t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); };
const noise = (len, f, to, v = .3, q = 1, at = 0) => { if (score) { score.push(['n', clock + at, len, f, to, v, q]); return; } if (!loud) return; const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = b; k.type = 'bandpass'; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + len); s.connect(k).connect(g).connect(out); s.start(t); };
const sfx = { tap: () => tone(700, 500, .05, 'triangle', .12), dash: () => noise(.35, 400, 2600, .22, .8), punch: () => { tone(190, 50, .16, 'sine', .5); noise(.12, 1800, 300, .35, .7); }, ko: () => { tone(120, 28, .8, 'sine', .8); noise(.5, 900, 90, .5, .5); }, glass: () => { noise(.7, 5200, 1500, .4, .6); for (let i = 0; i < 9; i++) tone(rnd(1800, 5200), rnd(1500, 4000), rnd(.1, .4), 'triangle', .07, rnd(0, .35)); tone(90, 26, .9, 'sine', .8); }, ping: () => { tone(880, 860, .5, 'sine', .22); tone(1320, 1300, .35, 'sine', .12); noise(.2, 3000, 900, .15); }, crown: () => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, f, .5, 'triangle', .13, i * .07); }), roar: () => { noise(1.7, 500, 900, .16, .4); }, land: () => { tone(80, 30, .3, 'sine', .5); noise(.2, 300, 80, .3, .6); } };
// Four bars that loop, in D minor. `heat` adds layers: 0 is the lobby, 3 is the last ten seconds.
const NOTE = (n) => 440 * 2 ** ((n - 69) / 12), ROOT = [38, 34, 41, 36], ARP = [[62, 65, 69, 74], [58, 62, 65, 70], [60, 65, 69, 72], [60, 64, 67, 72]], STEP = 60 / 126 / 4; let heat = 0;
const step = (i, at) => { const b = (i >> 4) % 4, k = i % 16, h = heat;
  if (h > 0 && (k % 4 === 0 || (h > 1 && k === 14))) { tone(150, 42, .17, 'sine', .5, at); noise(.02, 3000, 1500, .1, .7, at); } if (h > 1 && k % 8 === 4) noise(.14, 1900, 1100, .2, .8, at); if (h > 0 && k % 4 === 2) noise(.04, 8000, 7000, .07, 1.2, at); if (h > 2 && k % 2) noise(.025, 9500, 9000, .05, 1.5, at);
  if ([0, 3, 6, 8, 11, 14].includes(k)) tone(NOTE(ROOT[b] + (k === 14 ? 12 : 0)), NOTE(ROOT[b]), .2, 'sawtooth', h ? .085 : .04, at);
  if (k % 2 === 0 || h > 1) tone(NOTE(ARP[b][(i * 3) % 4] + (h > 1 && k > 7 ? 12 : 0)), NOTE(ARP[b][(i * 3) % 4] + (h > 1 && k > 7 ? 12 : 0)), .16, 'triangle', h > 1 ? .05 : .035, at);
  if (k === 0) for (const n of ARP[b].slice(0, 3)) tone(NOTE(n), NOTE(n), STEP * 15, 'sine', .028, at); };
let beat = 0, due = 0; const play = () => { if (!loud || manual || document.hidden) { due = 0; return; } if (due < ac.currentTime) due = ac.currentTime + .05; while (due < ac.currentTime + .35) { step(beat++, due - ac.currentTime); due += STEP; } }; setInterval(play, 100);
$('snd').onclick = () => { loud = !loud; try { if (!ac) { ac = new AudioContext(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .7; out.connect(g).connect(ac.destination); } ac.resume(); } catch { loud = false; } $('snd').setAttribute('aria-pressed', loud); };

// ------------------------------------------------------------------ people and time
const people = []; let holder = null, cr = { p: V(0, 3.1, 0), free: true, spin: 0, tilt: 0 }, jobs = [], run = 0, now = 0, speed = 1, paused = false, tick = null, dead = new Set();
const over = (ms, fn) => new Promise((res) => jobs.push({ at: now, ms, fn, res, run })), wait = (ms) => over(ms, () => {});
const spots = () => { const n = people.length; people.forEach((p, i) => { const k = (i >> 1) + .5, side = i % 2 ? 1 : -1, per = Math.ceil(n / 2), a = side * mix(.82, 2.55, per === 1 ? .22 : k / per); p.home = V(Math.sin(a) * RING, 0, Math.cos(a) * RING * .92); }); };
const add = (login, o = {}) => { const m = build(login), t = document.createElement('div'); t.className = 'tag'; t.textContent = o.label ?? login; $('tags').append(t); const p = { login, m, tag: t, pos: V(), ry: 0, spin: V(), pose: 'idle', since: 0, t: rnd(0, 9), j: { aL: V(), aR: V(), lL: 0, lR: 0, lean: 0, sq: 0, head: 0 }, held: 0, wins: 0, ...o }; people.push(p); spots(); return p; };
const clear = () => { run++; jobs = []; bits.length = 0; for (const p of people) { S.remove(p.m.g); p.tag.remove(); } people.length = 0; holder = null; cr = { p: V(0, DAIS + 1.0, 0), free: true, spin: 0, tilt: 0 }; storm = null; shots.length = 0; trial.visible = false; shatter = 0; shield.u.out1.value = 0; shield.u.form.value = 1; slow = { k: 1, left: 0 }; $('ban').classList.remove('on'); for (const f of floats) f.d.remove(); floats.length = 0; shot = wide; };
const who = (l) => people.find((p) => p.login === l), pose = (p, s) => { p.pose = s; p.since = 0; }, face = (p, to) => { p.ry = Math.atan2(to.x - p.pos.x, to.z - p.pos.z); };
const chest = (p) => p.pos.clone().add(V(0, 1.25, 0)), top = V(0, DAIS, 0);
const leap = (p, to, ms, h = 0, spin = 0, ease = (k) => k) => { const a = p.pos.clone(); return over(ms, (k) => { const e = ease(k); p.pos.lerpVectors(a, to, e); p.pos.y += Math.sin(e * Math.PI) * h; p.spin.x = spin * e; }).then(() => { p.spin.x = 0; }); };
const rest = (p) => { pose(p, 'idle'); p.busyBody = false; face(p, V(p.pos.x * .35, 0, 9)); };
/** Sent flying, bounces, and gets back up. */
const launch = async (p, dir, power = 1) => { p.busyBody = true; pose(p, 'hurt'); p.ry = Math.atan2(-dir.x, -dir.z); const a = Math.atan2(dir.x, dir.z), land = V(Math.sin(a) * 6.6, 0, Math.cos(a) * 6.1); await leap(p, land, 760, 3.1 * power, -Math.PI * 4); sfx.land(); jolt(.16); wave(land.clone().add(V(0, .03, 0)), SKY, 3.4); burst(land, 18, ['#9db7ff', '#5f7bd0'], 4, { glow: .8, up: .2 }); pose(p, 'down'); await leap(p, land.clone().multiplyScalar(1.09), 300, .5); await wait(420); pose(p, 'idle'); p.busyBody = false; };
const crownFly = async (p) => { cr.free = true; const a = cr.p.clone(), h = holder; holder = null; if (h) h.wasKing = true; sfx.dash(); await over(620, (k) => { const to = p ? p.pos.clone().add(V(0, 2.42, 0)) : V(0, DAIS + 1, 0); cr.p.lerpVectors(a, to, smooth(k)); cr.p.y += Math.sin(k * Math.PI) * 2.3; cr.spin = k * 13; cr.tilt = Math.sin(k * Math.PI) * 2.4; }); cr.spin = cr.tilt = 0; if (p) { holder = p; cr.free = false; } };
const dirOf = (p) => V(p.pos.x, 0, p.pos.z).normalize();
const reform = () => { shield.u.form.value = 0; shatter = 0; shield.u.out1.value = 0; };

const approach = async (p, r = 3.7) => { p.busyBody = true; const d = dirOf(p); shot = chase(p); face(p, top); pose(p, 'run'); sfx.dash(); await leap(p, d.clone().multiplyScalar(r), 420); return d; };
/** Bounces off the glass. */
const blocked = async (p) => { const d = await approach(p); pose(p, 'lunge'); const at = d.clone().multiplyScalar(SHIELD - .35).add(V(0, .7, 0)); await leap(p, at, 210, .7); const h = d.clone().multiplyScalar(SHIELD).add(V(0, 2, 0)); ripple(d.clone().setY(.15)); flash(h, SKY, 90); burst(h, 30, [SKY, WHITE], 7, { dir: d }); wave(h, SKY, 2.6, false, d); sfx.ping(); jolt(.22); zap = .5; freeze(.06, 90); await launch(p, d, .75); };
/** Breaks the glass. */
const smash = async (p, word, colour) => { const d = await approach(p, 4.6); pose(p, 'lunge'); p.trail = 1; await leap(p, d.clone().multiplyScalar(SHIELD - .1).add(V(0, 1, 0)), 230, 1); const h = d.clone().multiplyScalar(SHIELD).add(V(0, 2.1, 0)); ripple(d.clone().setY(.2), colour); shatter = .001; hype = 1.6; flash(h, colour, 120); burst(h, 90, [colour, WHITE, SKY], 13, { dir: d.clone().negate(), size: 1.3 }); burst(h, 40, [SKY, WHITE], 9, { dir: d }); wave(h, colour, 7, false, d); wave(V(0, .04, 0), colour, 10); sfx.glass(); sfx.roar(); jolt(.75); zap = 1.5; banner(word, colour); freeze(.09, calm ? 0 : 520); p.trail = 0; return d; };
/** Fights whoever has the crown, and takes it. */
const take = async (p, note, fast) => {
  const was = holder, d = dirOf(p); shot = duel(d); p.busyBody = true;
  if (was && was !== p) { was.busyBody = true; const side = d.clone().multiplyScalar(1.0).add(top), back = d.clone().multiplyScalar(-.82).add(top); pose(p, 'jump'); leap(was, back, 200); await leap(p, side, 330, 1.7); face(p, back); face(was, side); sfx.land(); jolt(.08);
    const hits = fast ? 1 : 2 + (Math.random() < .5 ? 1 : 0); for (let i = 0; i < hits; i++) { const me = i % 2 === 0, x = me ? p : was, y = me ? was : p; pose(x, i % 2 ? 'punchL' : 'punchR'); await wait(120); pose(y, 'guard'); const at = chest(y).lerp(chest(x), .42).add(V(0, .2, 0)); burst(at, 14, [SUN, WHITE], 6, { size: .8 }); flash(at, SUN, 14); sfx.punch(); jolt(.12); freeze(.05, 55); await wait(170); }
    pose(p, 'crouch'); await wait(150); pose(p, 'upper'); await wait(70); const at = chest(was).add(V(0, .5, 0)); flash(at, SUN, 60); burst(at, 70, [SUN, '#ff9d2e', WHITE], 11, { up: .1 }); wave(at, SUN, 4.4, false, cam.position.clone().sub(at)); sfx.ko(); sfx.roar(); jolt(.5); zap = 1; hype = 1.3; if (note) number(note, at.clone().add(V(0, 1.1, 0))); freeze(.07, calm ? 0 : 420); launch(was, d.clone().negate().add(V(d.z * .7, 0, -d.x * .7)).normalize(), 1.25).then(() => { if (was !== holder) rest(was); }); }
  else { pose(p, 'jump'); await leap(p, top, 420, 1.9); sfx.land(); }
  shot = crownShot; const f = crownFly(p); await wait(200); pose(p, 'jump'); await leap(p, top, 260, .5); pose(p, 'idle'); face(p, V(0, 0, 9)); await f; p.busyBody = false;
  const c = p.pos.clone().add(V(0, 2.7, 0)); sfx.crown(); burst(c, 50, [SUN, WHITE], 6, { g: 7 }); flash(c, SUN, 60); wave(V(0, DAIS + .03, 0), SUN, 6); hype = Math.max(hype, .9); pose(p, 'cheer'); shot = hero(p); if (note && !was) number(note, c.clone().add(V(0, .9, 0))); await wait(620); pose(p, 'proud'); };

// ------------------------------------------------------------------ poses: every frame, joints chase what the pose asks for
const act = (p, dt) => { const j = p.j, m = p.m, s = p.since += dt, t = now / 1000 + p.t; let aL = [0, 0, -.14], aR = [0, 0, .14], lL = 0, lR = 0, lean = 0, sq = 0, hd = 0, quick = 16;
  switch (p.pose) {
    case 'idle': { const b = Math.sin(t * 2.6); aL = [-.5 + b * .07, 0, -.22]; aR = [-.75 - b * .07, 0, .22]; sq = .035 + b * .03; hd = b * .03; lL = -.16; lR = .16; break; }
    case 'proud': { const b = Math.sin(t * 1.8); aL = [.25, 0, -.95]; aR = [.25, 0, .95]; lean = -.09; sq = b * .015; hd = -.06; break; }
    case 'run': { const c = Math.sin(s * 24); aL = [c * 1.3, 0, -.1]; aR = [-c * 1.3, 0, .1]; lL = -c * 1.15; lR = c * 1.15; lean = .42; sq = Math.abs(c) * .05; quick = 40; break; }
    case 'jump': aL = [-2.5, 0, -.35]; aR = [-2.7, 0, .35]; lL = -.9; lR = .5; lean = .12; break;
    case 'lunge': aL = [.9, 0, -.4]; aR = [-1.75, 0, 0]; lL = .9; lR = -.6; lean = .6; quick = 30; break;
    case 'punchR': aR = [-1.62, 0, -.12]; aL = [-1, 0, -.1]; lean = .3; lL = -.5; lR = .5; quick = 48; break;
    case 'punchL': aL = [-1.62, 0, .12]; aR = [-1, 0, .1]; lean = .3; lL = .5; lR = -.5; quick = 48; break;
    case 'guard': aL = [-1.9, 0, .35]; aR = [-1.9, 0, -.35]; lean = -.2; sq = .08; quick = 40; break;
    case 'crouch': aL = [.5, 0, -.2]; aR = [.9, 0, .2]; sq = .26; lean = .3; lL = -.7; lR = .3; quick = 24; break;
    case 'upper': aR = [-3, 0, .1]; aL = [.5, 0, -.3]; lean = -.24; sq = -.12; lL = -.3; lR = .25; quick = 60; break;
    case 'hurt': aL = [-2.4, 0, -1.1]; aR = [-2.2, 0, 1.1]; lL = -.9; lR = -.4; lean = -.3; hd = .3; quick = 26; break;
    case 'down': aL = [-2.7, 0, -.9]; aR = [-2.7, 0, .9]; lL = -.2; lR = .1; quick = 20; break;
    case 'cheer': { const c = Math.abs(Math.sin(s * 9)); aL = [-2.85, 0, -.42]; aR = [-2.85, 0, .42]; sq = -c * .13; hd = -.16; quick = 26; break; }
  }
  const k = 1 - Math.exp(-dt * quick), L = (v, a) => { v.x = mix(v.x, a[0], k); v.y = mix(v.y, a[1], k); v.z = mix(v.z, a[2], k); }; L(j.aL, aL); L(j.aR, aR); j.lL = mix(j.lL, lL, k); j.lR = mix(j.lR, lR, k); j.lean = mix(j.lean, lean, k); j.sq = mix(j.sq, sq, k); j.head = mix(j.head, hd, k);
  if (p !== holder && !p.busyBody && p.home && p.pose !== 'down') { const d = p.home.clone().sub(p.pos); d.y = 0; const l = d.length(); if (l > .06) { p.pos.addScaledVector(d, Math.min(1, dt * 5.5 / l)); if (p.pose === 'idle' && l > .3) { p.pose = 'run'; p.ry = Math.atan2(d.x, d.z); } } else if (p.pose === 'run') rest(p); if (p.pos.y > 0) p.pos.y = Math.max(0, p.pos.y - dt * 6); }
  let da = p.ry - m.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); m.g.rotation.y += da * (1 - Math.exp(-dt * 14)); m.g.position.copy(p.pos);
  m.rig.rotation.x = p.spin.x + (p.pose === 'down' ? -1.45 : 0); m.rig.position.y = p.pose === 'down' ? .42 : 1 - j.sq; m.body.rotation.x = j.lean; m.head.rotation.x = j.head - j.lean * .7; m.aL.rotation.set(j.aL.x, j.aL.y, j.aL.z); m.aR.rotation.set(j.aR.x, j.aR.y, j.aR.z); m.lL.rotation.x = j.lL; m.lR.rotation.x = j.lR; m.mask.visible = !!p.mask;
  m.g.visible = p === holder || p.busyBody || p.star || cam.position.distanceTo(p.pos) > (p === focus || p === you && idle && !focus ? 1.7 : 5.2); // nobody's head blocks the shot
  // The cape streams behind however fast they're going
  p.vel ??= V(); p.was ??= p.pos.clone(); if (dt > 0) p.vel.lerp(p.pos.clone().sub(p.was).divideScalar(dt), 1 - Math.exp(-dt * 10)); p.was.copy(p.pos); const pace = clamp(Math.hypot(p.vel.x, p.vel.z) / 9), a = m.cape.geometry.attributes.position, q = m.cape.rest; for (let i = 0; i < a.count; i++) { const y = -q[i * 3 + 1] / 1.12, x = q[i * 3]; a.setXYZ(i, x * (1 + y * .28), q[i * 3 + 1] * (1 - pace * .45), -y * (.14 + pace * 1.0) - Math.sin(t * (3 + pace * 9) - y * 4 + x * 2) * .07 * y * (1 + pace)); } a.needsUpdate = true;
  if (p.trail && dt > 0) burst(chest(p), 4, [PINK, WHITE], 1.2, { g: 0, life: .5 }); };

// ------------------------------------------------------------------ the camera, which is really the director
let fit = 1, dockH = 0; const look = V(0, 1.8, 0), at = V(0, 5, 16);
const wide = (t) => { const a = Math.sin(t * .11) * .62; return [V(Math.sin(a) * 12.6 * fit, 4.7 + Math.sin(t * .17) * .8 + fit * .6, Math.cos(a) * 12.6 * fit), V(0, 1.55, 0), 1.7]; };
const chase = (p) => () => { const d = dirOf(p), s = V(d.z, 0, -d.x).multiplyScalar(d.x > 0 ? -1 : 1); if (s.z < -.2) s.negate(); return [p.pos.clone().addScaledVector(d, 2.2 * fit).addScaledVector(s, 4.4 * fit).add(V(0, 1.7, 2.2)), p.pos.clone().multiplyScalar(.45).add(V(0, 1.7, 0)), 5]; };
const duel = (d) => { const s = V(d.z, 0, -d.x); if (s.z < 0) s.negate(); return (t) => [s.clone().multiplyScalar(6.6 * fit).add(V(Math.sin(t * .8) * .6, 2.6, 1.5)).addScaledVector(d, 1.1), V(0, 2.35, 0), 5.5]; };
const crownShot = () => [V(2.8 * fit, 2.1, 7.6 * fit), cr.p.clone().lerp(V(0, 2.4, 0), .5), 4.6];
const hero = (p) => { const from = now; return () => { const a = -.5 + (now - from) / 2600; return [V(Math.sin(a) * 6.2 * fit, 2.7, Math.cos(a) * 6.2 * fit), V(0, 2.55, 0), 3.4]; }; };
let shot = wide, yaw = 0, tip = 0, turnedAt = -1e9, drag = null; const UP = V(0, 1, 0), now2ms = () => performance.now();
const direct = (dt, t) => { const [p, l, k] = (calm ? wide : shot)(t), e = 1 - Math.exp(-dt * k); at.lerp(p, e); look.lerp(l, 1 - Math.exp(-dt * k * 1.25)); shake *= Math.exp(-dt * 6.5); cam.position.copy(at).add(V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(shake * .55)); { const r = Math.hypot(cam.position.x, cam.position.z); if (r > 13) cam.position.y = Math.max(cam.position.y, (r - 14.5) * .713 + 3); } /* over the stands, never in them */ if (!drag && now2ms() - turnedAt > 2600) yaw *= Math.exp(-dt * 1.6); if (Math.abs(yaw) > .001 || Math.abs(tip) > .001) { cam.position.sub(look).applyAxisAngle(UP, yaw).add(look); cam.position.y = clamp(cam.position.y + tip, 1.1, 13); const r = Math.hypot(cam.position.x, cam.position.z); if (r > 13) cam.position.y = Math.max(cam.position.y, (r - 14.5) * .713 + 3); if (!drag && now2ms() - turnedAt > 2600) tip *= Math.exp(-dt * 1.6); } cam.lookAt(look); cam.rotation.z += rnd(-1, 1) * shake * .035; };

// ------------------------------------------------------------------ the picture
const comp = new EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: phone ? 2 : 4 })), bloom = new UnrealBloomPass(new T.Vector2(4, 4), .42, .6, .92);
const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, z: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;uniform float z,t;varying vec2 u;void main(){vec2 d=u-.5;float r=dot(d,d);vec2 o=d*r*(.012+z*.075);vec3 c=vec3(texture2D(tDiffuse,u-o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u+o).b);c*=1.-smoothstep(.16,.62,r)*.72;c+=(fract(sin(dot(u*(t+1.),vec2(12.99,78.23)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}' });
comp.addPass(new RenderPass(S, cam)); comp.addPass(bloom); comp.addPass(lens); comp.addPass(new OutputPass());
let dprCap = phone ? 1.6 : 1.75;
const size = () => { const w = innerWidth, h = innerHeight, topH = w > 760 ? 46 : 138, d = document.querySelector('.dock:not([hidden])'); dockH = d ? d.firstElementChild.offsetHeight + 12 : 0; const free = Math.max(h * .34, h - dockH - topH); const pr = Math.min(devicePixelRatio || 1, dprCap); R.setPixelRatio(pr); R.setSize(w, h, false); comp.setPixelRatio(pr); comp.setSize(w, h); cam.aspect = w / h; const a = w / free; fit = clamp(1.72 / a, 1, 2.3); cam.fov = 2 * Math.atan(Math.tan(19 * Math.PI / 180) * h / free) * 180 / Math.PI; const shift = (h - free) / 2 - topH; cam.setViewOffset(w, h, 0, shift, w, h); cam.updateProjectionMatrix(); };
let last = performance.now(), low = 0, frames = 0; const tmp = V();
const frame = (t) => { const real = Math.min(50, t - last); last = t; frames++; if (real > 34) { if (!manual && ++low > 70 && dprCap > .8) { dprCap *= .8; low = 0; size(); } } else low = Math.max(0, low - 1);
  if (slow.left > 0) slow.left -= real; const k = slow.left > 0 ? slow.k : 1, ms = paused ? 0 : real * speed * k, dt = ms / 1000, rt = real / 1000; now += ms;
  for (const j of [...jobs]) { if (j.run !== run) { jobs.splice(jobs.indexOf(j), 1); continue; } const e = Math.min(1, (now - j.at) / j.ms); j.fn(e); if (e >= 1) { jobs.splice(jobs.indexOf(j), 1); j.res(); } }
  if (!paused) tick?.(dt); gearUp(dt); for (const p of people) act(p, dt); if (holder && !cr.free) { holder.m.head.updateWorldMatrix(true, false); crown.position.set(0, 1.06, 0).applyMatrix4(holder.m.head.matrixWorld); crown.rotation.set(0, holder.m.g.rotation.y, 0); cr.p.copy(crown.position); } else { crown.position.copy(cr.p); if (!jobs.length || cr.spin === 0) crown.position.y += Math.sin(now / 520) * .1; crown.rotation.set(cr.tilt, cr.spin || now / 1400, 0); }
  crown.scale.setScalar(cr.free && cr.spin === 0 ? 1.35 : 1);
  // Glass
  const u = shield.u; u.t.value += dt; u.hitT.value += dt * 1.5; if (shatter > 0) { shatter += dt; u.out1.value = clamp(shatter / 1.25); if (shatter > 1.7) reform(); } else if (u.form.value < 1) u.form.value = Math.min(1, u.form.value + dt / 1.1); shield.rotation.y += dt * .05;
  const w0 = trial.u; w0.t.value += dt; w0.hitT.value += dt * 1.5; trial.rotation.y += dt * .25; rain(dt);
  // Bits, waves and light
  let n = 0; for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.l -= dt * 1.1; if (b.l <= 0) { bits.splice(i, 1); continue; } b.v.y -= b.g * dt; b.v.multiplyScalar(Math.exp(-dt * 1.1)); b.p.addScaledVector(b.v, dt); if (b.p.y < .05 && Math.hypot(b.p.x, b.p.z) < 9.6 && b.v.y < 0) { b.p.y = .05; b.v.y *= -.42; } O.position.copy(b.p); O.rotation.set(b.r + b.l * 7, b.r * 2 + b.l * 5, 0); O.scale.setScalar(b.s * Math.min(1, b.l * 2.5)); O.updateMatrix(); bm.setMatrixAt(n, O.matrix); bm.setColorAt(n++, tc.set(b.c).multiplyScalar(b.k * Math.min(1, b.l * 1.6))); } bm.count = n; bm.instanceMatrix.needsUpdate = true; bm.instanceColor.needsUpdate = true;
  for (const w of waves) if (w.visible) { w.t += dt * 1.7; if (w.t >= 1) { w.visible = false; continue; } w.scale.setScalar(.3 + w.size * (1 - (1 - w.t) ** 3)); w.material.color.copy(w.col).multiplyScalar((1 - w.t) ** 2 * 2.2); }
  heat = storm ? 2 : 1;
  hit.intensity *= Math.exp(-dt * 7); zap *= Math.exp(-rt * 4.5); hype *= Math.exp(-dt * 1.1); crowdU.t.value += dt; crowdU.hype.value = hype; floor.material[1].emissiveIntensity = .95 + hype * 1.5; spin1.rotation.z += dt * (.06 + hype * .5); spin2.rotation.z -= dt * (.1 + hype * .9); dust.rotation.y += dt * .012;
  beams.forEach((b, i) => { const q = now / 1000 * (.35 + i * .03) + i * 2.1; b.rotation.set(Math.sin(q) * .5 - b.position.z * .035, 0, Math.cos(q * .8) * .5 + b.position.x * .035); b.material.uniforms.k.value = .09 + hype * .12; });
  direct(paused ? 0 : rt * Math.min(speed, 2.5) * (slow.left > 0 ? .55 : 1), now / 1000);
  // Names and numbers sit over the 3D
  const W = innerWidth, H = innerHeight; for (const p of people) { tmp.copy(p.pos).add(V(0, p === holder ? 3.65 : 2.75, 0)).project(cam); const on = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && (p === holder ? !(idle && scene === 3) : (p === you || p.show) && (!idle || p === you || cam.position.distanceTo(p.pos) < cam.position.length() - 1.5)); p.tag.className = 'tag' + (on ? ' on' : '') + (p === holder ? ' king' : ''); p.tag.style.transform = `translate(${(tmp.x + 1) / 2 * W}px,${(1 - tmp.y) / 2 * H}px) translate(-50%,-100%)`; }
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t += dt; if (f.t > 1.25) { f.d.remove(); floats.splice(i, 1); continue; } tmp.copy(f.p).add(V(0, f.t * .9, 0)).project(cam); const s = f.t < .12 ? mix(2.2, 1, f.t / .12) : 1; f.d.style.transform = `translate(${clamp((tmp.x + 1) / 2 * W, 90, W - 90)}px,${clamp((1 - tmp.y) / 2 * H, 130, H)}px) translate(-50%,-50%) scale(${s}) rotate(-5deg)`; f.d.style.opacity = clamp((1.25 - f.t) * 4); }
  lens.uniforms.z.value = zap; lens.uniforms.t.value = t / 1000 % 10; if (!quiet) comp.render(); if (!manual) requestAnimationFrame(frame); };
// For filming: moves time on by hand
const mixdown = async (secs) => { const list = score; score = null; loud = true; ac = new OfflineAudioContext(2, Math.ceil(secs * 48000), 48000); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .85; out.connect(g).connect(ac.destination); for (const [k, at, ...a] of list) k === 't' ? tone(a[0], a[1], a[2], a[3], a[4], at) : noise(a[0], a[1], a[2], a[3], a[4], at); const b = await ac.startRendering(), l = b.getChannelData(0), o = new Int16Array(l.length); for (let i = 0; i < l.length; i++) o[i] = clamp(l[i], -1, 1) * 32767; let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
let sq = 0; const reel = async (ms, skip) => { manual = true; quiet = !!skip; score ??= []; while (sq * STEP < clock + ms / 1000) { step(sq, sq * STEP - clock); sq++; } frame(last + ms); clock += ms / 1000; for (const a of document.getAnimations()) { a.pause(); const e = a.effect.getComputedTiming().endTime; if (a.currentTime + ms >= e) a.finish(); else a.currentTime += ms; } await new Promise((r) => setTimeout(r)); };
const film = async (ms) => { manual = true; for (let i = 0; i < ms; i += 25) { quiet = i + 25 < ms; frame(last + 25); await new Promise((r) => setTimeout(r)); } quiet = false; };

// ------------------------------------------------------------------ Round 1, as it happened
const tell = (e) => { $('nt').textContent = e.t; $('ns').textContent = e.s; $('nf').hidden = !e.who; if (e.who) $('nf').src = pix[e.who].toDataURL(); const c = $('call'); c.classList.remove('in2'); void c.offsetWidth; c.classList.add('in2'); };
const price = (n) => { const el = $('pn'), from = Number(el.dataset.n || n); el.dataset.n = n; over(500, (k) => { el.textContent = ada(Math.round(mix(from, n, smooth(k)))); }); };
const settle1 = (k) => { down(); document.body.classList.add('story'); $('r2').hidden = true; clear(); tape(null); shield.build(plain); let cost = 63486; for (let i = 0; i < k; i++) { const e = EVENTS[i]; if (e.who && !who(e.who)) add(e.who); if (e.kind === 'break') who(e.who).mask = true; if (e.kind === 'take' || e.kind === 'self') holder = who(e.who); if (e.kind === 'free') holder = null; if (e.price) cost = e.price; if (i === k - 1) tell(e); } for (const p of people) { p.pos.copy(p.home); rest(p); p.m.g.rotation.y = p.ry; } if (holder) { holder.pos.copy(top); holder.ry = 0; pose(holder, 'proud'); cr.free = false; } $('pn').dataset.n = cost; $('pn').textContent = ada(cost); };
// The recap only stops for the big moments: the first time each person takes the crown, the break-ins, and the end.
const BIG = (() => { const met = new Set(), last = EVENTS.findLastIndex((e) => e.kind === 'take'); return EVENTS.map((e, i) => { const first = e.kind === 'take' && !met.has(e.who); if (first) met.add(e.who); return first || i === last || e.kind === 'break' || e.kind === 'win'; }); })();
const replay1 = async (from = 0) => { label('Recap: Round 1'); settle1(from); speed = PACE; tintFor(from); seat(); const mine = run; if (!from) { banner('ROUND 1', SUN); say('', 'It starts here', 'One contract that keeps people’s money safe. Make it cheaper, and you wear the crown. This all really happened.'); shot = wide; await wait(3600); }
  for (let i = from; i < EVENTS.length && mine === run; i++) { const e = EVENTS[i]; if (!BIG[i]) { credit(e.who, OLD1[e.kind]); continue; } let p = e.who && who(e.who); const before = Number($('pn').dataset.n); people.forEach((q) => { q.show = false; });
    if (e.who && !p) { p = add(e.who); p.pos.copy(p.home).multiplyScalar(1.5).setY(9); p.busyBody = true; p.show = true; shot = chase(p); pose(p, 'jump'); face(p, V()); await leap(p, p.home, 520, 0, 0, (k) => k * k); sfx.land(); jolt(.2); wave(p.home.clone().add(V(0, .03, 0)), COL[e.who][0], 3.6); burst(p.home, 22, [COL[e.who][0], WHITE], 5, { up: .2 }); rest(p); await wait(260); }
    tell(holder && e.kind === 'take' && !e.s.includes(holder.login) ? { ...e, s: 'Takes the crown.' } : e); $('pl').textContent = `Cost to use it, ${e.day.replace(/ \d+ \w+$/, '')} ${e.at}`; $('hn').textContent = ''; if (p) p.show = true; const saved = e.price && e.kind !== 'free' ? `-${Math.max(1, Math.round((1 - e.price / before) * 100))}%` : '';
    if (e.kind === 'take') { setTimeout(() => {}, 0); wait(holder ? 900 : 600).then(() => price(e.price)); await approach(p, 3.9); ripple(dirOf(p), SUN); await take(p, saved); }
    else if (e.kind === 'self') { shot = hero(p); price(e.price); pose(p, 'crouch'); await wait(150); pose(p, 'upper'); const c = p.pos.clone().add(V(0, 2.4, 0)); burst(c, 36, [SUN, WHITE], 6); flash(c, SUN, 70); number(saved, c.clone().add(V(0, .9, 0))); wave(V(0, DAIS + .03, 0), SUN, 5); sfx.crown(); hype = .7; await leap(p, top, 430, .9, Math.PI * 2); pose(p, 'proud'); await wait(260); }
    else if (e.kind === 'miss') { await blocked(p); rest(p); }
    else if (e.kind === 'break') { p.mask = true; const d = await smash(p, 'BROKEN', '#FF9DBB'); shot = duel(d); pose(p, 'cheer'); await leap(p, d.clone().multiplyScalar(4.4), 700, 2.4, -Math.PI * 2); wave(d.clone().multiplyScalar(4.4).add(V(0, .03, 0)), PINK, 4); sfx.land(); pose(p, 'cheer'); await wait(1100); rest(p); }
    else if (e.kind === 'win') { banner('WINNER', SUN); shot = hero(p); sfx.crown(); sfx.roar(); for (let k = 0; k < 6; k++) { hype = 1.6; const c = V(rnd(-5, 5), rnd(5, 8), rnd(-5, 2)); burst(c, 80, [pick([SUN, PINK, SKY]), WHITE], 8, { g: 5, life: 1.3 }); flash(c, SUN, 70); pose(p, 'cheer'); await wait(520); } pose(p, 'proud'); }
    else if (e.kind === 'free') { banner('ROUND 2', SUN); price(e.price); const h = holder; if (h) { h.busyBody = true; crownFly(null); pose(h, 'jump'); leap(h, h.home, 700, 2.2, Math.PI * 2).then(() => rest(h)); } shot = crownShot; reform(); shield.u.tint.value.set('#ffd27a'); hype = 1.4; sfx.roar(); await wait(1900); }
    else if (e.kind === 'note') { shot = p === holder ? hero(p) : chase(p); pose(p, 'cheer'); sfx.ping(); burst(p.pos.clone().add(V(0, 2.8, 0)), 30, [SKY, WHITE], 4, { g: 4 }); await wait(1300); if (p !== holder) rest(p); else pose(p, 'proud'); }
    credit(e.who, OLD1[e.kind]);
    await wait(e.kind === 'self' ? 60 : e.kind === 'miss' ? 80 : 260); if (i % 4 === 3) { shot = wide; await wait(700); } }
  if (mine === run) { shot = wide; await wait(900); } };
const OLD1 = { take: 'crown', self: 'crown', break: 'robbery', miss: 'safe', note: 'find' };
// ------------------------------------------------------------------ Round 2: every contract, cost and time is from the thread
let R2 = []; const OURS = { who: 'Ours', bytes: 443, mem: 72139, cpu: 30007930, cost: ROUND2.today, hex: OURS_HEX }, num = (n) => n.toLocaleString('en-GB'), hexBytes = (h) => h.match(/../g).map((x) => parseInt(x, 16)), clock12 = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Europe/London' }).replace(' ', '');
const ago = (ms) => { const s = Math.round(ms / 1000), m = Math.round(s / 60), h = Math.floor(m / 60); return s < 90 ? `${s} seconds` : m < 60 ? `${m} minutes` : `${h} hour${h > 1 ? 's' : ''}${m % 60 ? ` ${m % 60} minutes` : ''}`; };
const ROWS = [['bytes', 'Bytes'], ['mem', 'Memory'], ['cpu', 'Steps'], ['cost', 'Lovelace']];
/** The two contracts side by side. */
const tape = (a, b, shown = 1) => { $('tape').hidden = !a; if (!a) return; $('ta').textContent = a.who; $('tb').textContent = b ? b.who : ''; ROWS.forEach(([k], i) => { const row = $('rows').children[i], done = b && shown > i / 4; row.children[0].textContent = num(a[k]); row.children[2].textContent = done ? num(b[k]) : b ? '…' : ''; row.children[2].className = done ? (b[k] < a[k] ? 'less' : 'more') : ''; row.children[0].className = done && a[k] < b[k] ? 'less' : ''; }); };
let noticed = -1e9;
/** Says that something has happened. In the game it steps aside after a few seconds, for the scoreboard. */
const say = (who, t, s) => { noticed = now; $('nt').textContent = t; $('ns').textContent = s; $('nf').hidden = !who; if (who) $('nf').src = (pix[who] ??= made(who)).toDataURL(); const c = $('call'); c.classList.remove('in2'); void c.offsetWidth; c.classList.add('in2'); };
const status = (t, k) => { $('st').textContent = t; $('sb').style.width = `${(k ?? 0) * 100}%`; };
const code = (t) => { $('code').textContent = t; }, crownOf = (i) => (i > 0 ? R2[i - 1] : OURS);
const seat = () => { you = who(myName()) ?? add(myName()); you.tag.textContent = 'You'; you.tag.style.color = '#ff9dbb'; you.pos.copy(you === holder ? top : you.home); sofar = {}; lasted = {}; };
let lasted = {};
/** Time on the crown, as the story reaches whoever took it next. */
const lasts = (n, ms) => { if (!n) return; const was = hours(lasted[n]); lasted[n] = (lasted[n] ?? 0) + Math.max(0, ms); const up = hours(lasted[n]) - was; if (up < 1) return; sofar[n] = (sofar[n] ?? 0) + up; const p = who(n); if (p) { kit(p, levelOf(sofar[n])); number(`+${up}h`, p.pos.clone().add(V(0, 3.2, 0))); } };
const settle2 = (k) => { down(); clear(); const c = crownOf(k); for (const e of R2.slice(0, k)) if (!who(e.who)) add(e.who); for (const p of people) { p.pos.copy(p.home); rest(p); p.m.g.rotation.y = p.ry; } shield.u.tint.value.set(SKY); shield.build(hexBytes(c.hex)); if (k) { holder = who(c.who); holder.pos.copy(top); holder.ry = 0; pose(holder, 'proud'); cr.free = false; } $('pn').dataset.n = c.cost; $('pn').textContent = ada(c.cost); tape(c); code(c.hex); status(k ? `${c.who} has the crown` : 'Nobody has the crown yet'); if (k) say(c.who, `${c.who}, ${ada(c.cost)}`, `Since ${clock12(c.at)}.`); };
const testShot = (p) => { const from = now; return () => { const d = dirOf(p), a = Math.atan2(d.x, d.z) + (d.x > 0 ? -1 : 1) * (.55 + (now - from) / 5200), f = Math.max(1, fit * .82); return [p.home.clone().add(V(Math.sin(a) * 6.6 * f, 2.1, Math.cos(a) * 6.6 * f)), p.home.clone().add(V(0, 1.45, 0)), 3.6]; }; };
const entry = async (i) => { const e = R2[i], old = crownOf(i); let p = who(e.who); people.forEach((q) => { q.show = false; });
  if (!p) { p = add(e.who); p.pos.copy(p.home).multiplyScalar(1.5).setY(9); } p.show = true; p.busyBody = true;
  if (p === holder) { cr.free = true; cr.p.set(0, DAIS + 1.6, 0); holder = null; } // beating your own: step down and earn it again
  shot = testShot(p); pose(p, 'jump'); face(p, V()); const far = p.pos.distanceTo(p.home) > 1; if (far) { await leap(p, p.home, 620, p.pos.y > 4 ? 0 : 2.4, 0, p.pos.y > 4 ? (k) => k * k : (k) => k); sfx.land(); jolt(.2); wave(p.home.clone().add(V(0, .03, 0)), COL[e.who][0], 3.6); burst(p.home, 22, [COL[e.who][0], WHITE], 5, { up: .2 }); } pose(p, 'idle'); p.busyBody = true; face(p, V(p.pos.x * .4, 0, 9));
  // The contract goes up, one pane for each byte
  const gap = i ? `${ago(Date.parse(e.at) - Date.parse(old.at))} after ${old.who === e.who ? 'their last one' : `${old.who}'s`}` : 'the first entry of the round'; say(e.who, `${e.who} posts a contract`, `${clock12(e.at)}, ${gap}.${e.made ? ` Made with ${e.made}.` : ''}`); tape(old, e, 0); status(`${e.bytes} bytes. Building the shield, one pane for each.`);
  trial.build(hexBytes(e.hex)); trial.position.copy(p.home).add(V(0, 1.32, 0)); trial.u.tint.value.set(SUN); trial.u.form.value = 0; trial.visible = true; const line = `/cheaper ${e.hex}`;
  await over(1700, (k) => { trial.u.form.value = k; code(line.slice(0, Math.ceil(line.length * k))); if (Math.random() < .3) sfx.tap(); }); await wait(250);
  // The judge
  pose(p, 'guard'); storm = { at: trial, due: 0, rate: 95, c: '#7db8ff' }; hype = .5; const t0 = now; await over(3600, (k) => { status(`The judge: ${num(Math.floor(e.checks * k))} of ${num(e.checks)} transactions`, k); tape(old, e, k); jolt(.03); if ((now - t0) % 160 < 26) sfx.ping(); }); storm = null; status(`Safe. All ${num(e.checks)} answers match the real contract.`, 1); banner('SAFE', '#9fe8b8'); sfx.crown(); hype = 1; ripple(V(0, 1, 0), SUN, trial); pose(p, 'cheer'); await wait(1000);
  // Cheaper, so the old shield comes down
  over(420, (k) => { trial.u.form.value = 1 - k; }).then(() => { trial.visible = false; }); if (holder) { status(`${num(old.cost - e.cost)} lovelace cheaper than ${old.who}. Their shield comes down.`, 1); over(700, (k) => { shield.u.form.value = 1 - k; }); } else over(500, (k) => { shield.u.form.value = 1 - k; });
  wait(1000).then(() => price(e.cost)); await approach(p, 3.9); shield.u.form.value = .0001; await take(p, `-${((1 - e.cost / old.cost) * 100).toFixed(1)}%`, true); say(e.who, `${e.who} takes the crown`, flex(e, old));
  shield.build(hexBytes(e.hex)); shield.u.form.value = .002; tape(e); code(e.hex); status(`${old.bytes - e.bytes} byte${old.bytes - e.bytes === 1 ? '' : 's'} gone. ${((1 - e.cost / OURS.cost) * 100).toFixed(1)}% cheaper than where it all started.`, 1 - e.cost / OURS.cost); await wait(3000); };
/** What they did, in plain words where they've said, or in numbers. */
const flex = (e, old) => e.trick || (old && old.bytes > e.bytes ? `${num(old.bytes - e.bytes)} byte${old.bytes - e.bytes === 1 ? '' : 's'} smaller than the one it beat.` : `Cheaper to run, at ${num(e.cost)} lovelace a payout.`);
const arrive = async (e) => { people.forEach((q) => { q.show = false; }); let p = who(e.who); if (!p) { p = add(e.who); p.pos.copy(p.home).multiplyScalar(1.5).setY(9); } p.show = true; p.busyBody = true; shot = testShot(p); if (p.pos.distanceTo(p.home) > 1) { pose(p, 'jump'); face(p, V()); await leap(p, p.home, 620, p.pos.y > 4 ? 0 : 2.4); sfx.land(); jolt(.2); } pose(p, 'idle'); p.busyBody = true; return p; };
/** A robbery that worked: the shield goes, and so does the crown. */
const robbery = async (i) => { const e = R2[i], p = await arrive(e); tape(null); p.mask = true; say(e.who, `${e.who} goes for ${e.from}`, `They've had the crown for ${ago(e.held)}.`); code('/break'); status('One transaction is all it takes'); await wait(1300); await smash(p, 'ROBBED', '#FF9DBB'); await take(p, '', true); shield.visible = !e.fixBy; say(e.who, `${e.who} robbed ${e.from}`, `They found one transaction that ${e.from}'s contract gets wrong.`); status(e.fixBy ? `An hour to post a fix, until ${clock12(e.fixBy)}` : 'And they posted a fix in time', e.fixBy ? 0 : 1); await wait(3200); if (!e.fixBy) { reform(); shield.build(hexBytes(e.hex)); shield.u.form.value = .002; price(e.cost); code(e.hex); banner('FIXED', '#9fe8b8'); sfx.crown(); await wait(1600); } p.mask = false; };
/** Nobody fixed it, so it goes to the cheapest contract still standing. */
const handDown = async (i) => { const e = R2[i], h = holder; if (h) { cr.free = true; cr.p.set(0, DAIS + 1.6, 0); holder = null; h.busyBody = true; await leap(h, h.home, 700, 2.2); rest(h); } shield.visible = true; const p = await arrive(e); tape(e); status('Nobody posted a fix in time'); say(e.who, `The crown goes to ${e.who}`, 'Theirs is the cheapest contract still standing.'); await approach(p, 3.9); shield.u.form.value = .0001; await take(p, '', true); shield.build(hexBytes(e.hex)); shield.u.form.value = .002; price(e.cost); code(e.hex); await wait(2000); };
const happen = async (i) => { const e = R2[i], prev = R2[i - 1]; if (prev) lasts(prev.who, Date.parse(e.at) - Date.parse(prev.at)); $('pl').textContent = `Cost to use it, ${dayOf(e.at)} ${clock12(e.at)}`; await ({ robbery, standing: handDown }[e.how] ?? entry)(i); credit(e.who, e.how === 'robbery' ? 'robbery' : e.how === 'standing' ? null : 'crown'); };
const dayOf = (at) => new Date(at).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'Europe/London' });
/** Somebody who had a go, and didn't get it. */
const attempt = async (m) => {
  const p = await arrive(m), robbing = m.kind === 'held', them = holder?.login; $('pl').textContent = `Cost to use it, ${dayOf(m.at)} ${clock12(m.at)}`;
  say(m.who, robbing ? `${m.who} tries to rob ${them === m.who ? 'their own' : them}` : `${m.who} goes for the crown`, robbing ? 'One transaction, straight at the contract.' : m.kind === 'safe' ? `With a contract that costs ${ada(m.cost)}.` : 'With a new contract.'); status(robbing ? 'The judge tries it on both contracts' : 'The judge checks more than 50,000 transactions');
  await wait(1200); if (p !== holder) { face(p, V()); for (let k = 0; k < 4; k++) { volley(p); await wait(260); } await blocked(p); p.busyBody = false; } else { ripple(V(0, 0, 1), WHITE); await wait(700); }
  shot = wide; banner(m.kind === 'unsafe' ? 'NOT SAFE' : robbing ? 'IT HOLDS' : 'SO CLOSE', m.kind === 'unsafe' ? '#FF9DBB' : SUN); sfx.roar();
  say(m.who, robbing ? `${them}'s contract holds` : m.kind === 'unsafe' ? 'Cheap, but not safe' : `Safe${m.place ? `, and number ${m.place}` : ', but not enough'}`, robbing ? 'It gave the right answer.' : m.kind === 'unsafe' ? 'The judge found a transaction it gets wrong.' : m.needs ? `The crown needed ${ada(m.needs)} or less.` : 'It has to beat the crown by 1%.'); status(''); credit(m.who, m.kind); await wait(3200); if (people.includes(p) && p !== holder) rest(p);
};
/** These crowns, one after another, without the judging. */
const quickly = async (list, first) => { const mine = run;
  for (const [k, e] of list.entries()) {
    const old = crownOf(first + k), p = await arrive(e); if (mine !== run) return; $('pl').textContent = `Cost to use it, ${dayOf(e.at)} ${clock12(e.at)}`;
    say(e.who, e.how === 'robbery' ? `${e.who} robbed ${e.from}` : `${e.who} took the crown`, e.how === 'robbery' ? 'One transaction was all it took.' : e.how === 'standing' ? 'Theirs was the cheapest still standing.' : `${ada(old.cost - e.cost)} cheaper than ${old === OURS ? 'the original' : old.who === e.who ? 'before' : old.who}.`);
    await approach(p, 3.9); shield.u.form.value = .0001; await take(p, e.how === 'robbery' ? 'ROBBED' : e.how === 'standing' ? '' : `-${((1 - e.cost / old.cost) * 100).toFixed(1)}%`, true); if (mine !== run) return; if (e.hex) shield.build(hexBytes(e.hex)); shield.u.form.value = .002; shot = wide; credit(e.who, e.how === 'robbery' ? 'robbery' : e.how === 'standing' ? null : 'crown'); price(e.cost); await wait(700);
  }
};
/** How the crown got to whoever has it, in a few seconds. It plays behind the button, so nobody has to wait for it. */
const recap = async () => {
  const list = R2.slice(-4), first = R2.length - list.length; settle2(first); document.body.classList.add('ready', 'recap'); label('Recap'); const mine = run; speed = 1.7; shot = wide; await wait(500);
  await quickly(list, first); if (mine === run) podium();
};
// ------------------------------------------------------------------ you against the champion
/** What a fighter gets, and at which level. Levels only come from real moves, so all of this is earned. */
const UNLOCKS = [[2, 'Power gloves'], [3, 'Shoulder cannon'], [4, 'Second cannon'], [5, 'AI drone'], [6, 'Jet wings'], [7, 'Second drone'], [8, 'Big cannon'], [10, 'Gold armour'], [12, 'Third drone'], [14, 'Fourth drone'], [17, 'Fifth drone'], [20, 'Sixth drone']];
const IRON = M('#27345f', { metalness: .75, roughness: .35, envMapIntensity: 1.5 }), PALE = M('#dfe6ff', { metalness: .3, roughness: .4 }), GEAR = {};
/** Puts a fighter in the gear for their level. What's new pops on. */
const kit = (p, lv, quietly) => {
  const old = p.lv ?? 0; for (const q of p.gear?.on[8] ?? []) q.visible = p !== holder; if (old === lv) return; p.lv = lv; const tier = UNLOCKS.filter(([n]) => n <= lv).length; if (p.tier === tier) return; const was = p.tier ?? 0; p.tier = tier;
  p.gear ??= { on: {}, guns: [], bots: [], jets: [] }; const { body, aL, aR, g } = p.m, c = p === you ? '#ff5f95' : COL[p.login]?.[0] ?? SUN, lit = (GEAR[c] ??= glow(c, 2.1)), pair = [aL, aR];
  const group = (to, x, y, z) => { const q = new T.Group(); q.position.set(x, y, z); to.add(q); return q; };
  const gun = (to, x, y, z, k = 1) => { const q = group(to, x, y, z); mesh(rb(.34 * k, .34 * k, .62 * k, .08), IRON, { to: q, cast: true }); mesh(new T.CylinderGeometry(.11 * k, .14 * k, .62 * k, 14), PALE, { to: q, cast: true, rx: Math.PI / 2, at: [0, 0, .5 * k] }); mesh(new T.TorusGeometry(.13 * k, .035 * k, 8, 20), lit, { to: q, at: [0, 0, .82 * k] }); mesh(rb(.1 * k, .06 * k, .4 * k, .02), lit, { to: q, at: [0, .19 * k, 0] }); const tip = group(q, 0, 0, .9 * k); p.gear.guns.push({ q, tip, z, kick: 0, k }); return q; };
  const bot = (n) => { const q = group(g, 0, 2.5, 0); mesh(rb(.5, .36, .44, .11), PALE, { to: q, cast: true }); mesh(rb(.4, .15, .06, .03), lit, { to: q, at: [0, .02, .22] }); mesh(new T.CylinderGeometry(.34, .34, .035, 20), IRON, { to: q, at: [0, .27, 0] }); mesh(new T.CylinderGeometry(.045, .045, .2, 8), IRON, { to: q, rx: Math.PI / 2, at: [0, -.16, .26] }); const tip = group(q, 0, -.16, .42); p.gear.guns.push({ q, tip, z: null, kick: 0, k: .7 }); p.gear.bots.push({ q, n }); return q; };
  const make = {
    2: () => pair.map((a) => { const q = group(a, 0, -.52, .02); mesh(rb(.46, .42, .5, .13), IRON, { to: q, cast: true }); mesh(rb(.36, .12, .08, .03), lit, { to: q, at: [0, -.05, .25] }); mesh(rb(.48, .07, .52, .03), lit, { to: q, at: [0, .2, 0] }); return q; }),
    3: () => [gun(body, .92, .66, 0)], 4: () => [gun(body, -.92, .66, 0)], 8: () => [gun(body, 0, 2.02, -.1, 1.9)],
    6: () => [-1, 1].map((x) => { const q = group(body, x * .42, .46, -.36); q.rotation.set(-.25, x * .5, x * -.55); mesh(rb(1.25, .4, .09, .04), PALE, { to: q, cast: true, at: [x * .62, .12, 0] }); mesh(rb(1.05, .09, .11, .03), lit, { to: q, at: [x * .62, -.07, 0] }); const f = mesh(new T.ConeGeometry(.13, .7, 12), lit, { to: q, at: [x * .2, -.5, 0] }); f.rotation.x = Math.PI; p.gear.jets.push(f); return q; }),
    10: () => { for (const x of [...body.children, ...aL.children, ...aR.children, ...p.m.lL.children, ...p.m.lR.children]) if (x.isMesh && x !== p.m.cape) x.material = gold; return []; },
  };
  for (const [n] of UNLOCKS) { if (n > lv || p.gear.on[n]) continue; const parts = (make[n] ?? (() => [bot(p.gear.bots.length)]))(); p.gear.on[n] = parts; if (!quietly && was < tier) parts.forEach((q) => { q.scale.setScalar(.01); over(480, (k) => q.scale.setScalar(Math.max(.01, 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2))); }); }
};
const gearUp = (dt) => { for (const p of people) { const e = p.gear; if (!e) continue; for (const q of e.on[8] ?? []) q.visible = p !== holder; const t = now / 1000 + p.t; for (const b of e.bots) { const a = b.n * 2.4 + 1.1; b.q.position.set(Math.sin(a) * (1.35 + (b.n % 3) * .3), 2.45 + (b.n % 2) * .55 + Math.sin(t * 2.2 + b.n * 1.7) * .13, Math.cos(a) * .7 - .2); b.q.rotation.z = Math.sin(t * 1.7 + b.n) * .12; } for (const f of e.jets) f.scale.y = .8 + Math.random() * .5; for (const u of e.guns) { u.kick *= Math.exp(-dt * 11); if (u.z !== null) u.q.position.z = u.z - u.kick * .3 * u.k; } } };
/** Fires everything they've got at the shield. */
const volley = (p) => { const c = p === you ? PINK : COL[p.login]?.[0] ?? PINK, shoot = (a, k) => { if (shots.length > MAXT - 12) return; shots.push({ p: a, v: shield.position.clone().add(V(rnd(-1.2, 1.2), rnd(-1.2, 1.2), 0)).sub(a).normalize().multiplyScalar(24), l: 1, sh: shield, c, k }); }; pose(p, pick(['punchL', 'punchR'])); shoot(chest(p), p === you ? 5 : 3); burst(chest(p), 4, [WHITE], 3, { life: .3 }); for (const u of p.gear?.guns ?? []) { if (Math.random() < .3) continue; u.kick = 1; const a = u.tip.getWorldPosition(new T.Vector3()); shoot(a, 5); if (u.k > 1) for (let q = 0; q < 3; q++) shoot(a.clone().add(V(rnd(-.2, .2), rnd(-.2, .2), 0)), 6); burst(a, 5, [c, WHITE], 3, { life: .25, size: .7 }); } setTimeout(() => { if (idle && p !== holder && !p.busyBody) rest(p); }, 300); };
let you = null, idle = false, scene = 0, me = { signedIn: false, login: '' }, sofar = {};
/** Every move so far, and what everybody has earned from them. */
let moves = [], got = {}, had = {}, tallied = 0; const mine = () => got[me.login] ?? 0, LASTS = Date.parse(ROUND2.ends) + 24 * 3600e3;
const heldSince = () => Math.max(0, Math.min(Date.now(), LASTS) - Date.parse(now2().at));
const tally = () => { tallied = performance.now(); had = plus(held1, holding(R2.map((e) => ({ who: e.who, at: Date.parse(e.at) })), Math.min(Date.now(), LASTS))); got = pointsOf([...round1, ...(moves.length ? moves : R2.map((e) => ({ who: e.who, kind: e.how === 'robbery' ? 'robbery' : 'crown' })))], had); };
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
/** Whoever has just arrived drops in, and whoever has left hops out. */
const mingle = async (quietly) => {
  const want = crowd.slice(0, MOST).map((p) => p.login), token = run;
  for (const n of [...guests]) { if (want.includes(n)) { gone[n] = 0; continue; } gone[n] = (gone[n] ?? 0) + 1; const p = who(n); if (gone[n] < 3) continue; guests.delete(n); if (p && p !== holder && p !== you && !got[n]) { p.busyBody = true; pose(p, 'jump'); leap(p, p.home.clone().multiplyScalar(1.6).setY(9), 700).then(() => { S.remove(p.m.g); p.tag.remove(); const k = people.indexOf(p); if (k >= 0) people.splice(k, 1); spots(); }); } }
  const fresh = want.filter((n) => !guests.has(n)); if (!fresh.length) return;
  fresh.forEach((n) => guests.add(n)); await faces(fresh); if (token !== run) { if (!idle) fresh.forEach((n) => guests.delete(n)); return; }
  fresh.forEach((n, k) => { gone[n] = 0; if (n === holder?.login) return; const old = who(n), p = old ?? add(n); p.show = true; kit(p, levelOf(got[n] ?? 0), true); if (quietly) { p.pos.copy(p.home); rest(p); return; } const c = COL[n]?.[0] ?? SUN; p.busyBody = true; if (!old) p.pos.copy(p.home).setY(12); pose(p, 'jump'); leap(p, p.home, 650, old ? 2 : 0, old ? Math.PI * 2 : 0, old ? undefined : (x) => x * x).then(() => { sfx.land(); jolt(.18); wave(p.home.clone().add(V(0, .03, 0)), c, 4); burst(p.home, 34, [c, WHITE], 6, { up: .2 }); pose(p, 'cheer'); hype = Math.max(hype, .8); setTimeout(() => { if (idle && people.includes(p)) rest(p); }, 1500); }); if (!k) { joined = now; say(n, fresh.length > 1 ? `${n} and ${fresh.length - 1} more joined` : `${n} joined`, got[n] ? `Level ${levelOf(got[n])}. They’ve earned that.` : `${num(here)} of you are here now.`); } });
};
let joined = -1e9;
const down = () => { idle = false; document.body.classList.remove('ready', 'idle', 'recap', 'story'); speed = 1; $('skip').textContent = 'Skip to the game'; shield.visible = true; storm = null; tick = null; focus = null; key.position.set(3, 17, 9); };
/** The real judge, for trying a move by hand. It only loads when somebody does. */
let judge = null; const askJudge = (tx) => new Promise((ok) => { const id = now2().id; if (judge?.id !== id) { judge?.w.terminate(); try { judge = { id, w: new Worker(window.ATTACKER) }; judge.w.postMessage({ start: [now2().hex, OURS.hex] }); } catch { ok({ no: 'This browser can’t run the judge.' }); return; } } judge.w.onmessage = ({ data }) => ok(data.said); judge.w.onerror = (e) => { e.preventDefault(); ok({ no: 'This browser can’t run the judge.' }); }; judge.w.postMessage({ tx }); setTimeout(() => ok({ no: 'The judge is still loading. Try again in a moment.' }), 12000); });
const small = (t) => t.replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase()), nextOf = (lv) => UNLOCKS.find(([n]) => n > lv), myName = () => me.login || 'You', champ = () => now2().who, mineIsUp = () => champ() === me.login;
let started = false, focus = null;
const count = (l, one, many = `${one}s`) => (l.length ? `${l.length} ${l.length === 1 ? one : many}` : '');
/** What somebody has done to get where they are. */
const record = (n) => { const all = [...round1, ...moves].filter((m) => m.who === n), of = (...k) => all.filter((m) => k.includes(m.kind)); return [count(of('crown', 'fix'), 'crown'), count(of('robbery'), 'break-in'), count(of('safe', 'unsafe', 'held'), 'near miss', 'near misses'), count(of('find'), 'bug found', 'bugs found'), hours(had[n]) ? `${hours(had[n])} hour${hours(had[n]) === 1 ? '' : 's'} on the crown` : ''].filter(Boolean).join(', '); };
const clockOf = (ms) => { const q = Math.floor(ms / 60e3), h = Math.floor(q / 60), d = Math.floor(h / 24); return d ? `${d}d ${h % 24}h` : h ? `${h}h ${q % 60}m` : `${q}m`; };
/** Somebody's numbers, all from GitHub. */
const statsOf = (n) => { const all = [...round1, ...moves].filter((m) => m.who === n), of = (...k) => all.filter((m) => k.includes(m.kind)).length, best = all.filter((m) => m.cost).sort((a, b) => a.cost - b.cost)[0], order = Object.entries(got).sort((a, b) => b[1] - a[1]).map(([x]) => x), at = order.indexOf(n) + 1; return { rank: at || order.length + 1, among: order.length + (at ? 0 : 1), crowns: of('crown', 'fix'), robberies: of('robbery'), misses: of('safe', 'unsafe', 'held'), hours: hours(had[n]), best: best?.cost ?? 0 }; };
const nth = (n) => `${n}${['th', 'st', 'nd', 'rd'][(n % 100 >> 3 ^ 1) && n % 10] || 'th'}`, tiles = (el, list) => { const key = list.join('|'); if (el.dataset.key === key) return; el.dataset.key = key; el.replaceChildren(...list.map(([v, l]) => { const d = document.createElement('div'), b = document.createElement('b'), t = document.createElement('span'); b.textContent = v; t.textContent = l; d.append(b, t); return d; })); };
const DID = { crown: 'took the crown', fix: 'fixed it and kept the crown', robbery: 'robbed the crown', safe: 'missed the crown', unsafe: 'wasn’t safe', held: 'tried a robbery and missed' }, brief = (ms) => { const q = Math.max(0, Math.floor(ms / 60e3)); return q < 1 ? 'just now' : q < 60 ? `${q}m ago` : q < 48 * 60 ? `${Math.floor(q / 60)}h ago` : `${Math.floor(q / 1440)}d ago`; };
/** Everybody going for the crown: whoever has made a move, or is here now. The furthest along come first. */
const field = () => { const p = { ...got }; for (const x of crowd) p[x.login] ??= 0; delete p[me.login]; p[myName()] = mine(); delete p[champ()]; return Object.entries(p).map(([n, b]) => ({ n, b, mine: n === myName() })).sort((x, y) => y.b - x.b || y.mine - x.mine || (x.n < y.n ? -1 : 1)); };
const line2 = () => {
  const all = field(), fits = innerWidth > 760 ? 8 : Math.max(3, Math.floor((innerWidth - 120) / 60)), kept = all.slice(0, fits), self = all.find((x) => x.mine); if (self && !kept.includes(self)) kept[kept.length - 1] = self;
  const up = waiting2() ? 'Robbed' : clockOf(heldSince()), key = [champ(), up, all.length, ...kept.map((x) => x.n + (x.b ? levelOf(x.b) : ''))].join(); if (line2.key === key) return; line2.key = key;
  const one = (n, label, chip, kind) => { const d = document.createElement('div'), i = document.createElement('img'), b = document.createElement('b'); d.className = kind; i.src = (pix[n] ??= made(n)).toDataURL(); i.alt = ''; b.textContent = label; d.append(i, b); if (chip) { const c = document.createElement('span'); c.textContent = chip; d.append(c); } return d; };
  const more = document.createElement('p'); more.textContent = `+${all.length - kept.length}`; $('vs').replaceChildren(one(champ(), mineIsUp() ? 'You' : champ(), up, 'king'), ...kept.map((x) => one(x.n, x.mine ? 'You' : x.n, x.b ? `Lv ${levelOf(x.b)}` : '', x.mine ? 'me' : '')), ...(all.length > kept.length ? [more] : []));
};
/** The scoreboard: what it takes, how you're doing (or whoever you've tapped), and what happened last. */
const card = () => {
  if (performance.now() - tallied > 15_000) { const was = got[champ()]; tally(); if (started && got[champ()] > was && holder) { number(`+${got[champ()] - was}`, holder.pos.clone().add(V(0, 3.4, 0))); sfx.crown(); kit(holder, levelOf(got[champ()])); } }
  line2(); document.body.classList.toggle('notice', started && now - noticed < 5200);
  const c = now2(), up = mineIsUp(), tries = moves.filter((m) => ['safe', 'unsafe', 'held'].includes(m.kind) && m.who !== c.who && Date.parse(m.at) > Date.parse(c.at)).length;
  $('goal').textContent = waiting2() ? 'Robbed' : ada(up ? c.cost : Math.floor(c.cost * .99)); $('goalis').textContent = waiting2() ? `${c.who} has until ${clock12(c.fixBy)} to post a fix` : up ? 'is yours to defend' : 'or less takes the crown';
  $('goalsub').textContent = waiting2() ? 'If there’s no fix, it goes to the cheapest one standing.' : `${up ? 'You’ve' : `${c.who} has`} ${up ? 'held it' : `it at ${ada(c.cost)}`}${up ? ` for ${clockOf(heldSince())}` : ''}. ${tries ? `${tries} ${tries === 1 ? 'try' : 'tries'} survived.` : 'Nobody has tried since.'}`;
  const n = focus?.login ?? myName(), key = n === 'You' ? '' : n, b = got[key] ?? 0, lv = levelOf(b), from = LEVEL(lv), to = LEVEL(lv + 1), t = statsOf(key), self = n === myName(), next = nextOf(lv);
  $('lw').textContent = self ? 'You' : n; $('lv').textContent = `Level ${lv}`; $('lg').textContent = !b ? 'One move gets you to level 2' : next ? `${num(to - b)} to level ${lv + 1}` : 'Top gear'; $('lb').style.width = `${((b - from) / (to - from)) * 100}%`;
  tiles($('tiles'), [[b ? nth(t.rank) : '–', b ? `of ${t.among}` : 'unranked'], [num(t.crowns), t.crowns === 1 ? 'crown' : 'crowns'], t.robberies ? [num(t.robberies), t.robberies === 1 ? 'robbery' : 'robberies'] : [num(t.misses), t.misses === 1 ? 'miss' : 'misses'], [`${num(t.hours)}h`, 'on the crown'], [t.best ? ada(t.best).replace(' ₳', '') : '–', 'best']]);
  const last = moves.slice(-2).reverse(); $('feed').hidden = !last.length; tiles($('feed'), last.map((m) => [`${m.who === me.login ? 'You' : m.who} ${DID[m.kind] ?? ''}${m.cost && m.kind !== 'robbery' ? `, ${ada(m.cost)}` : ''}`, brief(Date.now() - Date.parse(m.at))]));
  const ask = invited(); $('join').textContent = ask ? 'Your invite' : 'Connect your AI'; $('join').classList.toggle('quiet', !!ask); $('ai').hidden = !ask;
  if (ask) { const since = moves.filter((m) => m.who === me.login && Date.parse(m.at) > ask.at).at(-1); $('ait').textContent = since ? `Your AI’s last move: ${DID[since.kind]}, ${brief(Date.now() - Date.parse(since.at))}` : me.login ? `Waiting for ${ask.ai} to post its first move` : `Waiting for ${ask.ai}. Sign in, so its moves count as yours`; $('ai').classList.toggle('in', !!since); }
};
/** Whether they've taken an invite. The arena can't see their AI, only what it posts. */
const ASKED = 'gigsy-arena:invited', invited = () => (invited.v !== undefined ? invited.v : (invited.v = (() => { try { return JSON.parse(localStorage.getItem(ASKED) ?? 'null'); } catch { return null; } })())), took = () => { invited.v = { at: invited()?.at ?? Date.now(), ai: AIS[ai] }; try { localStorage.setItem(ASKED, JSON.stringify(invited.v)); } catch { /* until they leave */ } };
/** They're in. Their fighter lands, and then the whole story plays, from the first contract to now. */
const start = async () => { if (started) return; started = true; document.body.classList.remove('ready'); badge(); size(); await welcome(); const missed = await while_(); if (missed) { const n = story().length; await replay2(n - missed); shot = wide; await wait(900); podium(); } show(); };
/** What happened since they were last here. Gives back how many moves they missed. */
const LAST = 'gigsy-arena:last', then = (() => { try { return JSON.parse(localStorage.getItem(LAST) ?? 'null'); } catch { return null; } })(), leaving = () => { if (started) try { localStorage.setItem(LAST, JSON.stringify({ at: Date.now(), login: me.login, points: mine() })); } catch { /* fine without */ } };
const while_ = async () => {
  if (!then?.at || Date.now() - then.at < 10 * 60e3) return 0;
  const missed = story().filter((x) => Date.parse(x.at) > then.at), c = now2(), up = me.login && then.login === me.login ? mine() - then.points : 0, names = [...new Set(missed.map((x) => (x.m ? x.m.who : R2[x.i].who)))], new2 = R2.some((e) => Date.parse(e.at) > then.at);
  joined = now + 2000; banner('WELCOME BACK', SUN); hype = 1.2; say(c.who, 'While you were away', `${missed.length ? `${missed.length} new move${missed.length === 1 ? '' : 's'}, from ${names.slice(0, 3).join(', ')}. ` : ''}${mineIsUp() ? `You ${new2 ? 'took' : 'kept'} the crown.` : `${c.who} ${new2 ? 'has' : 'still has'} the crown, for ${clockOf(heldSince())} so far.`}${up > 0 ? ` You earned ${up}.` : ''}`);
  await wait(5200); return missed.length;
};
// The recap plays once, at a good pace, and can be skipped at any point. After that they're in the game.
const SEEN = 'gigsy-arena:recapped', recapped = () => { try { localStorage.setItem(SEEN, '1'); } catch { /* it'll play again next time */ } }, label = (t) => { $('lab').textContent = t; };
const show = async () => {
  let old = false; try { old = !!localStorage.getItem(SEEN); } catch { /* play it */ }
  if (!old && !show.done) { show.done = true; await stay(3200); await tellAll(); }
};
const tellAll = async () => { speed = PACE; await replay1(0); await replay2(0); shot = wide; await wait(1200); recapped(); podium(); };
const PACE = 1.7;
$('skip').onclick = () => { if (idle) { focus = null; tellAll(); } else { recapped(); podium(); banner('IN THE GAME', SUN); sfx.crown(); hype = 1.2; } };
/** Waits here for a while. Longer if they're looking round. */
const stay = async (ms) => { let until = now + ms; stay.more = (n) => { until = Math.max(until, now + n); }; while (now < until) await wait(400); };
/** Round 2 so far, in order: everyone who took the crown, and everyone who had a go. */
const story = () => [...R2.map((e, i) => ({ at: e.at, i, key: `${e.who} ${e.at} ${e.id}` })), ...moves.filter((m) => ['safe', 'unsafe', 'held'].includes(m.kind)).map((m) => ({ at: m.at, m, key: m.n }))].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
const replay2 = async (skip = 0) => { label(skip ? 'What you missed' : 'Recap: Round 2'); const all = story(); settle2(all.slice(0, skip).filter((x) => !x.m).length); seat(); $('r2').hidden = false; document.body.classList.add('story'); speed = PACE; sofar = pointsOf(round1, held1); lasted = { ...held1 }; for (const p of people) kit(p, levelOf(sofar[p.login] ?? 0), true); if (skip) { sofar = { ...got }; for (const p of people) kit(p, levelOf(got[p.login] ?? 0), true); shot = wide; await wait(700); } else { banner('ROUND 2', SUN); sfx.roar(); hype = 1.3; say('', 'Then it got harder', 'Two people broke in, so those holes are closed. Now find a hole in the winner’s contract, and you steal the crown.'); shot = wide; await wait(3800); } if (!skip) { $('r2').hidden = true; const list = R2.slice(-6); if (R2.length > 6) { settle2(R2.length - 6); seat(); document.body.classList.add('story'); speed = PACE; $('r2').hidden = true; } await quickly(list, R2.length - list.length); const go = all.at(-1); if (go?.m) await attempt(go.m); return; }
  for (const x of all.slice(skip)) { await (x.m ? attempt(x.m) : happen(x.i)); shot = wide; await wait(600); } };
const orbit = (t) => {
  const a = t * .13, f = Math.max(1, fit * .92), q = innerWidth > 760 ? 1.22 : 1;
  if (focus && focus !== holder && people.includes(focus)) { const h = focus.home, d = V(h.x, 0, h.z).normalize(), s = V(d.z, 0, -d.x), k = 1 + (focus.tier ?? 0) * .05; return [h.clone().addScaledVector(d, -2.5 * k).addScaledVector(s, 3.5 * k * Math.min(1.2, Math.max(1, fit * .8))).setY(1.9 + k * .3), h.clone().setY((phone ? 1 : 1.25) + k * .35), 4.5]; }
  if (you && (scene === 3 || scene === 4)) { const d = V(you.home.x, 0, you.home.z).normalize(), s = V(d.z, 0, -d.x), g = Math.min(1.35, Math.max(1, fit * .8)), sway = Math.sin(t * .4) * .5;
    if (scene === 4) { const k = 1 + (you.tier ?? 0) * .05; return [you.home.clone().addScaledVector(d, -2.5 * k).addScaledVector(s, 3.5 * k * Math.min(1.2, g) + sway).setY(1.9 + k * .3), you.home.clone().setY((phone ? 1 : 1.25) + k * .35), 3.4]; } // a good look at your gear
    return [you.home.clone().addScaledVector(d, 8.6 * g).addScaledVector(s, 2.6 + sway).setY(5.2), V(0, phone ? .7 : 1, 0).addScaledVector(d, 1.6), 1.8]; }
  if (scene === 2 || focus) return [V(Math.sin(a) * 7.2 * f * q, 2.9, Math.cos(a) * 7.2 * f * q), V(0, 2.3, 0), 1.5];
  return [V(Math.sin(a) * 12 * f * q, 4.8, Math.cos(a) * 12 * f * q), V(0, 1.5, 0), 1.2]; };
const ORDER = [3, 0, 4, 3, 0, 2];
/** Their own fighter drops in. */
const welcome = async () => {
  landed = false; const lv = levelOf(mine()), n = me.login; banner(n ? (n.length > 11 ? 'WELCOME' : n.toUpperCase()) : 'YOU’RE IN', '#FF9DBB'); say(myName(), n ? `You’re in, ${n}` : 'You’re in', mine() ? `Level ${lv}, for ${record(n)}.` : 'Here’s how the crown got to where it is. Then it’s your move.'); sfx.roar(); hype = 1.5; if (!you) { await wait(2400); return; }
  scene = 3; shot = orbit; you.busyBody = true; you.pos.copy(you.home).setY(11); pose(you, 'jump'); await wait(650); await leap(you, you.home, 620, 0, 0, (k) => k * k); sfx.land(); jolt(.35); wave(you.home.clone().add(V(0, .03, 0)), PINK, 5); burst(you.home, 60, [PINK, WHITE], 7, { up: .3 }); pose(you, 'cheer'); if (lv > 1) { await wait(700); scene = 4; } await wait(2300); rest(you);
};
/** Where it all stands right now. */
const podium = () => {
  settle2(R2.length); const c = now2(), cast = Object.keys(got).filter((n) => n !== c.who && n !== me.login).sort((a, b) => R2.some((e) => e.who === b) - R2.some((e) => e.who === a) || got[b] - got[a]).slice(0, MOST - 1); for (const n of cast) if (!who(n)) add(n);
  if (!me.login) COL.You = ['#ff5f8f', '#ffe3ec']; seat(); if (you === holder) you = null; for (const p of people) { p.show = true; if (p !== holder) { p.pos.copy(p.home); rest(p); } kit(p, levelOf(got[p.login] ?? 0), true); }
  run++; jobs = []; guests.clear(); idle = true; document.body.classList.add('idle'); $('skip').textContent = 'Watch the recap'; mingle(true); shield.visible = !waiting2();
  scene = 3; shot = orbit; if (you) at.copy(you.home).multiplyScalar(2.1).setY(5); document.body.classList.toggle('ready', !started); $('gt').textContent = mineIsUp() ? 'You have the crown' : 'Everyone wants the crown'; $('gp').textContent = waiting2() ? `${c.who} has just robbed it. New contract by ${clock12(c.fixBy)}.` : mineIsUp() ? `You’ve held on for ${clockOf(heldSince())}. Everybody is trying to take it off you.` : `Whoever writes the cheapest safe contract wears it. Find a hole in theirs, and you steal it. ${c.who} has held on for ${clockOf(heldSince())}.`; badge(); noticed = -1e9; card(); size(); if (news) { $('gp').textContent = news; $('ns').textContent = news; news = ''; }
  pose(holder, 'proud'); let clockS = now, turn = 0, next = now + 1500;
  tick = (dt) => { if (!idle) return; { const a = Math.atan2(cam.position.x, cam.position.z); holder.ry = a + Math.sin(now / 2300) * .25; key.position.set(Math.sin(a + .35) * 9.5, 17, Math.cos(a + .35) * 9.5); }
    if (now > next) { next = now + rnd(1400, 2800); const p = pick(people.filter((q) => q !== holder && !q.busyBody)); if (p && p.pose === 'idle') { face(p, V()); pose(p, pick(['guard', 'cheer', 'punchL', 'punchR', 'guard'])); wait(rnd(500, 1100)).then(() => { if (idle && people.includes(p) && !p.busyBody) rest(p); }); } }
    if (now - clockS > 7000) { clockS = now; if (started) scene = ORDER[++turn % ORDER.length]; } card(); };
};
// Drag to look round. Tap a fighter to see what they've done.
{ const c = $('c'); c.onpointerdown = (e) => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; c.setPointerCapture(e.pointerId); };
  c.onpointermove = (e) => { if (!drag) return; yaw -= (e.clientX - drag.x) * .007; tip = clamp(tip + (e.clientY - drag.y) * .02, -4, 8); drag.x = e.clientX; drag.y = e.clientY; turnedAt = performance.now(); stay.more?.(6000); };
  c.onpointercancel = () => { drag = null; };
  c.onpointerup = (e) => { const d = drag; drag = null; if (!d || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 9 || !idle || !started) return; if (focus) { focus = null; return; }
    let best = null, near = phone ? 62 : 70; for (const p of people) { tmp.copy(p.pos).add(V(0, 1.5, 0)).project(cam); const l = Math.hypot((tmp.x + 1) / 2 * innerWidth - e.clientX, (1 - tmp.y) / 2 * innerHeight - e.clientY); if (tmp.z < 1 && l < near) { near = l; best = p; } }
    if (!best) return; focus = best; yaw = tip = 0; stay.more?.(7000); if (best !== holder) { face(best, cam.position); pose(best, 'cheer'); } sfx.crown();
    noticed = -1e9; const token = run; wait(9000).then(() => { if (token === run && focus === best) focus = null; }); }; }
setInterval(leaving, 20_000); addEventListener('pagehide', leaving);
document.addEventListener('visibilitychange', () => { if (document.hidden) leaving(); else { settleUp(); catchUp(); } });
// ------------------------------------------------------------------ controls
const tintFor = (k) => shield.u.tint.value.set(EVENTS.slice(0, k).some((e) => e.kind === 'free') ? '#ffd27a' : SKY); let round = 2;
const mode = (n) => { $('who').hidden = true; $('note').hidden = false; round = n; $('r2').hidden = n !== 2; delete $('pn').dataset.n; $('gate').hidden = $('join').hidden = n !== 2; $('note').textContent = n === 2 ? 'Test network, no real money.' : 'Real entries and break-ins from Round 1, while we fetch Round 2. Test network, no real money.'; size(); if (n !== 2) { document.body.classList.add('story'); replay1(0); return; }
  let seen = null; try { seen = localStorage.getItem('gigsy-arena:recap'); localStorage.setItem('gigsy-arena:recap', sign(R2)); } catch { /* they'll see it again */ } if (seen === sign(R2) || started || landed || news || way || matchMedia('(prefers-reduced-motion: reduce)').matches) { podium(); if (landed || way) start(); if (way === 'connect') $('join').onclick(); way = ''; } else recap(); };
// Connecting an AI, or trying a move by hand. The arena carries on behind it.
const AIS = { claude: 'Claude Code', codex: 'Codex', cursor: 'Cursor', other: 'your AI' }; let ai = 'claude';
const invite = () => { for (const b of document.querySelectorAll('#ais button')) b.setAttribute('aria-pressed', b.dataset.ai === ai); $('copy').textContent = 'Copy the invite'; $('s2').textContent = `Paste it into ${AIS[ai]}`; $('paste').textContent = phone ? 'Best on a computer. You’ll need a free GitHub account.' : 'You’ll need a free GitHub account.'; $('ln').textContent = ai === 'other' ? 'Your AI' : AIS[ai]; $('send').hidden = !(phone && navigator.share); };
$('send').onclick = () => navigator.share({ title: 'Gigsy arena', text: $('prompt').textContent }).then(took).catch(() => {});
const how = (hand) => { $('wai').hidden = hand; $('whand').hidden = !hand; $('swap').textContent = hand ? 'Connect an AI instead' : 'No AI? Try a move yourself'; $('enter').firstElementChild.scrollTop = 0; }; $('swap').onclick = () => how($('whand').hidden);
const shut = () => { $('enter').hidden = true; $('join').focus({ preventScroll: true }); };
$('join').onclick = () => { stay.more?.(20000); $('lf').src = (pix[myName()] ??= made(myName())).toDataURL(); $('lm').textContent = myName(); $('can').textContent = mineIsUp() ? 'It writes a cheaper contract, so your crown is harder to take.' : `It hunts for a way to rob ${champ()}, or writes a cheaper contract. You don’t need to know how.`; ai = ai || 'claude'; invite(); how(false); $('enter').hidden = false; $('sheet').focus({ preventScroll: true }); };
for (const b of document.querySelectorAll('#ais button')) b.onclick = () => { ai = b.dataset.ai; invite(); };
$('enter').onclick = (e) => { if (e.target === $('enter')) shut(); }; $('close').onclick = shut;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('prompt').textContent); took(); $('copy').textContent = 'Copied'; $('paste').textContent = `Now paste it into ${AIS[ai]}. When it posts, your fighter goes for the crown in here.`; } catch { $('prompt').hidden = false; getSelection().selectAllChildren($('prompt')); took(); $('copy').textContent = 'Selected, now copy it'; } };
$('mytx').value = `{\n  "spend": [\n    { "lock": 100, "poster": "alice",\n      "do": { "award": "bob" } },\n    { "wallet": "alice", "ada": 50 }\n  ],\n  "pay": [["bob", 100]],\n  "signed": ["alice"]\n}`;
$('trytx').onclick = async () => { const out = $('said'); let tx; out.className = ''; try { tx = JSON.parse($('mytx').value); } catch { out.textContent = 'That isn’t finished JSON yet. Check the commas, quotes and brackets.'; return; } out.textContent = 'Asking the judge.'; if (waiting2()) { out.textContent = 'It has just been robbed, so there’s nothing to break until there’s a new contract.'; return; } const a = await askJudge(tx), name = now2().who; $('copytx').hidden = true; if (a.no) { out.textContent = a.no; return; } const did = a.opened ? 'let the ADA out' : 'said no'; if (a.opened === a.should) { out.textContent = `It holds. ${name}'s contract ${did}, and that’s the right answer.`; out.className = 'held'; } else { out.textContent = `ROBBED. ${name}'s contract ${did}, and it shouldn’t have. Copy this and post it before somebody else does.`; out.className = 'won'; $('copytx').hidden = false; } };
$('go').onclick = () => { if (!idle) podium(); start(); };
$('copytx').onclick = async () => { const t = `/break\n${$('mytx').value}`; try { await navigator.clipboard.writeText(t); $('copytx').textContent = 'Copied'; } catch { $('mytx').value = t; $('mytx').select(); $('copytx').textContent = 'Selected, now copy it'; } };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('enter').hidden) shut(); });
addEventListener('resize', size); new ResizeObserver(() => size()).observe($('watch').firstElementChild);

// ------------------------------------------------------------------ off we go, once every face is in
const faces = (names) => Promise.all([...new Set(names)].filter((n) => n && !heads[n]).map((n) => new Promise((done) => { const i = new Image(), t = setTimeout(done, 2500), end = () => { clearTimeout(t); done(); }; if (!COL[n]) made(n); i.crossOrigin = 'anonymous'; i.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true }), q = i.width * .1; x.imageSmoothingQuality = 'high'; x.fillStyle = '#14286a'; x.fillRect(0, 0, 24, 24); x.drawImage(i, q, q * .7, i.width - q * 2, i.width - q * 2, 0, 0, 24, 24); { const d = x.getImageData(0, 0, 24, 24).data; let lo = 255, hi = 0; for (let k = 0; k < d.length; k += 4) { const l = d[k] * .3 + d[k + 1] * .6 + d[k + 2] * .1; lo = Math.min(lo, l); hi = Math.max(hi, l); } if (hi - lo < 14) { end(); return; } } /* some people's picture is just black */ heads[n] = headGeo(c); const big = document.createElement('canvas'); big.width = big.height = 144; big.getContext('2d').drawImage(i, 0, 0, 144, 144); pix[n] = big; } catch { /* they get a made-up face */ } end(); }; i.onerror = end; i.src = picture(n); })));
const sign = (r) => r.map((e) => `${e.who} ${e.at} ${e.id} ${e.fixBy}`).join(); let busy = false;
/** Looks at the thread again. Anything new happens in front of whoever is watching. */
const catchUp = async (now = false) => {
  if (busy || document.hidden) return;
  busy = true;
  try {
    const [{ reigns }, fresh] = await Promise.all([readRound(now), readMoves(now).catch(() => moves)]);
    if (reigns.length < R2.length || !reigns.length) return;
    const old = new Set(story().map((x) => x.key)), from = R2.length, was = sign(R2), mine0 = levelOf(mine());
    await faces([...reigns, ...fresh].map((e) => e.who)); R2 = reigns; moves = fresh; tally();
    const news2 = story().filter((x) => !old.has(x.key)); if (!news2.length && sign(R2) === was) return;
    if (round !== 2) { mode(2); return; } if (!started && !idle) return;
    if (started && from && news2.length) {
      // It happens now, whatever they were watching
      settle2(from); seat(); document.body.classList.add('story'); $('r2').hidden = false; sofar = { ...got }; for (const p of people) kit(p, levelOf(got[p.login] ?? 0), true); label('Live from GitHub'); shot = wide; banner('LIVE', '#7ff0b0'); sfx.crown(); sfx.roar(); hype = 1.6; say(null, 'Just posted on GitHub', 'This is happening right now.'); await wait(2200);
      for (const x of news2) { await (x.m ? attempt(x.m) : happen(x.i)); }
      const lv = levelOf(mine()); if (lv > mine0 && who(me.login)) { const p = who(me.login), n = UNLOCKS.filter(([q]) => q > mine0 && q <= lv).pop(); shot = p === holder ? hero(p) : chase(p); banner(`LEVEL ${lv}`, '#FF9DBB'); sfx.crown(); sfx.roar(); pose(p, 'cheer'); burst(chest(p), 60, [PINK, WHITE], 7, { up: .3 }); say(me.login, n ? `${n[1]} unlocked` : `Level ${lv}`, 'You earned that one.'); await wait(3600); }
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
const reading = Promise.all([readRound(), within(6000, readMoves().catch(() => []), [])]).then(([a, m]) => { moves = m; return a; }).catch(() => ({ reigns: [] })), asking = whoAmI(), unsure = { signedIn: false, login: '', late: true };
const [opening, someone] = await Promise.all([within(9000, reading, { reigns: [] }), within(landed ? 8000 : 3000, asking, unsure)]); clearTimeout(tardy); R2 = opening.reigns; me = someone; tally();
if (me.late) asking.then(async (m) => { me = m; badge(); if (!m.login) return; await faces([m.login]); await settleUp(); if (idle) { podium(); if (started) show(); } }); landed &&= !!me.login; badge();
await faces([...EVENTS, ...R2, ...moves].map((e) => e.who).concat(me.login));
if (R2.length) { await Promise.race([settleUp(), new Promise((ok) => setTimeout(ok, 1200))]); } else { reading.then(async ({ reigns }) => { if (!reigns.length) return; await faces(reigns.map((e) => e.who)); R2 = reigns; tally(); mode(2); }); }
if (Date.now() > Date.parse(ROUND2.ends) + 24 * 3600e3) $('join').hidden = true;
size(); mode(R2.length ? 2 : 1); requestAnimationFrame(frame); $('load').classList.add('off'); setInterval(catchUp, 31_000); // Gigsy's copy is kept for a minute, so this is never more than about 90 seconds behind
setInterval(() => catchUp(true), 150_000 + Math.random() * 60_000); // and GitHub's own answer now and then. The first to see something new tells everyone else.
{ let miss = 0; const beat = async () => { if (!document.hidden) miss = (await settleUp()) ? 0 : Math.min(miss + 1, 8); setTimeout(beat, 4000 * 1.5 ** miss); }; setTimeout(beat, 4000); }
// For trying it out: /arena?film lets a script move time on by hand.
if (new URLSearchParams(location.search).has('film')) window.arena = { get now() { return { idle, started, story: document.body.className, price: $('pn').textContent, say: $('nt').textContent, sub: $('ns').textContent, when: $('pl').textContent, level: $('lv').textContent, got, moves: moves.length, here, crowd: crowd.map((p) => p.login), gear: people.map((p) => `${p.login}:${p.lv ?? 0}`), holder: holder?.login, round: R2.length }; }, set scene(v) { scene = v; }, set speed(v) { speed = v; }, catchUp, settleUp, film, reel, mixdown };
