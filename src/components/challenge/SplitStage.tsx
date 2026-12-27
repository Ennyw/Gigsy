import React, { useEffect, useRef, useState } from 'react';
import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { Face } from './parts';
import { GREY, NAVY, SUN, clamp, drawCoin, mix, smooth, wantsStill } from './stage';
import { CHEAPER, OWNER } from '../../config/challenge';
import type { Break } from '../../utils/challengeBoard';
import { ada, cheaperBy, type CheaperBoard } from '../../utils/cheaperBoard';

const TAU = Math.PI * 2, HIT = 1500, LAP = 9000; // ms between attacks, and for one run of the race
const near = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

interface SideProps {
  to: string; title: string; body: string; go: string; leader: React.ReactNode; number: React.ReactNode; says: string; brief: boolean; open: boolean; shut: boolean; onPoint: (on: boolean) => void;
}
const Side = React.forwardRef<HTMLAnchorElement, SideProps>(({ to, title, body, go, leader, number, says, brief, open, shut, onPoint }, ref) => (
  <Flex
    as={RouterLink} to={to} ref={ref} role="group" position="relative" direction="column" justify="flex-end" color="white" overflow="hidden" _hover={{ textDecoration: 'none' }}
    flex={{ base: '0 0 auto', lg: open ? '1.32 1 0' : shut ? '0.88 1 0' : '1 1 0' }} transition="flex .7s cubic-bezier(.2,.8,.2,1)" minW={0}
    h={{ base: 'max(610px, 80svh)', lg: '100%' }} px={{ base: 4, md: 14 }} pb={{ base: 8, md: 10 }}
    onMouseEnter={() => onPoint(true)} onMouseLeave={() => onPoint(false)} onFocus={() => onPoint(true)} onBlur={() => onPoint(false)} _focusVisible={{ outline: '4px solid #FFD66B', outlineOffset: '-10px' }}
  >
    <Heading as="h2" color="white" fontSize={{ base: '2xl', md: '3xl', xl: '4xl' }} whiteSpace="nowrap">{title}</Heading>
    <Box fontFamily="heading" fontWeight={900} lineHeight="1" letterSpacing="-0.045em" fontSize={{ base: '18vw', md: '12vw', lg: 'min(7.4vw, 16vh)' }} mt={2} whiteSpace="nowrap">{number}</Box>
    <Text fontWeight={600} mt={2} fontSize={{ base: 'md', md: 'lg' }} noOfLines={1}>{says}</Text>
    <Text mt={2} opacity={0.88} maxW="46ch" minH="3em" display={{ lg: brief ? 'none' : 'block' }}>{body}</Text>
    <Flex mt={5} align="center" gap={5} flexWrap="wrap" minH="52px">
      <Flex as="span" align="center" h="52px" px={7} borderRadius="full" bg="sun" color="navy" fontWeight={700} transition="background .2s" _groupHover={{ bg: 'white' }}>{go}<Box as="span" ml={2} transition="transform .25s" _groupHover={{ transform: 'translateX(5px)' }}>→</Box></Flex>
      <Flex as="span" align="center" gap={2} fontWeight={600} minW={0} maxW={{ lg: '150px', xl: 'none' }}>{leader}</Flex>
    </Flex>
  </Flex>
));
Side.displayName = 'Side';

/** Both challenges at once, each playing out its own story. Pointing at one opens it up. */
export const SplitStage = ({ breaks, known, board, amount }: { breaks: Break[]; /** False until the results are in, so it never says nobody has when it can't tell. */ known: boolean; board: CheaperBoard | null; amount: number }) => {
  const stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), left = useRef<HTMLAnchorElement>(null), right = useRef<HTMLAnchorElement>(null), intro = useRef<HTMLDivElement>(null), price = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0, top: 0 });
  const [side, setSide] = useState<'break' | 'cheap' | null>(null);
  const efforts = board?.efforts, record = board?.records[board.records.length - 1], lead = record?.award ?? CHEAPER.today;

  useEffect(() => {
    const measure = () => { const s = stage.current, top = document.querySelector('header')?.getBoundingClientRect().height ?? 0; if (s) setSize((o) => (o.w === s.clientWidth && o.h === s.clientHeight && o.top === top ? o : { w: s.clientWidth, h: s.clientHeight, top })); };
    measure(); const watch = new ResizeObserver(measure); if (stage.current) watch.observe(stage.current); return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d'), { w, h } = size;
    if (!ctx || !canvas.current || !w || !left.current || !right.current) return undefined;
    const dpr = Math.min(w * h > 2_500_000 ? 1.5 : 2, window.devicePixelRatio || 1), still = wantsStill(), wide = w >= 992;
    canvas.current.width = w * dpr; canvas.current.height = h * dpr;
    const pics = new Map<string, HTMLImageElement>();
    const go = (efforts ?? []).slice(-7), older = (efforts ?? []).slice(0, -7).filter((e) => e.record), first = older.length ? older[older.length - 1].award : CHEAPER.today;
    [...go.map((e) => e.login), ...breaks.map((b) => b.by)].forEach((l) => { if (l && !pics.has(l)) { const i = new Image(); i.src = `https://github.com/${l}.png?size=120`; if (still) i.onload = () => draw(performance.now()); pics.set(l, i); } });
    let frame = 0, live = true, before = performance.now(), last = -1; const began = before;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const bits: { x: number; y: number; vx: number; vy: number; life: number; r: number; c: string }[] = [];
    const move = (e: PointerEvent) => { mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5; };
    window.addEventListener('pointermove', move, { passive: true });
    const face = (login: string | null, x: number, y: number, r: number, ring: string) => {
      if (r < 1) return; const img = login ? pics.get(login) : undefined;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = NAVY; ctx.fill(); ctx.clip();
      if (img?.complete && img.naturalWidth) ctx.drawImage(img, x - r, y - r, r * 2, r * 2); else { ctx.fillStyle = '#fff'; ctx.font = `700 ${r}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((login ?? '?')[0].toUpperCase(), x, y); }
      ctx.restore(); ctx.lineWidth = 3.5; ctx.strokeStyle = ring; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.stroke();
    };
    const spray = (x: number, y: number, a: number, n: number, c: string, f: number) => { for (let i = 0; i < n && bits.length < 160; i++) { const b = a + (Math.random() - 0.5) * 2.2, v = f * (0.3 + Math.random()); bits.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, life: 1, r: 1 + Math.random() * 2.6, c }); } };

    // The race as a path: along, then down
    const legs: { from: number; to: number; x0: number; x1: number; a0: number; a1: number }[] = []; let total = 0, cost = first;
    const add = (d: number, x0: number, x1: number, a0: number, a1: number) => { legs.push({ from: total, to: total + d, x0, x1, a0, a1 }); total += d; };
    go.forEach((e, i) => { add(1, i, i + 1, cost, cost); if (e.record) { add(0.9, i + 1, i + 1, cost, e.award); cost = e.award; } });
    if (!go.length) add(1, 0, 0.7, cost, cost);
    const slots = Math.max(1, go.length) + 1, high = Math.max(first, ...go.map((e) => e.award)), low = Math.min(cost, high - 4000) - (high - cost) * 0.12;

    const draw = (time: number) => {
      const dt = Math.min(0.05, (time - before) / 1000); before = time;
      const L = left.current, R = right.current; if (!L || !R) return;
      mouse.sx = mix(mouse.sx, mouse.x, 1 - Math.exp(-dt * 4)); mouse.sy = mix(mouse.sy, mouse.y, 1 - Math.exp(-dt * 4));
      const down = (L.offsetParent as HTMLElement).offsetTop; // the intro sits above both on a phone
      const a = { x: L.offsetLeft, y: L.offsetTop + down, w: L.offsetWidth, h: L.offsetHeight }, b = { x: R.offsetLeft, y: R.offsetTop + down, w: R.offsetWidth, h: R.offsetHeight };
      const words = Math.max(...[L, R].map((e) => e.lastElementChild ? e.offsetHeight - (e.firstElementChild as HTMLElement).offsetTop : 0)), above = wide ? (intro.current?.offsetHeight ?? 0) + 10 : 34;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);

      // Two halves with a slanted seam
      const lean = wide ? Math.min(90, w * 0.06) : 26, blue = ctx.createLinearGradient(b.x, b.y, b.x + b.w * 0.6, b.y + b.h);
      blue.addColorStop(0, '#0033AD'); blue.addColorStop(1, '#0A4BE0');
      const seam: [[number, number], [number, number]] = wide ? [[b.x + lean, 0], [b.x - lean, h]] : [[0, b.y + lean], [w, b.y - lean]];
      ctx.beginPath(); ctx.moveTo(...seam[0]); ctx.lineTo(...seam[1]); ctx.lineTo(w, h); if (wide) ctx.lineTo(w, 0); else ctx.lineTo(0, h); ctx.closePath(); ctx.fillStyle = blue; ctx.fill();
      ctx.strokeStyle = SUN; ctx.lineCap = 'round'; for (const [lw, al] of [[26, 0.05], [14, 0.09], [7, 0.2], [2.5, 1]]) { ctx.globalAlpha = al; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...seam[0]); ctx.lineTo(...seam[1]); ctx.stroke(); }
      ctx.globalAlpha = 1;

      // ---- The shield
      {
        const room = a.h - words - above, r = Math.max(50, Math.min(room * 0.41, a.w * 0.27)), cx = a.x + a.w * (wide ? 0.56 : 0.5) + mouse.sx * -14, cy = a.y + above + room * 0.5 + mouse.sy * -10;
        const at = (t: number, d: number): [number, number] => [cx + Math.cos(t) * d, cy + Math.sin(t) * d];
        const clock = still ? HIT * 4.95 : time - began, n = Math.floor(clock / HIT), k = (clock % HIT) / HIT, who = (i: number) => (i >= 0 && i % 5 === 4 && breaks.length ? breaks[Math.floor(i / 5) % breaks.length] : null), way = (i: number) => (i % 5 === 4 ? -0.62 + Math.floor(i / 5) * 1.9 : -2.4 + i * 2.4);
        const mine = who(n), was = who(n - 1), t = way(n), IMPACT = 0.5;
        if (!still && last !== n && k >= IMPACT) { last = n; const [x, y] = at(t, r * 1.15); if (mine) { spray(x, y, t + Math.PI, 46, SUN, 420); spray(x, y, t, 30, '#FFC2D4', 360); } else spray(x, y, t, 22, '#B9E4FF', 300); }
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.9); glow.addColorStop(0, 'rgba(255,214,107,.4)'); glow.addColorStop(0.5, 'rgba(255,214,107,.09)'); glow.addColorStop(1, 'rgba(255,214,107,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r * 1.9, 0, 7); ctx.fill();
        if (amount) drawCoin(ctx, cx, cy, r * 0.44 * (1 + Math.sin(time * 0.0016) * 0.02));
        const gape = mine ? smooth((k - IMPACT) / 0.1) : was ? 1 - smooth(k / 0.7) : 0, hole = mine ? t : way(n - 1), age = clamp((k - IMPACT) / 0.5);
        for (const [d, lw, pieces, dir, al] of [[1, 8, 36, 1, 1], [0.84, 3.5, 24, -1.6, 0.6], [1.15, 2.5, 54, 0.6, 0.45]]) for (let i = 0; i < pieces; i++) {
          const q = (i / pieces) * TAU + time * 0.00016 * dir, out = gape * clamp(1 - near(q, hole) / 0.36), light = k >= IMPACT ? (1 - age) * clamp(1.4 - Math.abs(near(q, t) - age * 3.1) * 2.6) : 0, gap = (TAU / pieces) * 0.15;
          ctx.globalAlpha = Math.min(1, (al * 0.62 + light) * (1 - out * 0.7)); ctx.strokeStyle = light > 0.25 ? '#fff' : out > 0.1 ? '#FFC2D4' : '#8FCBFF'; ctx.lineWidth = lw * (1 + light * 0.8); ctx.lineCap = 'butt';
          ctx.beginPath(); ctx.arc(cx, cy, r * d + out * r * 0.45, q + gap, q + TAU / pieces - gap); ctx.stroke();
        }
        ctx.globalAlpha = 1; ctx.lineCap = 'round';
        const reach = Math.max(a.w, room) * 0.75, fly = clamp(k / IMPACT), far = r * 1.15 + reach * (1 - fly ** 1.5);
        if (k < IMPACT) { const [x, y] = at(t, far), [u, v] = at(t, far + (mine ? 170 : 100)), tail = ctx.createLinearGradient(x, y, u, v), c = mine ? '255,214,107' : '185,228,255'; tail.addColorStop(0, `rgba(${c},.95)`); tail.addColorStop(1, `rgba(${c},0)`); ctx.strokeStyle = tail; ctx.lineWidth = mine ? 26 : 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(u, v); ctx.stroke(); if (!mine) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); } }
        if (mine) { const [x, y] = at(t, k < IMPACT ? far : mix(r * 1.15, r * 0.78, smooth((k - IMPACT) / 0.2))); face(mine.by, x, y, Math.max(17, r * 0.17), SUN); }
        else if (was && k < 0.55) { const [x, y] = at(way(n - 1), r * 0.78); ctx.globalAlpha = 1 - smooth(k / 0.55); face(was.by, x, y, Math.max(17, r * 0.17), SUN); ctx.globalAlpha = 1; }
      }

      // ---- The race
      {
        const above = wide ? 50 : 56, room = b.h - words - above, pad = wide ? 74 : 34, x0 = b.x + pad + (wide ? lean * 0.6 : 0), x1 = b.x + b.w - pad, y0 = b.y + above + room * (wide ? 0.14 : 0.1), y1 = b.y + above + room * (wide ? 0.9 : 0.94);
        const X = (i: number) => mix(x0, x1, i / slots) + mouse.sx * -14, Y = (v: number) => mix(y0, y1, (high - v) / (high - low)) + mouse.sy * -10;
        const lap = still ? 0.8 : ((time - began) % LAP) / LAP, t = clamp(lap / 0.62) * total, leaving = still ? 0 : smooth((lap - 0.94) / 0.06), leg = legs.find((l) => t <= l.to) ?? legs[legs.length - 1], q = clamp((t - leg.from) / (leg.to - leg.from)), e = leg.a0 !== leg.a1 ? smooth(q) : q;
        const now = { x: mix(leg.x0, leg.x1, e), a: mix(leg.a0, leg.a1, e) }, pts: [number, number][] = [[X(0), Y(first)]];
        for (const l of legs) { if (l.from > t) break; const end = l === leg ? now : { x: l.x1, a: l.a1 }; pts.push([X(end.x), Y(end.a)]); }
        const [hx, hy] = pts[pts.length - 1]; ctx.globalAlpha = 1 - leaving;
        if (price.current) { const v = mix(Math.round(leg.a0 / 100), Math.round(leg.a1 / 100), e); price.current.textContent = (Math.round(v) / 10000).toFixed(4); }
        const path = () => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const [p, c, m] = [pts[i - 1], pts[i], pts[i + 1]]; ctx.arcTo(c[0], c[1], m[0], m[1], Math.min(16, Math.hypot(c[0] - p[0], c[1] - p[1]) / 2, Math.hypot(m[0] - c[0], m[1] - c[1]) / 2)); } ctx.lineTo(hx, hy); };
        const shade = ctx.createLinearGradient(0, y0, 0, y1 + 40); shade.addColorStop(0, 'rgba(255,214,107,.28)'); shade.addColorStop(1, 'rgba(255,214,107,0)');
        path(); ctx.lineTo(hx, y1 + 40); ctx.lineTo(pts[0][0], y1 + 40); ctx.closePath(); ctx.fillStyle = shade; ctx.fill();
        ctx.lineJoin = 'round'; ctx.strokeStyle = SUN; for (const [lw, al] of [[40, 0.03], [30, 0.04], [21, 0.06], [13, 0.12], [5.5, 1]]) { ctx.globalAlpha = al * (1 - leaving); ctx.lineWidth = lw; path(); ctx.stroke(); }
        ctx.globalAlpha = 1 - leaving; const f = Math.max(15, Math.min(27, (x1 - x0) / slots / 2.3));
        go.forEach((g, i) => { const got = legs.filter((l) => l.x1 === i + 1).pop()!, on = smooth((t - got.to + 0.2) * 5); face(g.login, X(i + 1), Y(g.award), f * (g.record ? 1 : 0.74) * on, g.record ? SUN : GREY); });
        if (t < total) { const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 34); g.addColorStop(0, '#fff'); g.addColorStop(0.2, 'rgba(255,224,140,.85)'); g.addColorStop(1, 'rgba(255,214,107,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 34, 0, 7); ctx.fill(); if (!still && leg.a0 !== leg.a1 && Math.random() < 0.7) spray(hx, hy, -Math.PI / 2, 2, SUN, 170); }
        else { const o = smooth((lap - 0.64) / 0.08), qx = X(slots), qy = Y(cost * 0.99); ctx.globalAlpha = o * (1 - leaving); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([3, 8]); ctx.beginPath(); ctx.moveTo(hx + f + 3, hy); ctx.lineTo(qx - f - 4, qy); ctx.stroke(); ctx.setLineDash([5, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(qx, qy, f, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#fff'; ctx.font = `900 ${f}px Unbounded, Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', qx, qy + 1); }
        ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = bits.length - 1; i >= 0; i--) { const s = bits[i]; s.life -= dt * 1.4; if (s.life <= 0) { bits.splice(i, 1); continue; } s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt; ctx.globalAlpha = s.life; ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * s.life, 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      if (live && !still) frame = requestAnimationFrame(draw);
    };
    if (still) { draw(performance.now()); return () => window.removeEventListener('pointermove', move); }
    const view = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); live = e.isIntersecting; if (live) { before = performance.now(); frame = requestAnimationFrame(draw); } });
    view.observe(canvas.current);
    return () => { live = false; cancelAnimationFrame(frame); view.disconnect(); window.removeEventListener('pointermove', move); };
  }, [size, efforts, breaks, amount]);

  const first = breaks[0];
  return (
    <Box ref={stage} position="relative" bg="navy" color="white" overflow="hidden" h={{ base: 'auto', lg: `calc(100svh - ${size.top}px)` }} minH={{ lg: '700px' }}>
      <Box as="canvas" ref={canvas} position="absolute" inset={0} w="100%" h="100%" pointerEvents="none" aria-hidden="true" />
      <Box ref={intro} position={{ base: 'relative', lg: 'absolute' }} zIndex={2} top={0} left={0} px={{ base: 4, md: 14 }} pt={{ base: 7, md: 9 }} pointerEvents="none" w={{ lg: '50%' }}>
        <Heading as="h1" color="white" fontSize={{ base: '4xl', md: '5xl', xl: '6xl' }}>Challenges</Heading>
        <Text mt={3} maxW="50ch" fontSize={{ base: 'md', xl: 'lg' }} opacity={0.9}>Trades, marketplaces and bounties rely on escrow. Help make it safer and cheaper for all of them.</Text>
        <Text mt={2} fontWeight={600} fontSize={{ base: 'sm', md: 'md' }} color="#FFC2D4">Just for fun. These run on a test network, with no real money.</Text>
      </Box>
      <Flex position="relative" zIndex={1} direction={{ base: 'column', lg: 'row' }} h="100%">
        <Side
          ref={left} to="/break-our-escrow" title="Break the escrow" go="Try to break it" open={side === 'break'} shut={side === 'cheap'} onPoint={(on) => setSide(on ? 'break' : null)}
          number={amount ? amount.toLocaleString('en-GB') : 'Gone'} says={amount ? 'test ADA, still in there' : 'Someone got it out'} brief={size.h < 880} body="Get it out without permission. Every hole found here is one that doesn't have to be found with real money."
          leader={first ? <>{first.by && <Face login={first.by} size={30} />}<Text as="span" noOfLines={1}>{first.by ?? 'Someone'} got in first</Text></> : known && 'Nobody has got in yet'}
        />
        <Side
          ref={right} to="/make-it-cheaper" title="Make it cheaper" go="Take the crown" open={side === 'cheap'} shut={side === 'break'} onPoint={(on) => setSide(on ? 'cheap' : null)}
          number={<><Box as="span" srOnly>{ada(lead)}</Box><span ref={price} aria-hidden="true">{(Math.round(lead / 100) / 10000).toFixed(4)}</span></>}
          says={record ? `ADA a payout. The record is ${cheaperBy(lead)} off` : board ? 'ADA a payout, and nobody has beaten it' : 'ADA a payout to start with'} brief={size.h < 880} body="Rewrite the contract to cost less and stay just as safe. Smaller contracts mean lower fees for whoever uses them."
          leader={record ? <><Face login={record.login} size={30} /><Text as="span" noOfLines={1}>♛ {record.login}{record.login === OWNER && ' (host)'}</Text></> : board && 'The crown is free'}
        />
      </Flex>
    </Box>
  );
};
