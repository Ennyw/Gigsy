import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Flex, Heading, Link, Text } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { TakeIt } from './PriceChart';
import { Face } from './parts';
import { CHEAPER, OWNER } from '../../config/challenge';
import { ada, cheaperBy, type Effort } from '../../utils/cheaperBoard';

/** People who ask their device for less motion get the plain chart instead (see MakeItCheaperPage). */
export const wantsStill = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const SUN = '#FFD66B', GREY = '#8E9AC4', NAVY = '#0B1B4D';
const RACE = 0.68, PULLED_BACK = 0.84; // how far through the scroll the race ends, and the whole of it is in view
const rise = keyframes`from { transform: translateY(105%); } to { transform: none; }`;
const nudge = keyframes`0%, 100% { transform: none; } 50% { transform: translateY(7px); }`;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const shown = (award: number) => Math.round(award / 100); // the four digits on the counter

interface Leg { from: number; to: number; x0: number; x1: number; a0: number; a1: number }

/** Turns the entries into a path: along at the current price, then down when someone beats it. */
const plan = (all: Effort[], most: number) => {
  const efforts = all.slice(-most), older = all.slice(0, -most).filter((e) => e.record);
  const first = older.length ? older[older.length - 1].award : CHEAPER.today;
  const legs: Leg[] = []; let t = 0, price = first;
  const add = (size: number, leg: Omit<Leg, 'from' | 'to'>) => { legs.push({ from: t, to: t + size, ...leg }); t += size; };
  efforts.forEach((e, i) => {
    add(e.record ? 1 : 0.7, { x0: i, x1: i + 1, a0: price, a1: price });
    if (e.record) { add(1.1, { x0: i + 1, x1: i + 1, a0: price, a1: e.award }); price = e.award; }
  });
  const leader = [...all].reverse().find((e) => e.record);
  return { efforts, first, legs, length: t, last: price, leader, older: older.length > 0, target: Math.floor((leader?.award ?? first) * 0.99) };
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

export const RaceStage = ({ efforts: all, thread }: { efforts: Effort[]; thread: string }) => {
  const track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), counter = useRef<HTMLDivElement>(null), caption = useRef<HTMLDivElement>(null), title = useRef<HTMLDivElement>(null);
  const reels = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)];
  const [size, setSize] = useState({ w: 0, h: 0, top: 0 });
  const [who, setWho] = useState(-1); // the entry that has the record at this point in the race
  const [whole, setWhole] = useState(false); // the camera has pulled back
  const [on, setOn] = useState<number | null>(null);
  const small = size.w > 0 && size.w < 640, face = small ? 34 : 54;
  const race = useMemo(() => plan(all, size.w && size.w < 640 ? 6 : 12), [all, size.w]);

  // Where everything sits once the camera has pulled back
  const fit = useMemo(() => {
    const { w, h } = size, pad = small ? 28 : Math.max(56, w * 0.07), n = race.efforts.length;
    const high = Math.max(race.first, ...race.efforts.map((e) => e.award));
    // Below the counter and the name, however short the screen is
    const digits = small ? w * 0.186 * 0.9 : Math.min(w * 0.165, window.innerHeight * 0.32) * 0.62, clear = h * (small ? 0.22 : 0.27) + digits + (small ? 150 : 118);
    const top = Math.max(h * (small ? 0.57 : 0.62), clear), bottom = Math.min(h - 84, Math.max(h * (small ? 0.77 : 0.82), top + 70));
    return { x: (i: number) => pad + (i * (w - 2 * pad)) / (n + 1), y: (a: number) => top + ((high - a) / Math.max(1, high - race.target)) * (bottom - top) };
  }, [size, race, small]);

  useEffect(() => {
    const measure = () => {
      const top = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
      // clientWidth and the small viewport height, so a phone's address bar doesn't make it jump
      setSize((s) => { const w = stage.current?.clientWidth ?? 0, h = stage.current?.clientHeight ?? 0; return s.w === w && s.h === h && s.top === top ? s : { w, h, top }; });
    };
    measure();
    const watch = new ResizeObserver(measure);
    if (stage.current) watch.observe(stage.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d'), { w, h } = size;
    if (!ctx || !canvas.current || !track.current || !w) return undefined;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.current.width = w * dpr; canvas.current.height = h * dpr;
    const faces = race.efforts.map((e) => { const img = new Image(); img.src = `https://github.com/${e.login}.png?size=120`; return img; });
    const range = Math.max(1, race.first - race.last);
    const spread = w * (small ? 0.62 : 0.4), fall = Math.max(h * 1.5, (h * 0.55 * race.legs.filter((l) => l.a0 !== l.a1).length)) / range;
    // Under the counter and the name, but always on the screen
    const under = h * (small ? 0.22 : 0.27) + (small ? w * 0.186 : Math.min(w * 0.165, window.innerHeight * 0.32)) + (small ? 110 : 84);
    const anchor = { x: w * (small ? 0.5 : 0.62), y: Math.min(h - 90, Math.max(h * (small ? 0.66 : 0.68), under)) };
    let frame = 0, live = true, p = -1, before = performance.now(), last = { who: -2, whole: false }, lastT = 0;
    const shrink = small ? 0.9 : 0.62;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const sparks: { x: number; y: number; vx: number; vy: number; life: number; r: number }[] = [];
    const rings: { i: number; age: number }[] = [];
    const dust = Array.from({ length: small ? 26 : 60 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, r: 0.6 + ((i * 7) % 10) / 7, d: 0.25 + ((i * 3) % 10) / 14 }));
    const move = (e: PointerEvent) => { mouse.x = e.clientX / w - 0.5; mouse.y = e.clientY / h - 0.5; };
    window.addEventListener('pointermove', move, { passive: true });

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000); before = now;
      const box = track.current!.getBoundingClientRect(), run = box.height - h;
      const aim = clamp((size.top - box.top) / run);
      p = p < 0 ? aim : mix(p, aim, 1 - Math.exp(-dt * 9));
      if (Math.abs(p - aim) < 0.0002) p = aim;
      mouse.sx = mix(mouse.sx, mouse.x, 1 - Math.exp(-dt * 4)); mouse.sy = mix(mouse.sy, mouse.y, 1 - Math.exp(-dt * 4));

      const t = clamp(p / RACE) * race.length, z = smooth((p - RACE) / (PULLED_BACK - RACE));
      const at = Math.max(0, race.legs.findIndex((l) => t <= l.to)), leg = race.legs[at];
      const k = clamp((t - leg.from) / (leg.to - leg.from)), falling = leg.a0 !== leg.a1, eased = falling ? smooth(k) : k;
      const head = { x: mix(leg.x0, leg.x1, eased), a: mix(leg.a0, leg.a1, eased) };

      // The counter rolls exactly as far as the line has fallen
      const digits = mix(shown(leg.a0), shown(leg.a1), eased);
      reels.forEach((r, i) => {
        const place = 10 ** (2 - i), under = digits % place, turn = i === 2 ? digits % 1 : Math.max(0, under - (place - 1));
        if (r.current) r.current.style.transform = `translate3d(0,${-(Math.floor(digits / place + 1e-9) % 10 + turn)}em,0)`;
      });
      if (counter.current) counter.current.style.transform = `translate3d(${-mouse.sx * 18}px,${-mouse.sy * 10}px,0) scale(${mix(1, shrink, z)})`;
      if (caption.current) caption.current.style.transform = `translate3d(0,${-(counter.current?.offsetHeight ?? 0) * (1 - shrink) * z}px,0)`;
      if (title.current) { const there = Math.max(1 - smooth(p / 0.07), smooth((z - 0.6) / 0.4)); title.current.style.opacity = String(there); title.current.style.transform = `translate3d(0,${(1 - there) * -14}px,0)`; }

      const done = race.legs.filter((l) => l.a0 !== l.a1 && t >= mix(l.from, l.to, 0.55)).length;
      const records = race.efforts.map((e, i) => (e.record ? i : -1)).filter((i) => i >= 0);
      const holder = done ? records[done - 1] : -1, back = p >= PULLED_BACK - 0.01;
      if (holder !== last.who || back !== last.whole) {
        if (holder > last.who && last.who > -2) rings.push({ i: holder, age: 0 });
        last = { who: holder, whole: back }; setWho(holder); setWhole(back); if (!back) setOn(null);
      }

      // World to screen: follow the head, or see everything
      const sx = (x: number) => mix(anchor.x + (x - head.x) * spread, fit.x(x), z) + mouse.sx * -14 * (1 - z);
      const sy = (a: number) => mix(anchor.y + (head.a - a) * fall, fit.y(a), z) + mouse.sy * -10 * (1 - z);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const d of dust) {
        const x = (((d.x * w - head.x * spread * d.d * 0.35 * (1 - z)) % w) + w) % w, y = (((d.y * h - now * 0.006 * d.d) % h) + h) % h;
        ctx.globalAlpha = 0.16 + d.d * 0.3; ctx.fillStyle = '#B9E4FF'; ctx.beginPath(); ctx.arc(x, y, d.r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;

      const points: [number, number][] = [[Math.min(sx(0), -20 * (1 - z) + sx(0) * z) - (1 - z) * w, sy(race.first)]];
      for (const l of race.legs) {
        if (l.from > t) break;
        const end = l === leg ? head : { x: l.x1, a: l.a1 };
        points.push([sx(end.x), sy(end.a)]);
      }
      const [hx, hy] = points[points.length - 1];
      const path = () => {
        ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length - 1; i++) {
          const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
          const r = Math.min(mix(34, 14, z), Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, Math.hypot(c[0] - b[0], c[1] - b[1]) / 2);
          ctx.arcTo(b[0], b[1], c[0], c[1], r);
        }
        ctx.lineTo(hx, hy);
      };
      // Light under the line
      const shade = ctx.createLinearGradient(0, points[0][1], 0, Math.max(hy + h * 0.32, points[0][1] + 1));
      shade.addColorStop(0, 'rgba(255,214,107,.20)'); shade.addColorStop(1, 'rgba(255,214,107,0)');
      path(); ctx.lineTo(hx, h + 40); ctx.lineTo(points[0][0], h + 40); ctx.closePath(); ctx.fillStyle = shade; ctx.fill();
      const edge = Math.min(260, w * 0.3), wipe = ctx.createLinearGradient(hx - edge, 0, hx, 0); wipe.addColorStop(0, 'rgba(0,0,0,0)'); wipe.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = wipe; ctx.fillRect(hx - edge, 0, edge + 2, h); ctx.globalCompositeOperation = 'source-over';
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = SUN;
      for (const [width, alpha] of [[58, 0.018], [48, 0.02], [39, 0.024], [31, 0.03], [24, 0.04], [18, 0.055], [13, 0.09], [9.5, 0.16], [mix(7, 5, z), 1]]) { ctx.globalAlpha = alpha; ctx.lineWidth = width; path(); ctx.stroke(); }
      ctx.globalAlpha = 1;

      if (z > 0.7) {
        ctx.globalAlpha = (z - 0.7) * 2; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([3, 9]); ctx.beginPath(); ctx.moveTo(hx + 8, hy); ctx.lineTo(fit.x(race.efforts.length + 1) - face / 2 - 4, fit.y(race.target)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      }

      // Sparks fly off the head as it moves, more when it falls
      const speed = Math.abs(t - lastT) / Math.max(dt, 0.001); lastT = t;
      for (let i = 0; i < Math.min(5, speed * (falling ? 5 : 1.6)) && sparks.length < 130 && z < 0.4; i++) {
        const a = Math.random() * 6.283, v = 30 + Math.random() * (falling ? 260 : 120);
        sparks.push({ x: hx, y: hy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (falling ? 120 : 20), life: 1, r: 1 + Math.random() * 2.6 });
      }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.life -= dt * 1.5; if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.vy += 420 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        ctx.globalAlpha = s.life; ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * s.life, 0, 7); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;

      race.efforts.forEach((e, i) => {
        const x = sx(i + 1), y = sy(e.award), there = clamp((t - (race.legs.find((l) => l.x1 === i + 1)?.to ?? 0) + 0.25) * 4);
        const r = ((e.record ? face : face * 0.72) / 2) * mix(small ? 1.15 : 1.35, 1, z) * there;
        if (r < 1 || y < -80 || y > h + 80) return;
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = NAVY; ctx.fill(); ctx.clip();
        if (faces[i].complete && faces[i].naturalWidth) ctx.drawImage(faces[i], x - r, y - r, r * 2, r * 2);
        else { ctx.fillStyle = '#fff'; ctx.font = `700 ${r}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.login[0].toUpperCase(), x, y); }
        ctx.restore();
        ctx.lineWidth = 3.5; ctx.strokeStyle = e.record ? SUN : GREY; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.stroke();
      });
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i]; ring.age += dt * 1.1; if (ring.age > 1) { rings.splice(i, 1); continue; }
        const e = race.efforts[ring.i]; if (!e) continue;
        ctx.globalAlpha = (1 - ring.age) * 0.8; ctx.strokeStyle = SUN; ctx.lineWidth = 5 * (1 - ring.age) + 1;
        ctx.beginPath(); ctx.arc(sx(ring.i + 1), sy(e.award), face / 2 + ring.age * (small ? 120 : 240), 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      }
      // On a wide screen the name sits on the left, so the line comes out of the dark there
      if (!small && z < 1) {
        const veil = ctx.createLinearGradient(w * 0.1, 0, w * 0.46, 0); veil.addColorStop(0, `rgba(0,0,0,${1 - z})`); veil.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = veil; ctx.fillRect(0, 0, w * 0.46, h); ctx.globalCompositeOperation = 'source-over';
      }
      // The head: a small sun, until it comes to rest
      if (z < 1) {
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 46); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.18, 'rgba(255,224,140,.85)'); g.addColorStop(1, 'rgba(255,214,107,0)');
        ctx.globalAlpha = 1 - z; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 46, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (live) frame = requestAnimationFrame(draw);
    };
    // Only runs while it's on screen
    const view = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame); live = e.isIntersecting;
      if (live) { before = performance.now(); frame = requestAnimationFrame(draw); }
    });
    view.observe(track.current);
    return () => { live = false; cancelAnimationFrame(frame); view.disconnect(); window.removeEventListener('pointermove', move); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, race, fit, small, face]);

  const { leader, target } = race, holder = who >= 0 ? race.efforts[who] : null, picked = on === null ? null : race.efforts[on];
  const prior = holder ? race.efforts.slice(0, who).reverse().find((e) => e.record)?.award ?? race.first : race.first;
  const line = (text: React.ReactNode, key: string, props = {}) => (
    <Box overflow="hidden" {...props}><Box key={key} animation={`${rise} 520ms cubic-bezier(.2,.8,.2,1) both`}>{text}</Box></Box>
  );

  return (
    <Box ref={track} position="relative" h={{ base: `calc(100svh + ${race.length * 36}svh)`, md: `calc(100vh + ${race.length * 42}vh)` }} bg="navy">
      <Box ref={stage} position="sticky" top={`${size.top}px`} h={`calc(100svh - ${size.top}px)`} minH="520px" overflow="hidden" color="white">
        <Box position="absolute" inset="-20%" pointerEvents="none" bg="radial-gradient(38% 46% at 70% 72%, rgba(0,82,255,.62), transparent 70%), radial-gradient(30% 34% at 18% 20%, rgba(0,51,173,.75), transparent 72%)" />

        <Flex position="absolute" zIndex={3} top={{ base: 5, md: 9 }} left={{ base: 4, md: 14 }} right={{ base: 4, md: 14 }} justify="space-between" align="flex-start" gap={6}>
          <Box ref={title}>
            <Heading as="h1" color="white" fontSize={{ base: '3xl', md: '5xl' }}>Make it cheaper</Heading>
            <Text mt={3} maxW="44ch" fontSize={{ base: 'sm', md: 'lg' }} opacity={0.85} display={{ base: 'none', md: size.h < 640 ? 'none' : 'block' }}>Every award costs a little in fees, and most of it is our contract. Shrink it, keep it safe, take the crown.</Text>
            <Text mt={{ base: 2, md: 3 }} fontSize={{ base: 'sm', md: 'md' }} color="#FFC2D4" fontWeight={600}>Just for fun. It's Cardano's test network, so there's no real money to win.</Text>
          </Box>
          <TakeIt as="a" href="#start" display={{ base: 'none', md: 'inline-flex' }} flex="0 0 auto">Take the crown</TakeIt>
        </Flex>

        <Box position="absolute" zIndex={1} top={{ base: '22%', md: '27%' }} left={{ base: 4, md: 14 }} right={0}>
          <Box ref={counter} fontFamily="heading" fontWeight={900} lineHeight="1" letterSpacing="-0.04em" whiteSpace="nowrap" fontSize={{ base: '18.6vw', md: 'min(16.5vw, 32vh)' }} transformOrigin="0 0" aria-label={ada(leader?.award ?? race.first)} role="img" sx={{ willChange: 'transform' }}>
            <span aria-hidden="true">0.0<Reel ref={reels[0]} /><Reel ref={reels[1]} /><Reel ref={reels[2]} /></span>
          </Box>
          <Box ref={caption} aria-live="polite" mt={{ base: 2, md: 3 }} minH="70px">
            {holder ? (
              <>
                {line(<Flex align="center" gap={3}><Face login={holder.login} size={small ? 30 : 44} /><Text as="span" fontFamily="heading" fontWeight={900} fontSize={{ base: '2xl', md: '4xl' }} color="sun">{whole ? '♛ ' : ''}{holder.login}</Text>{holder.login === OWNER && <Text as="span" opacity={0.8}>(us)</Text>}</Flex>, `${who}${whole}`)}
                {line(<Text fontSize={{ base: 'md', md: 'xl' }} opacity={0.9}>{whole ? `holds the record, ${cheaperBy(holder.award)} off. Get to ${ada(target)} to take it.` : `knocks ${(100 - (holder.award / prior) * 100).toFixed(0)}% off`}</Text>, `s${who}${whole}`, { mt: 1 })}
              </>
            ) : line(<Text fontSize={{ base: 'lg', md: '2xl' }} fontWeight={600}>{race.older ? 'ADA for every award. The race so far:' : 'ADA for every award. Then people got involved.'}</Text>, 'start')}
          </Box>
        </Box>

        <Box as="canvas" ref={canvas} position="absolute" inset={0} w="100%" h="100%" zIndex={2} pointerEvents="none" aria-hidden="true" />

        {/* Once the whole race is in view, everyone on it can be opened */}
        <Box position="absolute" inset={0} zIndex={4} pointerEvents={whole ? 'auto' : 'none'} opacity={whole ? 1 : 0} transition="opacity .35s" visibility={whole ? 'visible' : 'hidden'} onMouseLeave={() => setOn(null)}>
          {size.w > 0 && race.efforts.map((e, i) => {
            const d = (e.record ? face : face * 0.72) + 8, x = fit.x(i + 1), y = fit.y(e.award), gap = fit.x(2) - fit.x(1);
            return (
              <React.Fragment key={e.url}>
                <Box
                  as="a" href={e.url} target="_blank" rel="noreferrer" position="absolute" left={`${x - d / 2}px`} top={`${y - d / 2}px`} w={`${d}px`} h={`${d}px`} borderRadius="full"
                  aria-label={`${e.login}, ${ada(e.award)}, ${cheaperBy(e.award)} off${e.record ? ', a record' : ''}`} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)}
                  _hover={{ boxShadow: '0 0 0 5px rgba(255,255,255,.35)' }}
                />
                {e === leader && <Text aria-hidden="true" position="absolute" left={`${x}px`} top={`${y - d / 2 - (small ? 24 : 34)}px`} transform="translateX(-50%)" color="sun" fontSize={small ? '22px' : '32px'} lineHeight="1">♛</Text>}
                {e.record && on === null && (e === leader || gap > 96) && (
                  <Box position="absolute" w="140px" left={`${x - 70}px`} top={`${y + d / 2 + 4}px`} textAlign="center" pointerEvents="none" lineHeight="1.3">
                    <Text fontWeight={700} fontSize="sm">{ada(e.award)}</Text>{!small && <Text fontSize="xs" opacity={0.75} noOfLines={1}>{e.login}</Text>}
                  </Box>
                )}
              </React.Fragment>
            );
          })}
          {size.w > 0 && (
            <Flex
              as="a" href="#start" position="absolute" left={`${fit.x(race.efforts.length + 1) - face / 2}px`} top={`${fit.y(target) - face / 2}px`} w={`${face}px`} h={`${face}px`} align="center" justify="center" borderRadius="full"
              border="3px dashed white" bg="navy" fontFamily="heading" fontWeight={900} fontSize={small ? 'md' : '2xl'} _hover={{ bg: 'sun', color: 'navy' }} aria-label={`You? Get to ${ada(target)} or less to take the record`}
            >?<Text as="span" position="absolute" top="calc(100% + 6px)" fontFamily="body" fontSize="sm" color="white">You?</Text></Flex>
          )}
          {picked && on !== null && (
            <Box position="absolute" zIndex={6} pointerEvents="none" bg="white" color="navy" borderRadius="xl" px={4} py={3} fontSize="sm" whiteSpace="nowrap" bottom={`${size.h - fit.y(picked.award) + face / 2 + 12}px`} {...(fit.x(on + 1) > size.w / 2 ? { right: `${size.w - fit.x(on + 1) - face / 2}px` } : { left: `${fit.x(on + 1) - face / 2}px` })}>
              <Text fontWeight={700}>{ada(picked.award)}, {cheaperBy(picked.award)} off</Text>
              <Text>{picked.login}{picked.record && ' set a record'}</Text>
              <Text color="muted">{new Date(picked.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
            </Box>
          )}
        </Box>

        <Flex position="absolute" zIndex={5} bottom={{ base: 5, md: 8 }} left={{ base: 4, md: 14 }} right={{ base: 4, md: 14 }} justify="space-between" align="center" gap={4}>
          {whole
            ? <Link href={thread} isExternal color="white" fontWeight={600} fontSize={{ base: 'sm', md: 'md' }}>Post an entry on GitHub</Link>
            : <Text fontWeight={600} opacity={0.9} aria-hidden="true"><Box as="span" display="inline-block" mr={2} animation={`${nudge} 1.6s infinite`}>↓</Box>Scroll to watch</Text>}
          <TakeIt as="a" href="#start" size="md" display={{ base: 'inline-flex', md: 'none' }}>Take the crown</TakeIt>
        </Flex>
      </Box>
    </Box>
  );
};
