import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Flex, Heading, Link, Text } from '@chakra-ui/react';
import { TakeIt } from './PriceChart';
import { Face } from './parts';
import { GREY, NAVY, SUN, clamp, mix, nudge, rise, smooth, useStageSize } from './stage';
import type { Break } from '../../utils/challengeBoard';

// The attacks in scripts/challenge/our-attempts.mjs, which anyone can run. The shield stopped every one.
const STOPPED = [
  'Take it with no signature', 'Sign it as somebody else', 'Ask for the refund yourself', 'Hide it beside a lock of your own', 'Send it nonsense',
  'Award it to yourself', 'Award it to yourself, at another address', 'Pay a millionth short', 'Name one winner, pay another', 'Empty two locks with one payment',
  'Award one and refund another', 'Take the refund early', 'Take it early, with an end time', 'Take it at the exact deadline',
];
const FROM = 0.05, HELD = 0.5, THROUGH = 0.74, BACK = 0.88; // of the scroll: attacks bounce, people get through, and it all comes into view
const TAU = Math.PI * 2, PIECES = 40;
const turn = (i: number) => -2.4 + i * 2.4; // evenly scattered: each attack comes from somewhere new
const GAPS = [-0.62, 0.72, 2.05, -1.9]; // where people got in
const YOU = 2.72;

export const BreakStage = ({ breaks: all, amount, until, contract, thread }: { breaks: Break[]; amount: number; until?: string; contract: string; thread: string }) => {
  const track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLDivElement>(null), number = useRef<HTMLDivElement>(null), caption = useRef<HTMLDivElement>(null);
  const size = useStageSize(stage), small = size.w > 0 && size.w < 640, face = small ? 38 : 58;
  const [now, setNow] = useState(-1); // -1 the start, 0 to 13 an attack, 100 and up someone trying, 200 and up them getting in, 999 the whole of it
  const room = small && size.h < 600 ? 2 : GAPS.length; // faces that fit around the shield
  const breaks = useMemo(() => all.slice(0, room), [all, room]);
  const ring = useMemo(() => {
    const { w, h } = size;
    return small ? { x: w * 0.5, y: h * 0.69, r: Math.min(w * 0.25, h * 0.138) } : { x: w * 0.72, y: h * 0.54, r: Math.min(w * 0.16, h * 0.255) };
  }, [size, small]);
  const spot = (a: number, far = 1.42) => ({ x: ring.x + Math.cos(a) * ring.r * far, y: ring.y + Math.sin(a) * ring.r * far });

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d'), { w, h } = size;
    if (!ctx || !canvas.current || !track.current || !w) return undefined;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.current.width = w * dpr; canvas.current.height = h * dpr;
    const faces = breaks.map((b) => { const img = new Image(); if (b.by) img.src = `https://github.com/${b.by}.png?size=120`; return img; });
    const reach = Math.hypot(w, h) * 0.62, shrink = small ? 0.9 : 0.7;
    const each = (HELD - FROM) / STOPPED.length, slot = (THROUGH - HELD) / Math.max(1, breaks.length);
    let frame = 0, live = true, p = -1, before = performance.now(), shown = -2, jolt = 0, was = 0;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const bits: { x: number; y: number; vx: number; vy: number; life: number; r: number; c: string }[] = [];
    const waves: { a: number; age: number; big: boolean }[] = [];
    const dust = Array.from({ length: small ? 26 : 60 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, r: 0.6 + ((i * 7) % 10) / 7, d: 0.25 + ((i * 3) % 10) / 14 }));
    const move = (e: PointerEvent) => { mouse.x = e.clientX / w - 0.5; mouse.y = e.clientY / h - 0.5; };
    window.addEventListener('pointermove', move, { passive: true });
    const burst = (x: number, y: number, a: number, n: number, c: string, force: number) => {
      for (let i = 0; i < n && bits.length < 220; i++) { const b = a + (Math.random() - 0.5) * 2.2, v = force * (0.3 + Math.random()); bits.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, life: 1, r: 1 + Math.random() * 3, c }); }
    };

    const draw = (time: number) => {
      const dt = Math.min(0.05, (time - before) / 1000); before = time;
      const box = track.current!.getBoundingClientRect(), aim = clamp((size.top - box.top) / (box.height - h));
      p = p < 0 ? aim : mix(p, aim, 1 - Math.exp(-dt * 9)); if (Math.abs(p - aim) < 0.0002) p = aim;
      mouse.sx = mix(mouse.sx, mouse.x, 1 - Math.exp(-dt * 4)); mouse.sy = mix(mouse.sy, mouse.y, 1 - Math.exp(-dt * 4));
      const z = smooth((p - THROUGH) / (BACK - THROUGH));

      // What the words should say
      let say = -1;
      if (p >= BACK - 0.02) say = 999;
      else if (p >= HELD && breaks.length) { const i = Math.min(breaks.length - 1, Math.floor((p - HELD) / slot)); say = (p >= HELD + slot * (i + 0.5) ? 200 : 100) + i; }
      else if (p >= FROM) say = Math.min(STOPPED.length - 1, Math.floor((p - FROM) / each));
      if (say !== shown) { shown = say; setNow(say); }
      if (title.current) { const there = Math.max(1 - smooth(p / 0.06), smooth((z - 0.5) / 0.5)); title.current.style.opacity = String(there); title.current.style.transform = `translate3d(0,${(1 - there) * -14}px,0)`; }
      if (number.current) number.current.style.transform = `translate3d(${-mouse.sx * 18 + (Math.random() - 0.5) * jolt * 16}px,${-mouse.sy * 10 + (Math.random() - 0.5) * jolt * 16}px,0) scale(${mix(1, shrink, z)})`;
      if (caption.current) caption.current.style.transform = `translate3d(0,${-(number.current?.offsetHeight ?? 0) * (1 - shrink) * z}px,0)`;

      const cx = ring.x + mouse.sx * -16, cy = ring.y + mouse.sy * -12, R = ring.r, spin = p * 5 + time * 0.00008;
      const at = (a: number, r: number): [number, number] => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      // Things happen as the scroll passes them, forwards only
      if (p > was) {
        STOPPED.forEach((_, i) => { const hit = FROM + each * (i + 0.62); if (was < hit && p >= hit) { const [x, y] = at(turn(i), R * 1.17); burst(x, y, turn(i), small ? 14 : 26, '#B9E4FF', 340); waves.push({ a: turn(i), age: 0, big: false }); jolt = 0.6; } });
        breaks.forEach((_, i) => { const hit = HELD + slot * (i + 0.5); if (was < hit && p >= hit) { const [x, y] = at(GAPS[i], R * 1.17); burst(x, y, GAPS[i] + Math.PI, 60, SUN, 520); burst(x, y, GAPS[i], 40, '#FFC2D4', 420); waves.push({ a: GAPS[i], age: 0, big: true }); jolt = 1.6; } });
      }
      was = p; jolt *= Math.exp(-dt * 6);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const d of dust) { ctx.globalAlpha = 0.16 + d.d * 0.3; ctx.fillStyle = '#B9E4FF'; ctx.beginPath(); ctx.arc((((d.x * w - p * w * d.d) % w) + w) % w, (((d.y * h - time * 0.006 * d.d) % h) + h) % h, d.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.save(); ctx.translate((Math.random() - 0.5) * jolt * 12, (Math.random() - 0.5) * jolt * 12);

      // Light from inside, and the coin
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9);
      glow.addColorStop(0, `rgba(255,214,107,${amount ? 0.42 : 0.08})`); glow.addColorStop(0.45, 'rgba(255,214,107,.10)'); glow.addColorStop(1, 'rgba(255,214,107,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, 7); ctx.fill();
      const coin = R * 0.44 * (1 + Math.sin(time * 0.0016) * 0.02);
      if (amount) {
        ctx.fillStyle = '#E0A92E'; ctx.beginPath(); ctx.arc(cx, cy + coin * 0.08, coin, 0, 7); ctx.fill();
        ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(cx, cy, coin, 0, 7); ctx.fill();
        ctx.lineWidth = coin * 0.06; ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.arc(cx, cy, coin * 0.8, 0, 7); ctx.stroke();
        // The ADA sign, drawn, because few fonts have it
        ctx.strokeStyle = NAVY; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = coin * 0.13;
        ctx.beginPath(); ctx.moveTo(cx - coin * 0.34, cy + coin * 0.42); ctx.lineTo(cx, cy - coin * 0.46); ctx.lineTo(cx + coin * 0.34, cy + coin * 0.42); ctx.stroke();
        ctx.lineWidth = coin * 0.085; for (const y of [0.02, 0.2]) { ctx.beginPath(); ctx.moveTo(cx - coin * 0.46, cy + coin * y); ctx.lineTo(cx + coin * 0.46, cy + coin * y); ctx.stroke(); }
      } else { ctx.setLineDash([4, 10]); ctx.lineWidth = 3; ctx.strokeStyle = SUN; ctx.beginPath(); ctx.arc(cx, cy, coin, 0, 7); ctx.stroke(); ctx.setLineDash([]); }

      // The shield: rings of plates. Plates near a break are blown out and stay out.
      const open = breaks.map((_, i) => smooth((p - (HELD + slot * (i + 0.5))) / 0.03));
      const near = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
      for (const [r, wide, pieces, way, alpha] of [[1, 9, PIECES, 1, 1], [0.84, 4, 26, -1.6, 0.6], [1.15, 2.5, 60, 0.6, 0.45]]) {
        for (let k = 0; k < pieces; k++) {
          const a = (k / pieces) * TAU + spin * way * 0.4; let out = 0, light = 0;
          breaks.forEach((_, i) => { const n = near(a, GAPS[i]); if (n < 0.34) out = Math.max(out, open[i] * (1 - n / 0.34)); });
          for (const v of waves) light = Math.max(light, (1 - v.age) * clamp(1.4 - Math.abs(near(a, v.a) - v.age * 3.1) * 2.6));
          const gap = (TAU / pieces) * 0.15, rr = R * r + out * R * 0.5;
          ctx.globalAlpha = Math.min(1, (alpha * 0.62 + light) * (1 - out * 0.72)); ctx.strokeStyle = light > 0.25 ? '#FFFFFF' : out > 0.1 ? '#FFC2D4' : '#8FCBFF'; ctx.lineWidth = wide * (1 + light * 0.8); ctx.lineCap = 'butt';
          ctx.beginPath(); ctx.arc(cx, cy, rr, a + gap + out * 0.25, a + TAU / pieces - gap + out * 0.25); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Attacks that bounce, each leaving a scorch
      STOPPED.forEach((_, i) => {
        const k = (p - (FROM + each * i)) / each, a = turn(i); if (k <= 0) return;
        const [mx, my] = at(a, R * 1.17);
        if (k < 0.62) {
          const f = 1 - (k / 0.62) ** 1.6, [x, y] = at(a, R * 1.17 + reach * f), [tx, ty] = at(a, R * 1.17 + reach * f + 110);
          const tail = ctx.createLinearGradient(x, y, tx, ty); tail.addColorStop(0, 'rgba(185,228,255,.95)'); tail.addColorStop(1, 'rgba(185,228,255,0)');
          ctx.strokeStyle = tail; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
        } else { ctx.globalAlpha = 0.75; ctx.strokeStyle = GREY; ctx.lineWidth = 2.5; ctx.beginPath(); for (const s of [1, -1]) { ctx.moveTo(mx - 4, my - 4 * s); ctx.lineTo(mx + 4, my + 4 * s); } ctx.stroke(); ctx.globalAlpha = 1; }
      });

      // People who got in
      breaks.forEach((b, i) => {
        const k = (p - (HELD + slot * i)) / slot, a = GAPS[i]; if (k <= 0) return;
        const flight = clamp(k / 0.5), inside = smooth((k - 0.5) / 0.2), rest = z;
        const far = k < 0.5 ? R * 1.17 + reach * (1 - flight ** 1.5) : mix(mix(R * 1.17, R * 0.78, inside), R * 1.42, rest);
        const [x, y] = at(a, far), r = (face / 2) * mix(1.15, 1, rest);
        if (k < 0.6) { const [tx, ty] = at(a, far + 220); const tail = ctx.createLinearGradient(x, y, tx, ty); tail.addColorStop(0, 'rgba(255,214,107,.95)'); tail.addColorStop(1, 'rgba(255,214,107,0)'); ctx.strokeStyle = tail; ctx.lineWidth = r * 1.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); }
        if (rest > 0) { ctx.globalAlpha = rest * 0.8; ctx.strokeStyle = SUN; ctx.lineWidth = 2; ctx.setLineDash([3, 7]); ctx.beginPath(); ctx.moveTo(...at(a, R * 0.5)); ctx.lineTo(...at(a, R * 1.42 - r)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = NAVY; ctx.fill(); ctx.clip();
        if (faces[i].complete && faces[i].naturalWidth) ctx.drawImage(faces[i], x - r, y - r, r * 2, r * 2);
        else { ctx.fillStyle = '#fff'; ctx.font = `700 ${r}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((b.by ?? '?')[0].toUpperCase(), x, y); }
        ctx.restore(); ctx.lineWidth = 3.5; ctx.strokeStyle = SUN; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.stroke();
      });

      for (let i = waves.length - 1; i >= 0; i--) {
        const v = waves[i]; v.age += dt * (v.big ? 0.8 : 1.5); if (v.age > 1) { waves.splice(i, 1); continue; }
        if (v.big) { const [x, y] = at(v.a, R * 1.17); ctx.globalAlpha = (1 - v.age) * 0.8; ctx.strokeStyle = SUN; ctx.lineWidth = 6 * (1 - v.age) + 1; ctx.beginPath(); ctx.arc(x, y, v.age * w * 0.5, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = bits.length - 1; i >= 0; i--) { const s = bits[i]; s.life -= dt * 1.3; if (s.life <= 0) { bits.splice(i, 1); continue; } s.vx *= 0.985; s.vy = s.vy * 0.985 + 240 * dt; s.x += s.vx * dt; s.y += s.vy * dt; ctx.globalAlpha = s.life; ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * s.life, 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.restore();
      if (live) frame = requestAnimationFrame(draw);
    };
    const view = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); live = e.isIntersecting; if (live) { before = performance.now(); frame = requestAnimationFrame(draw); } });
    view.observe(track.current);
    return () => { live = false; cancelAnimationFrame(frame); view.disconnect(); window.removeEventListener('pointermove', move); };
  }, [size, ring, breaks, small, face, amount]);

  const whole = now === 999, person = now >= 100 && now < 999 ? breaks[now % 100] : null, inside = now >= 200, stopped = now >= 0 && now < 100;
  const line = (text: React.ReactNode, key: string, props = {}) => <Box overflow="hidden" {...props}><Box key={key} animation={`${rise} ${stopped ? 260 : 520}ms cubic-bezier(.2,.8,.2,1) both`}>{text}</Box></Box>;
  const big = (text: React.ReactNode, color = 'white') => <Text as="span" fontFamily="heading" fontWeight={900} fontSize={{ base: 'xl', md: '4xl' }} lineHeight="1.15" color={color}>{text}</Text>;
  const people = new Set(all.map((b, i) => b.by?.toLowerCase() ?? i)).size, crowd = people === 1 ? '1 person has got in' : `${people} people have got in`;

  return (
    <Box ref={track} position="relative" h={{ base: '380svh', md: '460vh' }} bg="navy">
      <Box ref={stage} position="sticky" top={`${size.top}px`} h={`calc(100svh - ${size.top}px)`} minH="520px" overflow="hidden" color="white">
        <Box position="absolute" inset="-20%" pointerEvents="none" bg="radial-gradient(38% 46% at 70% 58%, rgba(0,82,255,.55), transparent 70%), radial-gradient(30% 34% at 18% 20%, rgba(0,51,173,.75), transparent 72%)" />
        <Box as="canvas" ref={canvas} position="absolute" inset={0} w="100%" h="100%" zIndex={1} pointerEvents="none" aria-hidden="true" />

        <Flex position="absolute" zIndex={3} top={{ base: 5, md: 9 }} left={{ base: 4, md: 14 }} right={{ base: 4, md: 14 }} justify="space-between" align="flex-start" gap={6}>
          <Box ref={title}>
            <Heading as="h1" color="white" fontSize={{ base: '3xl', md: '5xl' }}>Break the escrow</Heading>
            <Text mt={3} maxW={{ md: '44ch', lg: '64ch' }} fontSize={{ base: 'sm', md: 'lg' }} opacity={0.85} display={{ base: 'none', md: size.h < 640 ? 'none' : 'block' }}>Escrow holds money between people who don't know each other. Find the holes here, with test ADA, before someone finds them with real money.</Text>
            <Text mt={{ base: 2, md: 3 }} fontSize={{ base: 'sm', md: 'md' }} color="#FFC2D4" fontWeight={600}>Just for fun. It's Cardano's test network, so there's no real money to win.</Text>
          </Box>
          <TakeIt as="a" href="#start" display={{ base: 'none', md: 'inline-flex' }} flex="0 0 auto">Try to break it</TakeIt>
        </Flex>

        <Box position="absolute" zIndex={2} top={{ base: '22%', md: '30%' }} left={{ base: 4, md: 14 }} w={{ base: 'calc(100% - 32px)', md: '46%' }}>
          <Box ref={number} role="status" fontFamily="heading" fontWeight={900} lineHeight="1" letterSpacing="-0.05em" whiteSpace="nowrap" fontSize={{ base: '22vw', md: 'min(15vw, 30vh)' }} transformOrigin="0 0" sx={{ willChange: 'transform' }}>{amount || 'Gone'}</Box>
          <Box ref={caption} mt={{ base: 2, md: 4 }} minH="90px">
            {now === -1 && line(<Text fontSize={{ base: 'lg', md: '2xl' }} fontWeight={600}>{amount ? 'test ADA, behind one small contract.' : 'Someone got it out.'}</Text>, 'start')}
            {stopped && <>{line(big(STOPPED[now]), `a${now}`)}{line(<Text fontSize={{ base: 'md', md: 'xl' }} opacity={0.9}>Refused. That's {now + 1} of {STOPPED.length}.</Text>, `r${now}`, { mt: 1 })}</>}
            {person && <>{line(<Flex align="center" gap={3}>{person.by && <Face login={person.by} size={small ? 30 : 44} />}{big(person.by ?? 'Someone', 'sun')}</Flex>, `p${now % 100}`)}{line(<Text fontSize={{ base: 'md', md: 'xl' }} opacity={0.9}>{!inside ? 'takes a run at it.' : person.prize ? 'took the lot.' : 'got through, with test ADA of their own.'}</Text>, `q${now}`, { mt: 1 })}</>}
            {whole && <>{line(big(!amount ? 'The safe is empty' : all.length ? 'Still in there' : 'Nobody has got in yet', 'sun'), 'whole')}{line(<Text fontSize={{ base: 'md', md: 'xl' }} opacity={0.9}>{all.length ? `${crowd}. ${amount ? 'The main prize is waiting.' : ''}` : 'Every attack so far has bounced off.'}{amount && until ? ` Open until ${until}.` : ''}</Text>, 'more', { mt: 1 })}</>}
          </Box>
        </Box>

        <Box position="absolute" inset={0} zIndex={4} pointerEvents={whole ? 'auto' : 'none'} opacity={whole ? 1 : 0} transition="opacity .35s" visibility={whole ? 'visible' : 'hidden'}>
          {size.w > 0 && breaks.map((b, i) => {
            const at = spot(GAPS[i]), d = face + 8;
            return (
              <Box key={b.proof} as="a" href={b.writeup ?? b.proof} target="_blank" rel="noreferrer" position="absolute" left={`${at.x - d / 2}px`} top={`${at.y - d / 2}px`} w={`${d}px`} h={`${d}px`} borderRadius="full" _hover={{ boxShadow: '0 0 0 5px rgba(255,255,255,.35)' }} aria-label={`${b.by ?? 'Someone'} got in. ${b.writeup ? 'See how' : 'See the transaction'}`}>
                <Text position="absolute" top="calc(100% + 4px)" left="50%" transform="translateX(-50%)" fontSize="sm" fontWeight={700} whiteSpace="nowrap">{i === 0 ? '♛ ' : ''}{b.by ?? 'Someone'}</Text>
              </Box>
            );
          })}
          {size.w > 0 && (
            <Flex as="a" href="#start" position="absolute" left={`${spot(YOU).x - face / 2}px`} top={`${spot(YOU).y - face / 2}px`} w={`${face}px`} h={`${face}px`} align="center" justify="center" borderRadius="full" border="3px dashed white" bg="navy" fontFamily="heading" fontWeight={900} fontSize={small ? 'md' : '2xl'} _hover={{ bg: 'sun', color: 'navy' }} aria-label="You? See how to start">?
              <Text as="span" position="absolute" top="calc(100% + 6px)" fontFamily="body" fontSize="sm" color="white">You?</Text>
            </Flex>
          )}
        </Box>

        <Flex position="absolute" zIndex={5} bottom={{ base: 5, md: 8 }} left={{ base: 4, md: 14 }} right={{ base: 4, md: 14 }} justify="space-between" align="center" gap={4}>
          {whole
            ? <Flex gap={5} fontWeight={600} fontSize={{ base: 'sm', md: 'md' }}><Link href={contract} isExternal color="white">Read the contract</Link><Link href={thread} isExternal color="white" display={{ base: 'none', md: 'inline' }}>Talk about it on GitHub</Link></Flex>
            : <Text fontWeight={600} opacity={0.9} aria-hidden="true"><Box as="span" display="inline-block" mr={2} animation={`${nudge} 1.6s infinite`}>↓</Box>Scroll to watch</Text>}
          <TakeIt as="a" href="#start" size="md" display={{ base: 'inline-flex', md: 'none' }}>Try to break it</TakeIt>
        </Flex>
      </Box>
    </Box>
  );
};
