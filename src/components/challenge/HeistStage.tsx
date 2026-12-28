import React, { useEffect, useRef, useState } from 'react';
import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import { TakeIt } from './PriceChart';
import { Face } from './parts';
import { NAVY, SUN, clamp, mix, smooth, useStageSize, wantsStill } from './stage';
import { OWNER, ROUND2 } from '../../config/challenge';
import { ada, cheaperBy, type Phase, type Reign, type Round2Board } from '../../utils/round2Board';

const PINK = '#FFC2D4', HOP = 1700, REST = 3600; // ms for each time the crown moves, and at the end before it starts again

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
  const stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), words = useRef<HTMLDivElement>(null);
  const size = useStageSize(stage), reigns = board?.reigns, held = board?.crown;
  const [step, setStep] = useState(-1); // which reign the story has reached, or -1 for now

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d'), { w, h } = size;
    if (!ctx || !canvas.current || !w || !h) return undefined;
    const wide = w >= 992, still = wantsStill(), dpr = Math.min(w * h > 2_500_000 ? 1.5 : 2, window.devicePixelRatio || 1);
    canvas.current.width = w * dpr; canvas.current.height = h * dpr;
    // The last few holders. A fix is part of the same reign, and the same person twice running is one stop.
    const all = (reigns ?? []).filter((r, i, l) => !i || l[i - 1].login !== r.login), who: Reign[] = all.slice(wide ? -5 : -4), n = who.length;
    const pics = who.map((r) => { const i = new Image(); i.src = `https://github.com/${r.login}.png?size=200`; if (still) i.onload = () => draw(performance.now()); return i; });
    const began = performance.now(), lap = Math.max(0, n - 1) * HOP + REST;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 }, bits: { x: number; y: number; vx: number; vy: number; life: number; r: number; c: string }[] = [];
    let frame = 0, live = true, before = began, told = -2, sprung = -1;
    const move = (e: PointerEvent) => { mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5; };
    window.addEventListener('pointermove', move, { passive: true });
    const dust = Array.from({ length: wide ? 60 : 26 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, r: 0.6 + ((i * 7) % 10) / 7, d: 0.25 + ((i * 3) % 10) / 14 }));

    const draw = (time: number) => {
      const dt = Math.min(0.05, (time - before) / 1000); before = time;
      mouse.sx = mix(mouse.sx, mouse.x, 1 - Math.exp(-dt * 4)); mouse.sy = mix(mouse.sy, mouse.y, 1 - Math.exp(-dt * 4));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const d of dust) { ctx.globalAlpha = 0.14 + d.d * 0.28; ctx.fillStyle = '#B9E4FF'; ctx.beginPath(); ctx.arc(d.x * w + mouse.sx * -30 * d.d, (((d.y * h - time * 0.006 * d.d) % h) + h) % h, d.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;

      // Where it all happens: beside the words on a wide screen, and under them on a phone
      const top = wide ? 0 : (words.current?.offsetHeight ?? h * 0.5), x0 = wide ? w * 0.53 : 34, x1 = wide ? w - 70 : w - 34, base = wide ? h * 0.71 : top + 172, sky = wide ? h * 0.3 : top + 66;
      const R = Math.min(wide ? 66 : 34, (x1 - x0) / Math.max(3, n) / 2.75), arch = Math.min(wide ? 170 : 26, Math.max(0, base - R - sky) * 0.7);
      const spot = (i: number): [number, number] => { const q = n > 1 ? i / (n - 1) : 0.5; return [mix(x0 + R, x1 - R, n > 1 ? q : 0.5) + mouse.sx * -16, base - R - Math.sin(q * Math.PI * 0.82 + 0.1) * arch + mouse.sy * -10]; };
      const on = ([x, y]: [number, number]): [number, number] => [x, y - R * 1.42];

      const clock = still ? lap - 1 : (time - began) % lap, moves = Math.max(0, n - 1), i = Math.min(moves, Math.floor(clock / HOP)), k = i < moves ? (clock % HOP) / HOP : 1;
      const stolen = i < moves && who[i + 1].how === 'robbery', go = i < moves ? (stolen ? smooth((k - 0.34) / 0.3) : smooth((k - 0.2) / 0.62)) : 0, holder = go > 0.6 ? i + 1 : i;
      if (told !== (i >= moves ? -1 : holder)) { told = i >= moves ? -1 : holder; setStep(told); }

      // The floor, and a spotlight on whoever has it
      let crown: [number, number] = n ? on(spot(i)) : [mix(x0, x1, 0.5) + mouse.sx * -16, (sky + base) / 2 + (wide ? 0 : 6) + Math.sin(time * 0.0016) * 8], turn = n ? Math.sin(time * 0.002) * 0.05 : Math.sin(time * 0.0012) * 0.12;
      if (n && go > 0) {
        const a = crown, b = on(spot(i + 1)), up = stolen ? 60 : R * 2.4;
        crown = [mix(a[0], b[0], go), mix(a[1], b[1], go) - Math.sin(go * Math.PI) * up]; turn = stolen ? Math.sin(go * Math.PI) * 0.9 : go * Math.PI * 2;
      }
      const beam = ctx.createLinearGradient(0, 0, 0, base + 30); beam.addColorStop(0, 'rgba(255,224,140,0)'); beam.addColorStop(0.35, 'rgba(255,224,140,.10)'); beam.addColorStop(1, 'rgba(255,224,140,.26)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(crown[0] - 16 + mouse.sx * 60, wide ? -10 : top + 10); ctx.lineTo(crown[0] + 16 + mouse.sx * 60, wide ? -10 : top + 10); ctx.lineTo(crown[0] + R * 1.9, base + 22); ctx.lineTo(crown[0] - R * 1.9, base + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,224,140,.26)'; ctx.beginPath(); ctx.ellipse(crown[0], base + 22, R * 1.9, R * 0.3, 0, 0, 7); ctx.fill();

      // The way it went. Pink where it was stolen.
      ctx.lineCap = 'round';
      for (let j = 0; j < moves; j++) {
        const [ax, ay] = spot(j), [bx, by] = spot(j + 1), done = j < i || (j === i && go >= 1), theft = who[j + 1].how === 'robbery';
        ctx.globalAlpha = done || i >= moves ? 0.95 : 0.28; ctx.strokeStyle = theft ? PINK : SUN; ctx.lineWidth = theft ? 4 : 3; ctx.setLineDash(theft ? [] : [1, 9]);
        const a = Math.atan2(by - ay, bx - ax), g = R + 12;
        ctx.beginPath(); ctx.moveTo(ax + Math.cos(a) * g, ay + Math.sin(a) * g); ctx.lineTo(bx - Math.cos(a) * g, by - Math.sin(a) * g); ctx.stroke();
      }
      ctx.setLineDash([]); ctx.globalAlpha = 1;

      who.forEach((r, j) => {
        const [x, y] = spot(j), has = j === holder, thief = r.how === 'robbery';
        // A thief comes out of the dark, takes it, and stands where they are
        const lunge = stolen && j === i + 1 ? smooth(k / 0.32) * (1 - smooth((k - 0.42) / 0.3)) : 0, [vx] = spot(Math.max(0, j - 1)), fx = mix(x, vx + R * 1.5, lunge), shake = stolen && j === i && k > 0.3 && k < 0.62 ? Math.sin(time * 0.09) * 5 : 0;
        ctx.save(); ctx.globalAlpha = i < moves && j > i + (k > 0.02 ? 1 : 0) ? 0.35 : 1;
        ctx.beginPath(); ctx.arc(fx + shake, y, R, 0, 7); ctx.fillStyle = '#14286A'; ctx.fill(); ctx.save(); ctx.clip();
        if (pics[j].complete && pics[j].naturalWidth) ctx.drawImage(pics[j], fx + shake - R, y - R, R * 2, R * 2); else { ctx.fillStyle = '#fff'; ctx.font = `700 ${R}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(r.login[0].toUpperCase(), fx + shake, y); }
        ctx.restore();
        ctx.lineWidth = has ? 6 : 3.5; ctx.strokeStyle = has ? SUN : thief ? PINK : '#8E9AC4'; ctx.beginPath(); ctx.arc(fx + shake, y, R + 2, 0, 7); ctx.stroke();
        if (R > 26) {
          ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff'; ctx.font = `700 ${wide ? 16 : 12.5}px Inter`;
          const name = r.login.length > (wide ? 14 : 9) ? `${r.login.slice(0, wide ? 13 : 8)}…` : r.login; ctx.fillText(name, x, y + R + (wide ? 28 : 20));
          ctx.font = `600 ${wide ? 14 : 11}px Inter`; ctx.fillStyle = thief ? PINK : SUN; ctx.fillText(thief ? 'robbed it' : r.how === 'standing' ? 'inherited it' : r.award ? (r.award / 1e6).toFixed(4) : '', x, y + R + (wide ? 48 : 35));
        }
        ctx.restore();
      });

      const grab = stolen && go > 0.02 && sprung !== i;
      if (grab && !still) { sprung = i; const [x, y] = on(spot(i)); for (let b = 0; b < 46; b++) { const a = Math.random() * 6.283, v = 80 + Math.random() * 340; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 1, r: 1 + Math.random() * 3, c: b % 3 ? PINK : SUN }); } }
      if (i >= moves) sprung = -1;
      ctx.globalCompositeOperation = 'lighter';
      for (let b = bits.length - 1; b >= 0; b--) { const s = bits[b]; s.life -= dt * 1.3; if (s.life <= 0) { bits.splice(b, 1); continue; } s.vy += 420 * dt; s.x += s.vx * dt; s.y += s.vy * dt; ctx.globalAlpha = s.life; ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * s.life, 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;

      const size2 = n ? R * 0.62 : Math.min(wide ? 118 : 58, (x1 - x0) * 0.2), glow = ctx.createRadialGradient(crown[0], crown[1], 0, crown[0], crown[1], size2 * 2.8);
      glow.addColorStop(0, 'rgba(255,214,107,.5)'); glow.addColorStop(1, 'rgba(255,214,107,0)'); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(crown[0], crown[1], size2 * 2.8, 0, 7); ctx.fill();
      drawCrown(ctx, crown[0], crown[1], size2, turn);
      if (live && !still) frame = requestAnimationFrame(draw);
    };
    if (still) { draw(performance.now()); return () => window.removeEventListener('pointermove', move); }
    const view = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); live = e.isIntersecting; if (live) { before = performance.now(); frame = requestAnimationFrame(draw); } });
    view.observe(canvas.current);
    return () => { live = false; cancelAnimationFrame(frame); view.disconnect(); window.removeEventListener('pointermove', move); };
  }, [size, reigns]);

  const fixing = held?.fixBy ? Date.parse(held.fixBy) - now : 0, best = board?.cheapest[0], over = phase === 'over';
  return (
    <Box ref={stage} position="relative" bg="navy" color="white" overflow="hidden" h={{ lg: `calc(100svh - ${size.top}px)` }} minH={{ lg: '540px' }} pb={{ base: '236px', lg: 0 }}>
      <Box position="absolute" inset="-20%" pointerEvents="none" bg="radial-gradient(36% 46% at 76% 60%, rgba(0,82,255,.6), transparent 70%), radial-gradient(30% 34% at 14% 16%, rgba(0,51,173,.75), transparent 72%)" />
      <Box as="canvas" ref={canvas} position="absolute" inset={0} w="100%" h="100%" pointerEvents="none" aria-hidden="true" data-step={step} />
      <Flex ref={words} position="relative" zIndex={2} direction="column" justify={{ lg: 'center' }} h={{ lg: '100%' }} w={{ lg: '50%' }} px={{ base: 4, md: 14 }} pt={{ base: 6, md: 9, lg: 4 }} pb={{ lg: 4 }}>
        <Heading as="h1" color="white" whiteSpace="nowrap" fontSize={{ base: '11.6vw', lg: 'min(5.7vw, 12vh)' }} lineHeight="1" letterSpacing="-0.05em">Get robbed?<br /><Box as="span" color="sun">Rob it back.</Box></Heading>
        <Text mt={{ base: 3, md: 5, lg: 'min(20px, 2.4vh)' }} maxW="44ch" fontSize={{ base: 'md', md: 'lg', xl: 'xl' }} lineHeight="1.45">Post the cheapest escrow contract and take the crown. If someone finds a hole in it, the crown is theirs.</Text>
        <Text mt={2} fontWeight={600} fontSize={{ base: 'sm', md: 'md' }} color="#FFC2D4">Just for fun. It's Cardano's test network, so there's no real money to win.</Text>

        <Box mt={{ base: 4, md: 8, lg: 'min(32px, 3.6vh)' }} minH={{ base: '108px', md: '130px' }}>
          {!board ? <Text fontWeight={600}>Finding out who has the crown.</Text> : held && !over ? (
            <>
              <Flex align="center" gap={3} minW={0}><Face login={held.login} size={34} /><Text fontWeight={700} fontSize={{ base: 'lg', md: 'xl' }} lineHeight="1.25" noOfLines={held.fixBy ? 2 : 1}>{held.fixBy ? `${held.login} just robbed it. Time left to fix it:` : `${held.login}${held.login === OWNER ? ' (host)' : ''} has survived for`}</Text></Flex>
              <Box role="timer" fontFamily="heading" fontWeight={900} lineHeight="1.05" letterSpacing="-0.04em" fontSize={{ base: '15vw', md: '8xl', lg: 'min(5.9vw, 12vh)' }} ml="-0.06em" color={held.fixBy ? PINK : 'white'} whiteSpace="nowrap"><Digits ms={held.fixBy ? fixing : now - Date.parse(held.since)} /></Box>
              <Text fontSize={{ base: 'sm', md: 'md' }} fontWeight={600}>{held.award ? <>at {ada(held.award)}, {cheaperBy(held.award)} off{board.tries ? `. ${board.tries} ${board.tries === 1 ? 'robbery has' : 'robberies have'} failed` : ''}</> : 'Or it goes to the cheapest contract still standing'}</Text>
            </>
          ) : over && best ? (
            <><Text fontWeight={700} fontSize={{ base: 'lg', md: 'xl' }}>Nobody could rob</Text><Flex align="center" gap={4} mt={2}><Face login={best.login} size={56} /><Text fontFamily="heading" fontWeight={900} color="sun" fontSize={{ base: '3xl', md: '5xl' }} letterSpacing="-0.04em" noOfLines={1}>{best.login}</Text></Flex><Text mt={2} fontWeight={600}>{ada(best.award)}, {cheaperBy(best.award)} off</Text></>
          ) : (
            <><Text fontFamily="heading" fontWeight={900} color="sun" fontSize={{ base: '3xl', md: '5xl' }} lineHeight="1.1" letterSpacing="-0.04em">The crown is free</Text><Text mt={2} fontWeight={600}>Ours costs {ada(ROUND2.today)} a payout. Beat that and it's yours.</Text></>
          )}
        </Box>

        <Flex mt={{ base: 4, md: 7, lg: 'min(28px, 3.2vh)' }} gap={3} flexWrap="wrap">
          {over ? <TakeIt as="a" href="#board">See the results</TakeIt> : held && !held.fixBy ? <TakeIt as="a" href="#rob">Rob it</TakeIt> : <TakeIt as="a" href="#start">{held ? 'Make one cheaper' : 'Take the crown'}</TakeIt>}
          {!over && (phase === 'attack' ? <TakeIt as="a" href={thread} target="_blank" rel="noreferrer" bg="transparent" color="white" border="1px solid" borderColor="whiteAlpha.600" _hover={{ borderColor: 'white' }}>Open the thread</TakeIt>
            : <TakeIt as="a" href={held && !held.fixBy ? '#start' : '#rob'} bg="transparent" color="white" border="1px solid" borderColor="whiteAlpha.600" _hover={{ borderColor: 'white' }}>{held && !held.fixBy ? 'Make one cheaper' : 'How to rob it'}</TakeIt>)}
        </Flex>
      </Flex>
      <Box position="absolute" bottom={0} left={0} right={0} h="56px" bg={`linear-gradient(transparent, ${NAVY})`} pointerEvents="none" opacity={clamp(size.w)} />
    </Box>
  );
};
