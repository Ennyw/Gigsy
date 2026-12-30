// The stadium: a wet running track at night, floodlights, LED boards and a few thousand people.
// Everybody runs towards +z and stays near the middle of the world. It's the stadium that goes past.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const HALF = 5.2, LONG = 170, AHEAD = 70;
const TILE = HALF * 2, rnd = (a = 0, b = 1) => a + Math.random() * (b - a), pick = (a) => a[Math.random() * a.length | 0];
const FONT = 'Inter, system-ui, sans-serif';

/** What shiny things reflect: rows of floodlights over a dark stadium. */
const night = (R) => {
  const s = new T.Scene(), box = (w, h, x, y, z, k, c = '#ffffff') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color('#0a1022');
  for (const x of [-1, 1]) { for (let i = 0; i < 6; i++) box(2.4, .8, x * 9, 6.2, -12 + i * 4.8, 26, '#f4f7ff'); box(34, 1.1, x * 10, .4, 0, 1.6, '#2f62ff'); box(34, 4, x * 11, 2.6, 0, .22, '#8a93b8'); }
  box(8, 4, 0, 5, 13, 3, '#ffc766'); box(8, 3, 0, 5, -13, 2.2, '#ffd58a'); box(40, 40, 0, -6, 0, .12, '#2a56d0');
  return new T.PMREMGenerator(R).fromScene(s, .012).texture;
};

export const stadium = ({ S, R, phone, calm, paint, adaSign, mesh, M, glow }) => {
  const moving = [], passing = (o, every, at0) => { o.every = every; o.at0 = at0; moving.push(o); S.add(o); return o; };
  S.background = new T.Color('#070b18'); S.fog = new T.FogExp2('#0a1024', .0105); S.environment = night(R); S.environmentIntensity = .85;
  const key = new T.SpotLight('#fff3df', 980, 70, .78, .55, 1.75); key.position.set(6, 20, 10); key.target.position.set(0, 0, -5); key.castShadow = true;
  const map = phone ? 1024 : 2048; key.shadow.mapSize.set(map, map); key.shadow.bias = -.0005; key.shadow.normalBias = .025; key.shadow.radius = 5; key.shadow.camera.near = 6; key.shadow.camera.far = 44;
  const fill = new T.DirectionalLight('#cfdcff', .85), rimL = new T.DirectionalLight('#dbe7ff', 2.1), rimR = new T.DirectionalLight('#ffe6c4', 1.6), hit = new T.PointLight('#fff', 0, 18, 1.6);
  fill.position.set(-6, 9, 12); rimL.position.set(-9, 8, -12); rimR.position.set(10, 7, -12); S.add(key, key.target, fill, rimL, rimR, hit, new T.HemisphereLight('#8fa6e0', '#101a3a', .5));

  // ---- The track: blue rubber, still wet, with white lanes
  const px = phone ? 1024 : 2048, U = px / 1024;
  const lanes = paint(px, px, (x, n) => {
    x.fillStyle = '#10339a'; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 5; i++) { const g = x.createLinearGradient(n * i / 5, 0, n * (i + 1) / 5, 0); g.addColorStop(0, 'rgba(4,10,40,0)'); g.addColorStop(.5, 'rgba(4,10,40,.2)'); g.addColorStop(1, 'rgba(4,10,40,0)'); x.fillStyle = g; x.fillRect(n * i / 5, 0, n / 5, n); }
    for (let i = 0; i < n * 70; i++) { const l = Math.random(); x.fillStyle = l < .5 ? `rgba(6,14,60,${rnd(.05, .3)})` : `rgba(90,130,240,${rnd(.02, .15)})`; const s = rnd(.8, 2.4) * U; x.fillRect(Math.random() * n, Math.random() * n, s, s); }
    x.fillStyle = '#cfd6e6'; for (let i = 1; i < 5; i++) x.fillRect(n * i / 5 - 3.5 * U, 0, 7 * U, n); for (const e of [0, n - 26 * U]) x.fillRect(e, 0, 26 * U, n);
    x.fillStyle = 'rgba(238,242,251,.85)'; for (let i = 0; i < 5; i++) x.fillRect(n * (i + .32) / 5, n * ((i * 3 % 5) + .5) / 5, n * .36 / 5, 8 * U);
    x.globalAlpha = .55; x.strokeStyle = '#ffd66b'; adaSign(x, n * .5, n * .16, 58 * U); x.globalAlpha = 1;
    // Scuffs, so it isn't brand new
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(8,18,70,${rnd(.05, .22)})`; x.fillRect(Math.random() * n, Math.random() * n, rnd(1, 5) * U, rnd(20, 150) * U); }
  });
  const rough = paint(256, 256, (x, n) => { const d = x.createImageData(n, n), h = Float32Array.from({ length: n * n }, () => Math.random()), a = (i, j) => h[((j + n) % n) * n + (i + n) % n]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4, s = (p, q) => (a(p, q) * 2 + a(p + 1, q) + a(p, q + 1)) / 4; d.data[o] = 128 + (s(i - 1, j) - s(i + 1, j)) * 120; d.data[o + 1] = 128 + (s(i, j - 1) - s(i, j + 1)) * 120; d.data[o + 2] = 235; d.data[o + 3] = 255; } x.putImageData(d, 0, 0); });
  rough.colorSpace = T.NoColorSpace; lanes.repeat.set(1, LONG / TILE); rough.repeat.set(5, LONG / TILE * 5);
  const mirrorU = { mir: { value: null }, mirM: { value: new T.Matrix4() }, mirK: { value: 0 }, gone: { value: 0 } };
  const rubber = M('#ffffff', { map: lanes, normalMap: rough, normalScale: new T.Vector2(.3, .3), roughness: .62, metalness: 0, envMapIntensity: .3 });
  rubber.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mirrorU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mirM;varying vec4 vMir;varying vec3 vAt;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wAt=modelMatrix*vec4(transformed,1.);vAt=wAt.xyz;vMir=mirM*wAt;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D mir;uniform float mirK,gone;varying vec4 vMir;varying vec3 vAt;
      float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
      float wet(){vec2 p=vec2(vAt.x*.42,(vAt.z+gone)*.3);p.y=mod(p.y,200.);return smoothstep(.34,.72,n2(p)*.65+n2(p*2.7)*.35);}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat w0=wet();roughnessFactor=mix(.86,.3,w0);diffuseColor.rgb*=mix(1.,.62,w0);')
      .replace('#include <opaque_fragment>', `{ vec3 vd=normalize(vViewPosition);float nv=clamp(dot(nonPerturbedNormal,vd),0.,1.);vec2 q=vMir.xy/vMir.w+(normal-nonPerturbedNormal).xy*mix(.05,.012,w0);float sp=mix(.02,.0035,w0);
        vec3 r=texture2D(mir,q).rgb*.28+texture2D(mir,q+vec2(0.,sp)).rgb*.2+texture2D(mir,q-vec2(0.,sp)).rgb*.2+texture2D(mir,q+vec2(sp*.6,sp*2.)).rgb*.16+texture2D(mir,q-vec2(sp*.6,sp*2.)).rgb*.16;
        float fr=(.05+.75*pow(1.-nv,3.6))*mix(.45,1.,w0)*mirK;outgoingLight=mix(outgoingLight,min(r,vec3(6.)),clamp(fr,0.,.85)); }
      #include <opaque_fragment>`);
  };
  const ground = mesh(new T.PlaneGeometry(HALF * 2, LONG), rubber, { rx: -Math.PI / 2, get: true, at: [0, 0, AHEAD - LONG / 2] });
  mesh(new T.PlaneGeometry(90, LONG), M('#10131c', { roughness: .85 }), { rx: -Math.PI / 2, at: [0, -.06, AHEAD - LONG / 2] });

  // What's above it, upside down
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), flip = new T.PerspectiveCamera(), aim = new T.Vector3(); let on = true, size = [0, 0]; mirrorU.mir.value = rt.texture;
  const mirror = (cam, w, h) => {
    mirrorU.mirK.value = on ? 1 : 0; if (!on) return; const k = phone ? .34 : .5, W = Math.max(64, w * k | 0), H = Math.max(64, h * k | 0); if (W !== size[0] || H !== size[1]) { rt.setSize(W, H); size = [W, H]; }
    cam.updateMatrixWorld(); aim.set(0, 0, -1).applyQuaternion(cam.quaternion); flip.position.set(cam.position.x, -cam.position.y, cam.position.z); flip.up.set(0, 1, 0).applyQuaternion(cam.quaternion); flip.up.y *= -1; flip.lookAt(flip.position.x + aim.x, flip.position.y - aim.y, flip.position.z + aim.z); flip.updateMatrixWorld(); flip.projectionMatrix.copy(cam.projectionMatrix); flip.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    mirrorU.mirM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(flip.projectionMatrix).multiply(flip.matrixWorldInverse);
    const was = R.getRenderTarget(), auto = R.shadowMap.autoUpdate; ground.visible = all.visible = false; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.clear(); R.render(S, flip); R.setRenderTarget(was); R.shadowMap.autoUpdate = auto; ground.visible = all.visible = true;
  };

  // ---- LED boards along both sides
  const led = (w, h, fn, cell = 4) => paint(w, h, (x) => { fn(x, w, h); x.fillStyle = 'rgba(0,0,0,.34)'; for (let i = 0; i < w; i += cell) x.fillRect(i, 0, 1, h); for (let j = 0; j < h; j += cell) x.fillRect(0, j, w, 1); });
  const boards = led(4096, 128, (x, w, h) => {
    const say = [['₳  CARDANO SMART CONTRACTS', '#0a33c8', '#ffffff', 1500], ['MAKE IT CHEAPER', '#ffc83d', '#0a1540', 1000], ['GIGSY RACE', '#0b1230', '#ffffff', 696], ['ON PREPROD', '#0a33c8', '#ffd66b', 900]]; let at = 0;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 74px ${FONT}`; for (const [t, bg, fg, wide] of say) { x.fillStyle = bg; x.fillRect(at, 0, wide, h); x.fillStyle = fg; x.fillText(t, at + wide / 2, h / 2 + 5); at += wide; }
  }), boards2 = boards.clone(); boards.repeat.set(LONG / 36, 1); boards2.repeat.set(LONG / 36, 1);
  for (const [s, m] of [[-1, boards], [1, boards2]]) {
    const w = mesh(new T.PlaneGeometry(LONG, 1.05), new T.MeshBasicMaterial({ map: m, color: new T.Color(1.25, 1.25, 1.25) }), { at: [s * (HALF + .62), .62, AHEAD - LONG / 2] }); w.rotation.y = -s * Math.PI / 2;
    mesh(new T.BoxGeometry(.24, 1.2, LONG), M('#14171f', { roughness: .5, metalness: .4 }), { at: [s * (HALF + .75), .6, AHEAD - LONG / 2] });
  }

  // ---- Gantries: aluminium truss, with a screen and lamps
  const bar = (a, b, r) => { const d = new T.Vector3().subVectors(b, a), g = new T.CylinderGeometry(r, r, d.length(), 6, 1); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };
  const truss = (len, s = .34) => { const g = [], P = (i, k) => new T.Vector3([-s, s, s, -s][k], i, [-s, -s, s, s][k]); for (let k = 0; k < 4; k++) g.push(bar(P(0, k), P(len, k), .055)); for (let y = 0; y < len; y += .9) for (let k = 0; k < 4; k++) g.push(bar(P(y, k), P(Math.min(len, y + .9), (k + 1) % 4), .028)); return mergeGeometries(g); };
  const alu = M('#aab2c4', { metalness: .9, roughness: .32 }), leg = truss(11), beam = truss(14.4); beam.rotateZ(-Math.PI / 2);
  const screens = [['₳ GIGSY RACE', '#0a33c8', '#ffffff'], ['WRITE IT CHEAPER', '#ffc83d', '#0a1540']].map(([t, bg, fg]) => led(1024, 200, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 112px ${FONT}`; x.fillText(t, w / 2, h / 2 + 8, w - 60); }));
  for (let i = 0; i < 4; i++) {
    const g = new T.Group(); for (const s of [-1, 1]) mesh(leg, alu, { to: g, at: [s * 7.2, 0, 0] }); mesh(beam, alu, { to: g, at: [-7.2, 11, 0] });
    for (const s of [-1, 1]) { const q = mesh(new T.PlaneGeometry(8.6, 1.68), new T.MeshBasicMaterial({ map: screens[i % 2], color: new T.Color(1.35, 1.35, 1.35) }), { to: g, at: [0, 11, s * .52] }); if (s < 0) q.rotation.y = Math.PI; }
    mesh(new T.BoxGeometry(8.9, 1.95, .9), M('#12151d', { roughness: .5 }), { to: g, at: [0, 11, 0] });
    for (const x of [-6.1, -5.3, 5.3, 6.1]) { const c = mesh(new T.CylinderGeometry(.2, .27, .42, 14), M('#1b1f2b', { metalness: .5 }), { to: g, at: [x, 10.35, 0] }); c.rotation.x = .3; mesh(new T.CircleGeometry(.24, 18), glow('#fff6e2', 5), { to: g, rx: Math.PI / 2 + .3, at: [x, 10.12, -.06] }); }
    passing(g, 144, i * 36);
  }

  // ---- Stands, roofs and floodlights
  const ROWS = 13, X0 = 7.9, DEEP = 1.28, RISE = .86, C = 150, tier = (r) => (r > 6 ? 1.5 : 0);
  const step = M('#2c3140', { roughness: .92 }), seatM = M('#122a70', { roughness: .7 });
  for (const s of [-1, 1]) {
    for (let r = 0; r < ROWS; r++) { mesh(new T.BoxGeometry(DEEP, RISE + (r === 7 ? 1.5 : 0), LONG), step, { at: [s * (X0 + r * DEEP), (r + .5) * RISE + tier(r) - RISE - (r === 7 ? .75 : 0), AHEAD - LONG / 2] }); mesh(new T.BoxGeometry(.1, .5, LONG), seatM, { at: [s * (X0 + r * DEEP + .5), r * RISE + tier(r) + .5, AHEAD - LONG / 2] }); }
    const lip = mesh(new T.PlaneGeometry(LONG, .8), new T.MeshBasicMaterial({ map: s < 0 ? boards : boards2, color: new T.Color(.8, .8, .8) }), { at: [s * (X0 + 7 * DEEP - .66), 7 * RISE + .74, AHEAD - LONG / 2] }); lip.rotation.y = -s * Math.PI / 2;
    const roof = mesh(new T.BoxGeometry(17, .5, LONG), M('#1a1e2a', { roughness: .7 }), { at: [s * (X0 + 11.5), 20.6, AHEAD - LONG / 2] }); roof.rotation.z = s * .09;
  }
  const lampG = mergeGeometries([0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1].map((j) => { const g = new T.BoxGeometry(.12, .62, .82); g.translate(0, j * .72, (i - 2.5) * .92); return g; }))), haloT = paint(128, 128, (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(235,242,255,.5)'); g.addColorStop(.4, 'rgba(170,195,255,.1)'); g.addColorStop(1, 'rgba(120,150,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });
  const lampM = new T.MeshBasicMaterial({ color: new T.Color(7, 7.2, 7.6), fog: false, toneMapped: false }), haloM = new T.SpriteMaterial({ map: haloT, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55, fog: false }), ribM = M('#39405a', { metalness: .6, roughness: .5 });
  for (let i = 0; i < 9; i++) { const g = new T.Group(); for (const s of [-1, 1]) { const l = mesh(lampG, lampM, { to: g, at: [s * (X0 + 2.9), 18.9, 0] }); l.rotation.z = -s * .55; const h = new T.Sprite(haloM); h.scale.setScalar(12); h.position.set(s * (X0 + 2.4), 19.1, 0); g.add(h); const rib = mesh(new T.BoxGeometry(17, .35, .3), ribM, { to: g, at: [s * (X0 + 11.4), 20.1, 6] }); rib.rotation.z = s * .09; mesh(new T.CylinderGeometry(.16, .16, 9, 8), ribM, { to: g, at: [s * (X0 + 15.6), 16.5, 6] }); } passing(g, 144, i * 16); }

  // ---- The people. One body, drawn thousands of times: they sway, clap, and throw their arms up.
  let all; const crowdU = { t: { value: 0 }, hype: { value: 0 }, d: { value: 0 } }; {
    const part = (g, k) => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); x.setAttribute('part', new T.Float32BufferAttribute(new Float32Array(x.attributes.position.count).fill(k), 1)); return x; }, lo = phone ? 6 : 8;
    const torso = new T.CapsuleGeometry(.27, .52, 3, lo); torso.scale(1, 1, .7); torso.translate(0, 1.02, 0); const neck = new T.CylinderGeometry(.085, .1, .16, 6); neck.translate(0, 1.5, 0); const head = new T.SphereGeometry(.185, lo + 1, lo - 1); head.scale(.92, 1.16, 1); head.translate(0, 1.72, 0);
    const hair = new T.SphereGeometry(.2, lo + 1, lo - 2, 0, 6.284, 0, 1.75); hair.scale(.97, 1.12, 1.04); hair.rotateX(-.42); hair.translate(0, 1.755, -.012); const arm = (s, k) => { const a = new T.CapsuleGeometry(.075, .5, 2, 5); a.translate(0, -.3, 0); const h = new T.SphereGeometry(.09, 5, 4); h.translate(0, -.66, 0); return [part(a, k), part(h, k + 2)]; };
    const legs = new T.BoxGeometry(.36, .7, .24); legs.translate(0, .36, 0);
    const g = mergeGeometries([part(torso, 0), part(neck, 1), part(head, 1), part(hair, 2), part(legs, 7), ...arm(-1, 3), ...arm(1, 4)]);
    const n = phone ? 1500 : 4600, seat = new Float32Array(n * 4), shirt = new Float32Array(n * 3), look = new Float32Array(n * 4), c = new T.Color();
    const SHIRT = ['#1b46c8', '#1b46c8', '#2a5ae0', '#0f2a86', '#e9ecf4', '#d6dae6', '#23262f', '#2f3441', '#5a6070', '#8d1f2c', '#b98a2e', '#e2b93c', '#3f6b4e', '#7a4a34', '#6d7fa8', '#c7ccd9'], SKIN = ['#f0c6a4', '#e2ad86', '#c98d63', '#a56c45', '#7a4a2d', '#54321f'], HAIR = ['#15110f', '#2a1c14', '#4a3020', '#7d5a34', '#b8935a', '#8c8f96', '#1b46c8'];
    for (let i = 0; i < n; i++) { const r = Math.min(ROWS - 1, Math.random() ** 1.15 * ROWS | 0), s = i % 2 ? 1 : -1; seat.set([s * (X0 + r * DEEP + rnd(-.12, .12)), r * RISE + tier(r), rnd(0, C / .82 | 0) * .82 % C + rnd(-.1, .1), Math.random()], i * 4); c.set(pick(SHIRT)); shirt.set([c.r, c.g, c.b], i * 3); c.set(pick(SKIN)); look.set([c.r, c.g, c.b, HAIR.indexOf(pick(HAIR))], i * 4); }
    const ig = new T.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'part']) ig.setAttribute(k, g.attributes[k]); ig.instanceCount = n; ig.setAttribute('seat', new T.InstancedBufferAttribute(seat, 4)); ig.setAttribute('shirt', new T.InstancedBufferAttribute(shirt, 3)); ig.setAttribute('look', new T.InstancedBufferAttribute(look, 4));
    const m = new T.ShaderMaterial({ uniforms: { ...crowdU, hairs: { value: HAIR.map((h) => new T.Color(h)) } }, vertexShader: `attribute vec4 seat,look;attribute vec3 shirt;attribute float part;uniform float t,hype,d;uniform vec3 hairs[7];varying vec3 c,at;varying float w,kind;varying vec2 who;
      void main(){at=position;kind=part;who=vec2(fract(seat.w*47.),fract(seat.w*83.));float r=seat.w*6.283,s=sign(seat.x),wild=clamp(hype*1.1+step(.86,seat.w)*.45,0.,1.);vec3 p=position,n=normal;float side=part>2.5&&part<6.5?(mod(part,2.)>.5?-1.:1.):0.;
      if(side!=0.){float up=mix(.25+.1*sin(t*1.3+r),2.55+.3*sin(t*9.+r),wild);if(fract(seat.w*7.)<.35)up=mix(up,1.25+.3*abs(sin(t*7.+r)),1.-wild);float ca=cos(up*side),sa=sin(up*side);p.xy=mat2(ca,sa,-sa,ca)*p.xy;n.xy=mat2(ca,sa,-sa,ca)*n.xy;p+=vec3(side*.3,1.36,.03);}
      float k=.92+.2*fract(seat.w*13.),y0=p.y;p*=k;p.x+=sin(t*(1.+seat.w)+r)*.05*p.y;p.y+=abs(sin(t*(4.+seat.w*3.)+r))*(.015+wild*.24);
      vec3 q=vec3(seat.x-s*p.z,seat.y+p.y,mod(seat.z-d,${C}.)-${C - AHEAD}.+s*p.x);vec3 nn=normalize(vec3(-s*n.z,n.y,s*n.x));
      float l=max(dot(nn,normalize(vec3(-s*.75,.75,.2))),0.),b=max(dot(nn,normalize(vec3(s*.4,.8,-.3))),0.);vec3 base=part<.5?shirt:part>6.5?vec3(.02,.024,.04):part<1.5||part>4.5?look.rgb:part<2.5?hairs[int(look.a)]:(fract(seat.w*5.)<.5?shirt:look.rgb);
      float ao=smoothstep(.35,1.6,y0);c=base*(.05+l*.62+b*.3)*mix(.15,1.,ao)*(.5+.5*fract(seat.w*29.));c+=vec3(.95,.97,1.)*step(.994,fract(seat.w*91.+floor(t*1.4+seat.w*9.)*.137))*step(5.5,part*step(part,6.5))*14.;
      vec4 mv=modelViewMatrix*vec4(q,1.);w=-mv.z;gl_Position=projectionMatrix*mv;}`, fragmentShader: `varying vec3 c,at;varying float w,kind;varying vec2 who;float dot2(vec2 p,vec2 q,vec2 r){vec2 v=(p-q)/r;return 1.-smoothstep(.7,1.15,dot(v,v));}
      void main(){vec3 k=c;if(w<34.){if(kind>.5&&kind<1.5&&at.z>.05&&at.y>1.56){vec2 p=vec2(abs(at.x),at.y);k=mix(k,vec3(.004),dot2(p,vec2(.062,1.755),vec2(.017,.021)));k*=1.-.55*dot2(p,vec2(.065,1.8),vec2(.036,.008));float open=who.x>.45?.032:.009;k=mix(k,vec3(.05,.008,.01),dot2(vec2(at.x,at.y),vec2(0.,1.632),vec2(.042,open)));k*=1.-.25*dot2(vec2(at.x,at.y),vec2(0.,1.695),vec2(.018,.03));if(who.y>.8)k*=1.-.6*smoothstep(1.66,1.6,at.y);}
      if(kind<.5){if(who.x<.2)k*=mix(.35,1.,step(.5,fract(at.y*7.)));else if(who.x<.42&&at.z>0.)k*=mix(1.,.25,smoothstep(.035,.025,abs(at.x)));if(at.y>1.33)k*=.7;}}
      gl_FragColor=vec4(mix(vec3(.0030,.0052,.0178),k,exp(-w*w*.00011)),1.);}` });
    all = new T.Mesh(ig, m); all.frustumCulled = false; S.add(all);
  }
  // Both ends: a wall of people in the haze, and a big screen
  const mass = paint(2048, 1024, (x, w, h) => { x.fillStyle = '#0a0f1f'; x.fillRect(0, 0, w, h); const cols = ['#1f3f9c', '#2f55c0', '#9aa3bb', '#3a4157', '#6d2430', '#8a6d2c', '#23293a', '#53607f']; for (let r = 0; r < 26; r++) for (let i = 0; i < 150; i++) { const X = i * 13.7 + rnd(-3, 3), Y = r * 39 + rnd(-4, 4); x.globalAlpha = rnd(.35, .9); x.fillStyle = pick(cols); x.fillRect(X, Y + 11, 11, 22); x.fillStyle = pick(['#c79a78', '#8d5f42', '#e0b592']); x.beginPath(); x.arc(X + 5.5, Y + 6, 4.6, 0, 7); x.fill(); } });
  const big = led(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0a2fc0'); g.addColorStop(1, '#0b1a5e'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd66b'; x.beginPath(); x.arc(w * .22, h / 2, 150, 0, 7); x.fill(); x.strokeStyle = '#0a1540'; adaSign(x, w * .22, h / 2, 100); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = `900 150px ${FONT}`; x.fillText('GIGSY', w * .42, h * .37); x.fillText('RACE', w * .42, h * .66); }, 5);
  for (const [z, s] of [[-104, 1], [112, -1]]) { const g = new T.Group(); g.position.z = z; g.rotation.y = s > 0 ? 0 : Math.PI; S.add(g); const w = mesh(new T.PlaneGeometry(74, 25), new T.MeshBasicMaterial({ map: mass, color: '#8f98b4', fog: false }), { to: g, at: [0, 11, 0] }); w.rotation.x = -.28; mesh(new T.BoxGeometry(80, 1, 14), M('#1a1e2a', { fog: false }), { to: g, at: [0, 25.5, 3] });
    if (s > 0) { mesh(new T.PlaneGeometry(30, 15), new T.MeshBasicMaterial({ map: big, fog: false, color: new T.Color(1.3, 1.3, 1.3) }), { to: g, at: [0, 17, 5] }); mesh(new T.BoxGeometry(31, 16, 1), M('#0c0f17', { fog: false }), { to: g, at: [0, 17, 4.3] }); } }

  // ---- Haze under the floodlights
  const beams = []; for (let i = 0; i < 8; i++) {
    const g = new T.ConeGeometry(3.4, 22, 28, 1, true); g.translate(0, -11, 0);
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { c: { value: new T.Color(i % 4 === 0 ? '#ffe2ae' : '#cfdcff') }, k: { value: .05 } }, vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=pow(clamp(abs(dot(n,normalize(-p.xyz))),0.0001,1.),2.6);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float k;varying vec2 u;varying float f;void main(){gl_FragColor=vec4(c*pow(clamp(u.y,0.0001,1.),1.5)*f*k*2.,1.);}' });
    const b = new T.Mesh(g, m); b.position.set((i % 2 ? 1 : -1) * 10.5, 18.8, 34 - i * 13); S.add(b); beams.push(b);
  }
  return {
    key, hit, ground, mirror, crowdU, thin: () => { all.geometry.instanceCount = Math.max(500, all.geometry.instanceCount * .5 | 0); }, get shiny() { return on; }, set shiny(v) { on = v; },
    roll: (gone) => { const o = gone / TILE; lanes.offset.y = o % 1; rough.offset.y = (o * 5) % 1; mirrorU.gone.value = gone % 1e4; boards.offset.x = (gone / 36) % 1; boards2.offset.x = -(gone / 36) % 1; crowdU.d.value = gone; for (const g of moving) g.position.z = ((g.at0 - gone) % g.every + g.every) % g.every - (g.every - AHEAD); },
    light: (now, dt, hype) => { crowdU.t.value += dt; crowdU.hype.value = hype; beams.forEach((b, i) => { const q = now * (.22 + i * .02) + i * 2.1; b.rotation.set(Math.sin(q) * .22, 0, (b.position.x > 0 ? -1 : 1) * .34 + Math.cos(q * .8) * .16); b.material.uniforms.k.value = .045 + hype * .06; }); },
  };
};

/** One lane's hurdle, the kind they have at the Olympics. */
export const hurdleOf = (mesh, M, paint) => {
  const face = paint(256, 32, (x, w, h) => { x.fillStyle = '#f4f6fb'; x.fillRect(0, 0, w, h); x.fillStyle = '#12151d'; x.fillRect(0, 0, 40, h); x.fillRect(w - 40, 0, 40, h); x.fillStyle = '#0a33c8'; x.font = `900 22px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GIGSY', w / 2, h / 2 + 2); }), wood = M('#ffffff', { map: face, roughness: .45 }), pole = M('#d5dae6', { metalness: .85, roughness: .28 }), plank = new RoundedBoxGeometry(1.86, .2, .06, 2, .02), post = new T.CylinderGeometry(.03, .03, .86, 8), foot = new T.BoxGeometry(.06, .05, .62);
  return () => { const g = new T.Group(); for (let i = 0; i < 5; i++) { const x = (i - 2) * HALF * 2 / 5; mesh(plank, wood, { to: g, at: [x, .8, 0], cast: true }); for (const s of [-.78, .78]) { mesh(post, pole, { to: g, at: [x + s, .42, 0], cast: true }); mesh(foot, pole, { to: g, at: [x + s, .03, .26], cast: true }); } } return g; };
};
