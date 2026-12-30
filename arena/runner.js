// A racer: a jointed body in a racing suit, and a glossy helmet with their GitHub picture on the visor.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V2 = (x, y) => new T.Vector2(x, y), FONT = 'Inter, system-ui, sans-serif';
const HX = .4, HY = .41, HZ = .43, HR = .31; // the helmet
/** The front of the helmet, bent the way the helmet is. */
const visor = (() => { const w = .34, h = .33, g = new T.PlaneGeometry(w * 2, h * 2, 22, 22), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.max(Math.abs(x) - (HX - HR), 0), b = Math.max(Math.abs(y) - (HY - HR), 0); p.setZ(i, HZ - HR + Math.sqrt(Math.max(.0001, HR * HR - a * a - b * b)) + .012); } g.computeVertexNormals(); return g; })();
const shell = new RoundedBoxGeometry(HX * 2, HY * 2, HZ * 2, 8, HR);
const torsoG = (() => { const g = new T.LatheGeometry([V2(.001, -.03), V2(.2, -.03), V2(.262, .02), V2(.268, .1), V2(.25, .2), V2(.272, .34), V2(.318, .47), V2(.322, .55), V2(.27, .635), V2(.15, .68), V2(.1, .72), V2(.001, .72)].map((p) => p), 40); g.scale(1.06, 1, .74); return g; })();
const taper = (a, b, len) => { const g = new T.CylinderGeometry(a, b, len, 18, 3); g.translate(0, -len / 2, 0); return g; };
const thigh = taper(.158, .108, .5), shin = taper(.112, .066, .46), upper = taper(.098, .076, .32), fore = taper(.08, .054, .3), knee = new T.SphereGeometry(.11, 16, 12), elbow = new T.SphereGeometry(.078, 14, 10), cap = new T.SphereGeometry(.135, 18, 14), hip = new T.SphereGeometry(.165, 18, 14);
const shoe = new RoundedBoxGeometry(.17, .15, .42, 5, .07), sole = new RoundedBoxGeometry(.185, .055, .45, 3, .025), fist = new RoundedBoxGeometry(.125, .17, .15, 4, .055), cuff = new T.CylinderGeometry(.068, .072, .09, 16);
const BLACK = '#12151f';

export const runners = ({ mesh, M, glow, paint, gold, phone, S }) => {
  const suit = (c, o = {}) => (phone ? new T.MeshStandardMaterial({ color: c, roughness: .58, ...o }) : new T.MeshPhysicalMaterial({ color: c, roughness: .6, sheen: .6, sheenRoughness: .45, sheenColor: new T.Color('#aebcff'), ...o }));
  const gloss = (c, o = {}) => (phone ? new T.MeshStandardMaterial({ color: c, roughness: .22, metalness: .15, ...o }) : new T.MeshPhysicalMaterial({ color: c, roughness: .32, metalness: .1, clearcoat: 1, clearcoatRoughness: .05, ...o }));
  const kits = {}, faces = {}, rubberM = M('#eef1f7', { roughness: .7 }), dark = suit(BLACK), carbon = gloss('#171b26', { metalness: .5 });
  /** The front and back of a racing vest, with their name on it. */
  const vest = (name, a, b, lang) => paint(1024, 512, (x, w, h) => {
    x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = BLACK; for (const u of [.25, .75]) x.fillRect(w * u - 58, 0, 116, h); x.fillStyle = b; for (const u of [.25, .75]) for (const s of [-1, 1]) x.fillRect(w * u + s * 58 - 6, 0, 12, h); x.fillStyle = 'rgba(0,0,0,.16)'; for (let j = 0; j < h; j += 4) x.fillRect(0, j, w, 1);
    const ink = new T.Color(a).getHSL({}).l > .62 ? '#10131c' : '#ffffff'; x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 62px ${FONT}`; x.fillText(name, w / 2, h * .33, 330); x.font = `900 ${lang ? 118 : 190}px ${FONT}`; x.fillText(lang || '₳', w / 2, h * (lang ? .54 : .6), 340);
    for (const u of [0, w]) { x.font = `900 120px ${FONT}`; x.fillText('₳', u, h * .4); }
  });
  /** Their picture, with soft corners. Small pixel faces stay crisp. */
  const face = (pic) => { const t = paint(512, 512, (x, n) => { x.beginPath(); x.roundRect(6, 6, n - 12, n - 12, 150); x.clip(); x.imageSmoothingEnabled = pic.width > 40; x.imageSmoothingQuality = 'high'; x.drawImage(pic, 0, 0, n, n); const g = x.createRadialGradient(n / 2, n / 2, n * .34, n / 2, n / 2, n * .7); g.addColorStop(0, 'rgba(5,8,20,0)'); g.addColorStop(1, 'rgba(5,8,20,.7)'); x.fillStyle = g; x.fillRect(0, 0, n, n); x.strokeStyle = 'rgba(8,10,20,.9)'; x.lineWidth = 16; x.beginPath(); x.roundRect(6, 6, n - 12, n - 12, 150); x.stroke(); }); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; };
  return (login, [a, b], pic, name = login, lang = '') => {
    const look = [login, a, lang].join(); kits[look] ??= vest(name.startsWith('~') ? '' : name, a, b, lang); if (faces[login]?.pic !== pic) faces[login] = { pic, map: face(pic) }; const map = faces[login].map;
    const g = new T.Group(), rig = new T.Group(), k = { cast: true, get: true }, top = suit('#ffffff', { map: kits[look] }), ca = suit(a), cb = gloss(b), helm = gloss(a); g.add(rig); rig.position.y = 1;
    const hips = new T.Group(); hips.position.y = .1; rig.add(hips); const body = new T.Group(); hips.add(body); mesh(torsoG, top, { ...k, to: body }); mesh(new T.TorusGeometry(.262, .022, 8, 40), cb, { to: body, rx: Math.PI / 2, at: [0, .06, 0] }).scale.set(1.06, .74, 1);
    const head = new T.Group(); head.position.y = .7; head.scale.setScalar(.84); body.add(head); mesh(new T.CylinderGeometry(.1, .12, .16, 16), dark, { ...k, to: head, at: [0, .02, 0] }); mesh(shell, helm, { ...k, to: head, at: [0, .43, 0] });
    const hm = mesh(visor, phone ? new T.MeshStandardMaterial({ map, transparent: true, roughness: .3, emissive: '#fff', emissiveMap: map, emissiveIntensity: .6 }) : new T.MeshPhysicalMaterial({ map, transparent: true, roughness: .4, clearcoat: 1, clearcoatRoughness: .04, emissive: '#fff', emissiveMap: map, emissiveIntensity: .6 }), { to: head, at: [0, .43, 0] });
    for (const s of [-1, 1]) { const e = mesh(new T.CylinderGeometry(.13, .15, .07, 24), carbon, { to: head, at: [s * .41, .42, .02], cast: true }); e.rotation.z = Math.PI / 2; const r = mesh(new T.TorusGeometry(.1, .014, 8, 28), cb, { to: head, at: [s * .45, .42, .02] }); r.rotation.y = Math.PI / 2; } mesh(new RoundedBoxGeometry(.09, .05, .7, 3, .02), cb, { to: head, at: [0, .845, -.03] });
    const limb = (x, y, to, parts, len, joint, m1, m2) => { const p = new T.Group(), low = new T.Group(); p.position.set(x, y, 0); to.add(p); p.add(low); low.position.y = -len; mesh(parts[0], m1, { ...k, to: p }); mesh(parts[1], m2, { ...k, to: low }); mesh(joint, m1, { ...k, to: low }); return Object.assign(p, { low }); };
    const armOf = (s) => { const p = limb(s * .37, .56, body, [upper, fore], .32, elbow, ca, dark); mesh(cap, ca, { ...k, to: p, at: [0, -.01, 0] }); mesh(cuff, cb, { ...k, to: p.low, at: [0, -.27, 0] }); mesh(fist, carbon, { ...k, to: p.low, at: [0, -.38, .01] }); return p; };
    const legOf = (s) => { const p = limb(s * .14, -.02, hips, [thigh, shin], .5, knee, dark, dark); mesh(hip, dark, { ...k, to: p, at: [0, .01, 0] }).scale.set(.95, .9, .95); mesh(new T.CylinderGeometry(.163, .142, .2, 18), ca, { ...k, to: p, at: [0, -.08, 0] }); const f = new T.Group(); f.position.y = -.47; p.low.add(f); mesh(shoe, cb, { ...k, to: f, at: [0, -.03, .09] }); mesh(sole, rubberM, { ...k, to: f, at: [0, -.095, .09] }); return Object.assign(p, { foot: f }); };
    const aL = armOf(-1), aR = armOf(1), lL = legOf(-1), lR = legOf(1);
    // For whoever breaks in
    const mask = new T.Group(); mask.visible = false; head.add(mask); mesh(new RoundedBoxGeometry(.84, .2, .9, 4, .09), M('#07090f', { roughness: .85 }), { to: mask, at: [0, .49, .012], cast: true }); for (const s of [-1, 1]) mesh(new RoundedBoxGeometry(.17, .06, .04, 3, .02), glow('#ffffff', 1.8), { to: mask, at: [s * .16, .49, .465] });
    S.add(g);
    return { g, rig, hips, body, head, hm, aL, aR, lL, lR, mask, cb: b, gild: () => { for (const root of [aL, aR, lL, lR]) root.traverse((o) => { if (o.isMesh && o.material !== rubberM) o.material = o.material === dark ? carbon : gold; }); head.traverse((o) => { if (o.isMesh && o.material === helm) o.material = gold; }); } };
  };
};
