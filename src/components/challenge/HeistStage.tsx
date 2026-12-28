import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import { Face, TakeIt } from './parts';
import { GREY, NAVY, SUN, clamp, mix, nudge, rise, smooth, useStageSize, wantsStill } from './stage';
import { OWNER, ROUND2 } from '../../config/challenge';
import { BEFORE, BREAKS, PLACES } from '../../config/round1';
import { ada, cheaperBy, howLong, type Phase, type Reign, type Round2Board } from '../../utils/round2Board';

const PINK = '#FFC2D4', SKY = '#B9E4FF', TAU = Math.PI * 2, PIECES = 40;
// Things people will try. Every one is in the judge's fixed list (scripts/round2/cases.mjs), and our contract refuses them all.
const STOPPED = ['Take it with no signature', 'Pay a script, not a person', 'Pay a millionth short', 'Settle two locks with one payment', 'Keep the tokens back', 'Pay yourself at another address', 'Slip in a second contract', 'Pay the contract itself', 'Take it back a moment early', 'Send it nonsense'];
const FROM = 0.045, TO = 0.86, WHOLE = 0.89; // of the scroll: where the story starts and ends, and when it all comes into view

interface Scene { kind: 'start' | 'free' | 'stop' | 'reign'; from: number; size: number; a: number; n: number; before: number; after: number; reign?: Reign; victim?: string; old?: string }

/** The story: where Round 1 got to, attacks that bounce off, then everyone who has held the crown. */
const tell = (reigns: Reign[], most: number) => {
  const scenes: Scene[] = []; let t = 0, price = ROUND2.today;
  const add = (size: number, s: Omit<Scene, 'from' | 'size'>) => { scenes.push({ from: t, size, ...s }); t += size; };
  // Round 1 is told until Round 2 has enough going on to fill the screen by itself
  if (reigns.length < 4) {
    add(0.9, { kind: 'start', a: 0, n: 0, before: BEFORE, after: BEFORE });
    BREAKS.forEach((b, n) => add(1.5, { kind: 'reign', a: [-0.7, 2.3][n % 2], n, before: BEFORE, after: BEFORE, reign: { login: b.by, award: BEFORE, at: '', how: 'robbery' }, old: n ? 'got in as well.' : 'broke in first.' }));
    add(1.8, { kind: 'reign', a: 0, n: BREAKS.length, before: BEFORE, after: PLACES[0].award, reign: { ...PLACES[0], how: 'cheaper' }, old: 'made it the cheapest, and won Round 1.' });
  }
  add(1.5, { kind: 'free', a: 0, n: 0, before: reigns.length < 4 ? PLACES[0].award : BEFORE, after: price });
  STOPPED.forEach((_, n) => add(0.55, { kind: 'stop', a: -2.4 + n * 2.4, n, before: price, after: price }));
  const skip = Math.max(0, reigns.length - most);
  reigns.forEach((r, n) => {
    const after = r.award ?? price;
    if (n >= skip) add(1.7, { kind: 'reign', a: [-0.7, 0.75, 2.3, -2.2][n % 4], n, before: price, after, reign: r, victim: reigns[n - 1]?.login });
    price = after;
  });
  return { scenes, length: t, last: price };
};

/** One reel of the counter: 0 to 9, and 0 again so it can roll over. */
const Reel = React.forwardRef<HTMLSpanElement>((_, ref) => (
  <Box as="span" display="inline-block" h="1em" w="0.97em" mr="-0.05em" overflow="hidden" verticalAlign="top" textAlign="center" sx={{ maskImage: 'linear-gradient(transparent, #000 9%, #000 91%, transparent)', WebkitMaskImage: 'linear-gradient(transparent, #000 9%, #000 91%, transparent)' }}>
    <Box as="span" ref={ref} display="block" sx={{ willChange: 'transform' }}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => <Box as="span" key={i} display="block" h="1em" lineHeight="1">{n}</Box>)}
    </Box>
  </Box>
));
Reel.displayName = 'Reel';

/** The crown, drawn round its own middle. */
const drawCrown = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn = 0) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.lineJoin = 'round';
  const shape = () => { ctx.beginPath(); ctx.moveTo(-r, r * 0.55); ctx.lineTo(-r * 1.12, -r * 0.5); ctx.lineTo(-r * 0.5, r * 0.02); ctx.lineTo(0, -r * 0.85); ctx.lineTo(r * 0.5, r * 0.02); ctx.lineTo(r * 1.12, -r * 0.5); ctx.lineTo(r, r * 0.55); ctx.closePath(); };
  ctx.translate(0, r * 0.09); shape(); ctx.fillStyle = '#B8801C'; ctx.fill(); ctx.translate(0, -r * 0.09);
  const gold = ctx.createLinearGradient(-r, -r, r, r); gold.addColorStop(0, '#FFE9A8'); gold.addColorStop(0.5, SUN); gold.addColorStop(1, '#F0B53C');
  shape(); ctx.fillStyle = gold; ctx.fill(); ctx.fillStyle = '#E0A92E'; ctx.fillRect(-r, r * 0.28, r * 2, r * 0.27);
  for (const [a, b] of [[-1.12, -0.5], [0, -0.85], [1.12, -0.5]]) { ctx.beginPath(); ctx.arc(r * a, r * b, r * 0.15, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
  for (const a of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.arc(r * a, r * 0.415, r * 0.085, 0, 7); ctx.fillStyle = a ? '#0052FF' : '#F2557D'; ctx.fill(); }
  ctx.restore();
};

const two = (n: number) => String(n).padStart(2, '0');
/** Time in huge digits that don't shuffle about as they change. */
const Digits = ({ ms }: { ms: number }) => {
  const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600);
  return <>{`${two(h)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`.split('').map((c, i) => <Box as="span" key={i} display="inline-block" w={c === ':' ? '0.42em' : '0.86em'} textAlign="center">{c}</Box>)}</>;
};

export const HeistStage = ({ board, phase, now, thread }: { board: Round2Board | null; phase: Phase; now: number; thread: string }) => {
  const track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLDivElement>(null), counter = useRef<HTMLDivElement>(null);
  const reels = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)];
  const size = useStageSize(stage), small = size.w > 0 && size.w < 768, short = small && size.h < 565, reigns = board?.reigns, held = board?.crown ?? null, fixing = !!held?.fixBy;
  const story = useMemo(() => tell(reigns ?? [], small ? 4 : 7), [reigns, small]);
  const [at, setAt] = useState(-1); // -1 the start, then the scene, with 100 added once it has happened, and 999 the whole of it
  const still = useMemo(wantsStill, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d'), { w, h } = size;
    if (!ctx || !canvas.current || !track.current || !w) return undefined;
    const dpr = Math.min(w * h > 2_500_000 ? 1.5 : 2, window.devicePixelRatio || 1);
    canvas.current.width = w * dpr; canvas.current.height = h * dpr;
    const ring = small ? { x: w * 0.5, y: h * (short ? 0.88 : 0.705), r: Math.min(w * 0.27, h * 0.145) } : { x: w * 0.745, y: h * 0.53, r: Math.min(w * 0.165, h * 0.29) };
    const pics: Record<string, HTMLImageElement> = {};
    for (const s of story.scenes) if (s.reign && !pics[s.reign.login]) { const img = new Image(); img.src = `https://github.com/${s.reign.login}.png?size=200`; pics[s.reign.login] = img; if (still) img.onload = () => draw(performance.now()); }
    const round = (lovelace: number) => Math.round(lovelace / 100), reach = Math.hypot(w, h) * 0.62, { scenes, length, last } = story, stops = scenes.filter((s) => s.kind === 'stop'), holders = scenes.filter((s) => s.kind === 'reign'), mine = holders.filter((s) => !s.old), free = scenes.find((s) => s.kind === 'free')!;
    let frame = 0, live = true, p = -1, before = performance.now(), told = -2, jolt = 0, was = 0;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const bits: { x: number; y: number; vx: number; vy: number; life: number; r: number; c: string }[] = [], waves: { a: number; age: number; c: string; big: boolean }[] = [];
    const dust = Array.from({ length: small ? 26 : 70 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, r: 0.6 + ((i * 7) % 10) / 7, d: 0.25 + ((i * 3) % 10) / 14 }));
    const move = (e: PointerEvent) => { mouse.x = e.clientX / w - 0.5; mouse.y = e.clientY / h - 0.5; };
    window.addEventListener('pointermove', move, { passive: true });
    const burst = (x: number, y: number, a: number, n: number, c: string, force: number, wide = 2.2) => { for (let i = 0; i < n && bits.length < 260; i++) { const b = a + (Math.random() - 0.5) * wide, v = force * (0.3 + Math.random()); bits.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, life: 1, r: 1 + Math.random() * 3.2, c }); } };
    const face = (login: string, x: number, y: number, r: number, ringed: string, alpha = 1, turn = 0) => {
      const img = pics[login]; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(turn);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#14286A'; ctx.fill(); ctx.save(); ctx.clip();
      if (img?.complete && img.naturalWidth) ctx.drawImage(img, -r, -r, r * 2, r * 2); else { ctx.fillStyle = '#fff'; ctx.font = `700 ${r}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(login[0].toUpperCase(), 0, 0); }
      ctx.restore(); ctx.lineWidth = Math.max(3, r * 0.07); ctx.strokeStyle = ringed; ctx.beginPath(); ctx.arc(0, 0, r + 1, 0, 7); ctx.stroke(); ctx.restore();
    };

    const draw = (time: number) => {
      const dt = Math.min(0.05, (time - before) / 1000); before = time;
      const box = track.current!.getBoundingClientRect(), aim = still ? 1 : clamp((size.top - box.top) / Math.max(1, box.height - h));
      p = p < 0 ? aim : mix(p, aim, 1 - Math.exp(-dt * 9)); if (Math.abs(p - aim) < 0.0002) p = aim;
      mouse.sx = mix(mouse.sx, mouse.x, 1 - Math.exp(-dt * 4)); mouse.sy = mix(mouse.sy, mouse.y, 1 - Math.exp(-dt * 4));
      const t = clamp((p - FROM) / (TO - FROM)) * length, begun = p >= FROM, whole = p >= WHOLE;
      const n = Math.max(0, scenes.findIndex((s) => t <= s.from + s.size)), scene = scenes[n], k = clamp((t - scene.from) / scene.size);
      const happened = scene.kind === 'stop' ? k > 0.6 : k > 0.45, say = whole ? 999 : !begun ? -1 : n + (happened ? 100 : 0);
      if (say !== told) { told = say; setAt(say); }

      // The counter: today's price to open on, then back to where Round 1 began, and down from there
      const value = (scene.kind === 'free' ? smooth(k / 0.45) : smooth((k - 0.4) / 0.3)), digits = mix(round(last), mix(round(scene.before), round(scene.after), value), smooth((p - 0.015) / (FROM - 0.015)));
      reels.forEach((r, i) => { const place = 10 ** (2 - i), under = digits % place, turn = i === 2 ? digits % 1 : Math.max(0, under - (place - 1)); if (r.current) r.current.style.transform = `translate3d(0,${-(Math.floor(digits / place + 1e-9) % 10 + turn)}em,0)`; });
      if (counter.current) counter.current.style.transform = `translate3d(${-mouse.sx * 18 + (Math.random() - 0.5) * jolt * 16}px,${-mouse.sy * 10 + (Math.random() - 0.5) * jolt * 16}px,0)`;

      const cx = ring.x + mouse.sx * -16, cy = ring.y + mouse.sy * -12, R = ring.r, spin = p * 5 + time * 0.00008;
      const on = (a: number, r: number): [number, number] => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      // Things happen as the scroll passes them, forwards only
      if (t > was && begun) {
        for (const s of stops) { const hit = s.from + s.size * 0.62; if (was < hit && t >= hit) { const [x, y] = on(s.a, R * 1.17); burst(x, y, s.a, small ? 14 : 26, SKY, 340); waves.push({ a: s.a, age: 0, c: '#fff', big: false }); jolt = 0.6; } }
        for (const s of holders) {
          const theft = s.reign!.how === 'robbery', hit = s.from + s.size * (theft ? 0.4 : 0.45); if (was >= hit || t < hit) continue;
          const [x, y] = on(s.a, R * 1.12);
          if (theft) { burst(x, y, s.a + Math.PI, 60, PINK, 560); burst(x, y, s.a, 44, SKY, 460); burst(cx, cy, 0, 30, SUN, 380, TAU); waves.push({ a: s.a, age: 0, c: PINK, big: true }); jolt = 2; } else { burst(cx, cy - R * 0.4, -Math.PI / 2, 46, SUN, 420, 3); waves.push({ a: Math.PI, age: 0, c: SUN, big: false }); jolt = 0.7; }
        }
      }
      was = begun ? t : 0; jolt *= Math.exp(-dt * 6);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const d of dust) { ctx.globalAlpha = 0.16 + d.d * 0.3; ctx.fillStyle = SKY; ctx.beginPath(); ctx.arc((((d.x * w - p * w * d.d) % w) + w) % w, (((d.y * h - time * 0.006 * d.d) % h) + h) % h, d.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.save(); ctx.translate((Math.random() - 0.5) * jolt * 12, (Math.random() - 0.5) * jolt * 12);

      // A spotlight from above, and light from the crown
      const beam = ctx.createLinearGradient(0, small ? cy - R * 2 : 0, 0, cy + R); beam.addColorStop(0, 'rgba(255,224,140,0)'); beam.addColorStop(0.4, 'rgba(255,224,140,.09)'); beam.addColorStop(1, 'rgba(255,224,140,0)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(cx - R * 0.16 + mouse.sx * 80, small ? cy - R * 2 : -20); ctx.lineTo(cx + R * 0.16 + mouse.sx * 80, small ? cy - R * 2 : -20); ctx.lineTo(cx + R * 0.95, cy + R); ctx.lineTo(cx - R * 0.95, cy + R); ctx.closePath(); ctx.fill();
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9); glow.addColorStop(0, 'rgba(255,214,107,.40)'); glow.addColorStop(0.45, 'rgba(255,214,107,.10)'); glow.addColorStop(1, 'rgba(255,214,107,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, 7); ctx.fill();

      // The shield: rings of plates. A thief blows some of them out, and they close again once there's a fix.
      const near = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
      const holes = holders.filter((s) => s.reign!.how === 'robbery').map((s) => { const q = (t - s.from) / s.size, now2 = !!mine.length && s === mine[mine.length - 1] && fixing; return { a: s.a, open: begun || now2 ? (begun ? smooth((q - 0.38) / 0.05) : 1) * (now2 ? 1 : 1 - smooth((q - 0.8) / 0.2)) : 0 }; });
      for (const [r, wide, pieces, way, alpha] of [[1, small ? 6 : 9, PIECES, 1, 1], [0.86, small ? 3 : 4, 26, -1.6, 0.6], [1.15, 2.5, 60, 0.6, 0.45]]) for (let c = 0; c < pieces; c++) {
        const a = (c / pieces) * TAU + spin * way * 0.4; let out = 0, light = 0, tint = '#fff';
        for (const o of holes) { const d = near(a, o.a); if (d < 0.46) out = Math.max(out, o.open * (1 - d / 0.46)); }
        for (const v of waves) { const l = (1 - v.age) * clamp(1.4 - Math.abs(near(a, v.a) - v.age * 3.1) * 2.6); if (l > light) { light = l; tint = v.c; } }
        const gap = (TAU / pieces) * 0.15, rr = R * r + out * R * 0.55;
        ctx.globalAlpha = Math.min(1, (alpha * 0.62 + light) * (1 - out * 0.7)); ctx.strokeStyle = light > 0.25 ? tint : out > 0.1 ? PINK : '#8FCBFF'; ctx.lineWidth = wide * (1 + light * 0.8); ctx.lineCap = 'butt';
        ctx.beginPath(); ctx.arc(cx, cy, rr, a + gap + out * 0.3, a + TAU / pieces - gap + out * 0.3); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Attacks that bounce, each leaving a scorch
      if (begun) for (const s of stops) {
        const q = (t - s.from) / s.size; if (q <= 0) continue;
        if (q < 0.62) {
          const f = 1 - (q / 0.62) ** 1.6, [x, y] = on(s.a, R * 1.17 + reach * f), [tx, ty] = on(s.a, R * 1.17 + reach * f + 130), tail = ctx.createLinearGradient(x, y, tx, ty);
          tail.addColorStop(0, 'rgba(185,228,255,.95)'); tail.addColorStop(1, 'rgba(185,228,255,0)'); ctx.strokeStyle = tail; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
        } else { const [mx, my] = on(s.a, R * 1.17); ctx.globalAlpha = 0.75; ctx.strokeStyle = GREY; ctx.lineWidth = 2.5; ctx.beginPath(); for (const d of [1, -1]) { ctx.moveTo(mx - 4, my - 4 * d); ctx.lineTo(mx + 4, my + 4 * d); } ctx.stroke(); ctx.globalAlpha = 1; }
      }

      // Whoever is inside, and whoever is on their way
      const fr = R * 0.4, seat: [number, number] = [cx, cy + R * 0.14 + Math.sin(time * 0.0016) * R * 0.012], hat = (x: number, y: number, turn = 0) => drawCrown(ctx, x, y - fr * 1.36, fr * 0.72, turn);
      const past = !begun ? (mine.length ? holders.length - 1 : -1) : holders.reduce((m, s, i) => (t >= s.from ? i : m), -1), s = holders[past]?.old && t >= free.from ? undefined : holders[past];
      if (!s) {
        // Nobody has it. Whoever won Round 1 steps down first.
        const left = begun && holders[past]?.old ? smooth((t - free.from) / (free.size * 0.35)) : 1;
        if (left < 1) face(holders[past].reign!.login, seat[0], seat[1] + left * R * 1.6, fr, SUN, 1 - left);
        drawCrown(ctx, cx, mix(seat[1] - fr * 1.36, cy, left) + Math.sin(time * 0.0016) * R * 0.02, mix(fr * 0.72, R * 0.42, left), Math.sin(time * 0.0011) * 0.06 * left);
      }
      else {
        const q = begun ? clamp((t - s.from) / s.size) : 1, theft = s.reign!.how === 'robbery', prev = s.old ? holders[past - 1]?.reign!.login : s.victim, hit = theft ? 0.4 : 0.45;
        const go = theft ? (q / hit) ** 1.7 : smooth(q / hit), [ex, ey] = theft ? on(s.a, R + reach) : small ? [w + fr * 2, cy - R * 0.4] : [cx, cy - R * 3], x = mix(ex, seat[0], clamp(go)), y = mix(ey, seat[1], clamp(go));
        if (q < 0.75) {
          const f = clamp((q - hit) / 0.3), fly = theft ? s.a + Math.PI : Math.PI / 2, d = f * f * R * 3.2;
          if (prev && f < 1) face(prev, seat[0] + Math.cos(fly) * d, seat[1] + Math.sin(fly) * d, fr, '#8E9AC4', 1 - f, theft ? f * 5 : f * 0.6);
        }
        if (q < hit) { if (prev) hat(...seat); else drawCrown(ctx, cx, mix(cy, seat[1] - fr * 1.36, smooth(q / hit)), mix(R * 0.42, fr * 0.72, smooth(q / hit))); }
        if (q < hit && q > 0) {
          const a = theft ? s.a : Math.atan2(ey - seat[1], ex - seat[0]), l = theft ? 260 : 150, tail = ctx.createLinearGradient(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l), c = theft ? '255,194,212' : '255,214,107';
          tail.addColorStop(0, `rgba(${c},.9)`); tail.addColorStop(1, `rgba(${c},0)`); ctx.strokeStyle = tail; ctx.lineWidth = fr * 1.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
        }
        if (q > 0) face(s.reign!.login, x, y, fr, theft ? PINK : SUN);
        if (q >= hit) { const land = clamp((q - hit) / 0.18); hat(seat[0], seat[1] - Math.sin(land * Math.PI) * R * (theft ? 0.5 : 0.25), theft ? Math.sin(land * Math.PI) * 0.9 : Math.sin(land * Math.PI) * 0.25); }
      }

      for (let i = waves.length - 1; i >= 0; i--) { const v = waves[i]; v.age += dt * (v.big ? 0.8 : 1.5); if (v.age > 1) { waves.splice(i, 1); continue; } if (v.big) { const [x, y] = on(v.a, R * 1.12); ctx.globalAlpha = (1 - v.age) * 0.8; ctx.strokeStyle = v.c; ctx.lineWidth = 6 * (1 - v.age) + 1; ctx.beginPath(); ctx.arc(x, y, v.age * w * 0.5, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; } }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life -= dt * 1.3; if (b.life <= 0) { bits.splice(i, 1); continue; } b.vx *= 0.985; b.vy = b.vy * 0.985 + 240 * dt; b.x += b.vx * dt; b.y += b.vy * dt; ctx.globalAlpha = b.life; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * b.life, 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.restore();
      if (live && !still) frame = requestAnimationFrame(draw);
    };
    if (still) { draw(performance.now()); return () => window.removeEventListener('pointermove', move); }
    const view = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); live = e.isIntersecting; if (live) { before = performance.now(); frame = requestAnimationFrame(draw); } });
    view.observe(track.current);
    return () => { live = false; cancelAnimationFrame(frame); view.disconnect(); window.removeEventListener('pointermove', move); };
  }, [size, story, small, short, still, fixing]); // eslint-disable-line react-hooks/exhaustive-deps

  const scene = at >= 0 && at < 999 ? story.scenes[at % 100] ?? null : null, done = at >= 100, rest = !scene, over = phase === 'over', best = board?.cheapest[0], reign = scene?.reign;
  const line = (text: React.ReactNode, key: string, props = {}) => <Box overflow="hidden" {...props}><Box key={key} animation={still ? undefined : `${rise} ${scene?.kind === 'stop' ? 260 : 480}ms cubic-bezier(.2,.8,.2,1) both`}>{text}</Box></Box>;
  const big = (text: React.ReactNode, color = 'white') => <Text as="span" fontFamily="heading" fontWeight={900} fontSize={{ base: '2xl', md: '4xl' }} lineHeight="1.15" letterSpacing="-0.03em" color={color}>{text}</Text>;
  const more = (text: React.ReactNode) => <Text fontSize={{ base: 'md', md: 'xl' }} opacity={0.92}>{text}</Text>;
  const who = (login: string, color = SUN) => <Flex align="center" gap={3}><Face login={login} size={small ? 32 : 44} />{big(<>{login}{login === OWNER && <Text as="span" fontFamily="body" fontWeight={500} fontSize="0.5em" letterSpacing="0"> (host)</Text>}</>, color)}</Flex>;
  const theft = reign && board?.thefts.find((x) => x.at === reign.at);
  const lap = still ? undefined : { base: `${240 + story.length * 24}svh`, md: `${260 + story.length * 30}vh` };

  const buttons = (
    <Flex {...(small && !short && { position: 'absolute', zIndex: 4, bottom: 4, left: 4 })} mt={{ base: 1, md: 'min(22px, 2vh)' }} gap={3} flexWrap="wrap" opacity={rest ? 1 : 0} visibility={rest ? 'visible' : 'hidden'} transition="opacity .3s">
      {over ? <TakeIt as="a" href="#board" size={small ? 'md' : 'lg'}>See the results</TakeIt> : held && !fixing ? <TakeIt as="a" href="#rob" size={small ? 'md' : 'lg'}>Rob it</TakeIt> : <TakeIt as="a" href="#start" size={small ? 'md' : 'lg'}>{held ? 'Make one cheaper' : 'Take the crown'}</TakeIt>}
      {!over && <TakeIt as="a" size={small ? 'md' : 'lg'} href={phase === 'attack' ? thread : held && !fixing ? '#start' : '#rob'} bg="transparent" color="white" border="1px solid" borderColor="whiteAlpha.600" _hover={{ borderColor: 'white' }}>{phase === 'attack' ? 'Open the thread' : held && !fixing ? 'Make one cheaper' : 'How to rob it'}</TakeIt>}
    </Flex>
  );

  return (
    <Box ref={track} position="relative" h={lap} bg="navy">
      <Box ref={stage} position={still ? 'relative' : 'sticky'} top={still ? undefined : `${size.top}px`} h={`calc(100svh - ${size.top}px)`} minH={{ base: '560px', md: '540px' }} overflow="hidden" color="white">
        <Box position="absolute" inset="-20%" pointerEvents="none" bg="radial-gradient(38% 46% at 72% 56%, rgba(0,82,255,.58), transparent 70%), radial-gradient(30% 34% at 16% 18%, rgba(0,51,173,.75), transparent 72%)" />
        <Box as="canvas" ref={canvas} position="absolute" inset={0} w="100%" h="100%" zIndex={1} pointerEvents="none" aria-hidden="true" />

        <Flex direction="column" position="absolute" zIndex={3} top={{ base: 5, md: 'min(56px, 4.6vh)' }} left={{ base: 4, md: 14 }} right={{ base: 4, md: '46%' }}>
          <Box ref={title}>
            <Heading as="h1" color="white" whiteSpace="nowrap" lineHeight="1.02" letterSpacing="-0.05em" fontSize={{ base: 'min(9.4vw, 5.6svh)', md: 'min(4.7vw, 8.4vh)' }}>Get robbed?{' '}<Box as="br" display={{ base: 'none', md: 'inline' }} /><Box as="span" display={{ base: 'block', md: 'inline' }} color="sun">Rob it back.</Box></Heading>
            <Text mt={{ base: 2, md: 'min(14px, 1.6vh)' }} fontSize={{ base: 'sm', md: 'md' }} color={PINK} fontWeight={600}>Just for fun. It's Cardano's test network, so no real money.</Text>
          </Box>

          <Box mt={{ base: 'min(24px, 2.6svh)', md: 'min(52px, 3.8vh)' }}>
            <Text fontWeight={600} fontSize={{ base: 'sm', md: 'lg' }}>What a payout costs</Text>
            <Box ref={counter} role="img" aria-label={ada(story.last)} fontFamily="heading" fontWeight={900} lineHeight="1" letterSpacing="-0.05em" whiteSpace="nowrap" ml="-0.04em" fontSize={{ base: 'min(17.4vw, 10.5svh)', md: 'min(9.4vw, 17.5vh)' }} color={reign?.how === 'robbery' && done && !scene?.old ? PINK : 'white'} transition="color .2s" sx={{ willChange: 'transform' }}>
              <span aria-hidden="true">0.0<Reel ref={reels[0]} /><Reel ref={reels[1]} /><Reel ref={reels[2]} /></span>
            </Box>
          </Box>

          <Box mt={{ base: 2, md: 'min(18px, 2vh)' }} minH={{ base: '84px', md: 'min(104px, 12.5vh)' }}>
            {scene?.kind === 'start' && <>{line(big('Round 1 started here'), 'f')}{line(more('Then people got to work on it.'), 'g', { mt: 1 })}</>}
            {scene?.kind === 'free' && <>{line(big('Round 2 starts here', SUN), 'v')}{line(more(<>The holes are closed. Safe costs a bit more, so <b>beat it</b>.</>), 'w', { mt: 1 })}</>}
            {scene?.kind === 'stop' && <>{line(big(STOPPED[scene.n]), `s${scene.n}`)}{line(more(<>Refused. That's {scene.n + 1} of {STOPPED.length}.</>), `t${scene.n}`, { mt: 1 })}</>}
            {reign?.how === 'robbery' && <>{done ? line(big(scene?.old ? 'BROKEN' : 'ROBBED', PINK), `x${at}`) : line(who(reign.login, 'white'), `y${at}`)}{line(more(scene?.old && done ? <><b>{reign.login}</b> {scene.old}</> : done ? <><b>{reign.login}</b> took it from <b>{scene?.victim}</b>{theft ? ` after ${howLong(theft.held)}` : ''}.</> : 'has found a hole.'), `z${at}`, { mt: 1 })}</>}
            {reign && reign.how !== 'robbery' && <>{line(who(reign.login), `c${at % 100}`)}{line(more(scene?.old ? scene.old : reign.how === 'standing' ? 'has the cheapest one still standing.' : done && reign.award ? `takes the crown, ${cheaperBy(reign.award)} off.` : 'has a cheaper one.'), `d${at}`, { mt: 1 })}</>}
            {rest && (!board ? more('Finding out who has the crown.') : over ? <>{line(best ? who(best.login) : big('Nothing survived'), 'over')}{line(more(best ? `Nobody could rob it. ${cheaperBy(best.award)} off.` : 'Every contract was robbed.'), 'over2', { mt: 1 })}</>
              : held ? <>{line(who(held.login, fixing ? PINK : SUN), `h${at}`)}{line(<Flex align="baseline" gap={3} flexWrap="wrap"><Text fontSize={{ base: 'md', md: 'xl' }}>{fixing ? 'robbed it. Time left to fix it:' : 'has survived for'}</Text><Text role="timer" fontFamily="heading" fontWeight={900} fontSize={{ base: 'xl', md: '3xl' }} letterSpacing="-0.03em" color={fixing ? PINK : 'white'}><Digits ms={fixing ? Date.parse(held.fixBy!) - now : now - Date.parse(held.since)} /></Text></Flex>, `i${at}`, { mt: 1 })}{at === 999 && !fixing && line(more(board.tries ? `${board.tries} ${board.tries === 1 ? 'robbery has' : 'robberies have'} failed. Yours next?` : 'Nobody has tried to rob it yet.'), 'tries')}</>
                : <>{line(big('The crown is free', SUN), `n${at}`)}{line(more(phase === 'soon' ? 'Get ready. It opens soon.' : at === 999 ? 'Be the first to beat that price.' : 'Beat that price and it\'s yours, until someone robs you.'), `o${at}`, { mt: 1 })}</>)}
          </Box>

          {(!small || short) && buttons}
        </Flex>

        {small && !short && buttons}
        {!still && at !== 999 && !(short && rest) && <Text position="absolute" zIndex={5} bottom={{ base: 6, md: 7 }} right={{ base: 4, md: 14 }} fontWeight={600} fontSize={{ base: 'sm', md: 'md' }} opacity={0.9} aria-hidden="true"><Box as="span" display="inline-block" mr={small && rest ? 0 : 2} animation={`${nudge} 1.6s infinite`}>↓</Box>{small && rest ? '' : 'Scroll to watch'}</Text>}
        <Box position="absolute" bottom={0} left={0} right={0} h="56px" bg={`linear-gradient(transparent, ${NAVY})`} pointerEvents="none" />
      </Box>
    </Box>
  );
};
