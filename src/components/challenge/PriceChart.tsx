import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, Flex, Link, Text } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { Face } from './parts';
import { CHEAPER, OWNER } from '../../config/challenge';
import { ada, cheaperBy, type Effort } from '../../utils/cheaperBoard';

const SUN = '#FFD66B', LINE = 1600; // ms for the line to draw itself
const draw = keyframes`from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; }`;
const pop = keyframes`0% { opacity: 0; scale: 0; } 70% { opacity: 1; scale: 1.15; } 100% { opacity: 1; scale: 1; }`;
const fade = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const pulse = keyframes`0% { box-shadow: 0 0 0 0 rgba(255,214,107,.55); } 100% { box-shadow: 0 0 0 20px rgba(255,214,107,0); }`;
const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none' } };
const when = (at: string) => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Counts down from one price to another while the line draws. */
const useCountdown = (from: number, to: number, go: boolean) => {
  const [v, setV] = useState(to);
  useEffect(() => {
    if (!go || still()) { setV(to); return undefined; }
    let frame = 0; const began = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - began) / LINE);
      setV(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to, go]);
  return v;
};

/** The race so far: the price of an award falling with each record, and everyone's go at it. */
export const PriceChart = ({ efforts: all, start: startHref }: { efforts: Effort[]; start: React.ReactNode }) => {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [seen, setSeen] = useState(false);
  const [on, setOn] = useState<number | null>(null);
  const records = all.filter((e) => e.record), leader = records[records.length - 1];
  const price = useCountdown(CHEAPER.today, leader?.award ?? CHEAPER.today, seen);
  useEffect(() => {
    if (!box.current) return undefined;
    const size = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    const view = new IntersectionObserver(([e]) => { if (e.isIntersecting) setSeen(true); }, { threshold: 0.25 });
    size.observe(box.current); view.observe(box.current);
    return () => { size.disconnect(); view.disconnect(); };
  }, []);
  if (!leader) return null;

  const target = Math.floor(leader.award * 0.99); // the same rule as the bot: a record has to be beaten by 1%
  const small = width < 560, height = small ? 330 : 400, face = small ? 36 : 50, EDGE = face / 2 + 6;
  // As many as fit, newest last, but never without the leader.
  const room = Math.max(2, Math.floor((width - 2 * EDGE) / (face * 0.8)) - 1);
  let efforts = all.slice(-room);
  if (!efforts.includes(leader)) efforts = [leader, ...efforts.slice(1)];
  const before = records.filter((r) => all.indexOf(r) < all.indexOf(efforts[0]));
  const first = before.length ? before[before.length - 1].award : CHEAPER.today;

  const high = Math.max(first, ...efforts.map((e) => e.award)), low = target - Math.max(high - target, 2000) * 0.42;
  const top = 44, floor = height - 8;
  const y = (v: number) => top + ((high - v) / (high - low)) * (floor - top);
  const step = (width - 2 * EDGE) / (efforts.length + 1), x = (i: number) => EDGE + step * (i + 1);
  const you = { x: width - EDGE, y: y(target) };

  // A stepped line with rounded corners, ending at the newest entry
  let line = `M0,${y(first)}`, at = y(first);
  efforts.forEach((e, i) => {
    if (!e.record) return;
    const down = y(e.award), r = Math.min(16, step / 2, Math.abs(down - at) / 2);
    line += `H${x(i) - r}Q${x(i)},${at} ${x(i)},${at + r}V${down}`; at = down;
  });
  const end = x(efforts.length - 1);
  if (!efforts[efforts.length - 1].record) line += `H${end}`;
  const ticks = [0.01, 0.02, 0.03, 0.04, 0.05, 0.06].filter((v) => v * 1e6 < high && y(v * 1e6) < floor - 20 && Math.abs(y(v * 1e6) - y(first)) > 20);
  const picked = on === null ? null : efforts[on];
  const delay = (i: number) => `${(LINE * (i + 1)) / (efforts.length + 1)}ms`;

  return (
    <Box bg="navy" color="white" borderRadius="2xl" p={{ base: 5, md: 9 }} overflow="hidden" position="relative">
      <Box position="absolute" inset={0} pointerEvents="none" bg="radial-gradient(60% 80% at 85% 90%, rgba(0,82,255,.45), transparent 70%)" />
      <Flex position="relative" justify="space-between" align={{ md: 'flex-end' }} gap={5} direction={{ base: 'column', md: 'row' }} mb={{ base: 6, md: 4 }}>
        <Box>
          <Text opacity={0.8} mb={1}>The price to beat</Text>
          <Text fontFamily="heading" fontWeight={900} fontSize={{ base: '4xl', md: '7xl' }} lineHeight="1" letterSpacing="-0.03em" color="sun" aria-label={ada(leader.award)} sx={{ fontVariantNumeric: 'tabular-nums' }}>{ada(price)}</Text>
          <Flex align="center" gap={2} mt={3} flexWrap="wrap">
            <Face login={leader.login} size={26} />
            <Text><Link href={leader.url} isExternal color="white" fontWeight={700}>{leader.login}</Link>{leader.login === OWNER && ' (us)'} holds the record, {cheaperBy(leader.award)} off</Text>
          </Flex>
          <Text mt={1} opacity={0.8}>Get to {ada(target)} or less to take it</Text>
        </Box>
        <Box>{startHref}</Box>
      </Flex>

      <Box ref={box} position="relative" h={`${height}px`} role="group" aria-label="The price of an award after each entry, oldest first" onMouseLeave={() => setOn(null)}>
        {width > 0 && seen && (
          <>
            <Box as="svg" width={width} height={height} aria-hidden="true" position="absolute" inset={0} overflow="visible">
              <defs>
                <linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SUN} stopOpacity={0.32} /><stop offset="1" stopColor={SUN} stopOpacity={0} /></linearGradient>
              </defs>
              {ticks.map((v) => <line key={v} x1={0} x2={width} y1={y(v * 1e6)} y2={y(v * 1e6)} stroke="#fff" strokeOpacity={0.1} />)}
              <Box as="path" d={`${line}V${floor}H0Z`} fill="url(#under)" animation={`${fade} 900ms ${LINE * 0.6}ms both`} sx={calm} />
              <Box as="path" d={`M${end},${at}L${you.x},${you.y}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={2} strokeDasharray="3 8" strokeLinecap="round" animation={`${fade} 500ms ${LINE}ms both`} sx={calm} />
              <Box
                as="path" d={line} fill="none" stroke={SUN} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" {...{ pathLength: 1 }} strokeDasharray="1 1"
                animation={`${draw} ${LINE}ms cubic-bezier(.6,.1,.3,1) both`} sx={{ filter: 'drop-shadow(0 0 10px rgba(255,214,107,.55))', ...calm }}
              />
            </Box>
            {ticks.map((v) => <Text key={v} position="absolute" left={0} top={`${y(v * 1e6) + 2}px`} fontSize="xs" opacity={0.65}>{v.toFixed(2)}</Text>)}
            <Text position="absolute" left={0} top={`${y(first) - 34}px`} fontSize="sm" fontWeight={600}>{before.length ? 'Earlier record' : 'We started at'} {ada(first)}</Text>

            {efforts.map((e, i) => {
              const size = e.record ? face : face * 0.72, top1 = e === leader, wide = step > 92;
              return (
                <React.Fragment key={e.url}>
                  <Box
                    as="a" href={e.url} target="_blank" rel="noreferrer" position="absolute" w={`${size}px`} h={`${size}px`}
                    left={`${x(i) - size / 2}px`} top={`${y(e.award) - size / 2}px`} borderRadius="full" bg="navy" border="3px solid" borderColor={e.record ? 'sun' : '#8E9AC4'}
                    zIndex={on === i ? 5 : top1 ? 4 : e.record ? 3 : 2} animation={`${pop} 420ms ${delay(i)} both`} sx={calm}
                    aria-label={`${e.login}, ${ada(e.award)}, ${cheaperBy(e.award)} off${e.record ? ', a record' : ''}`}
                    onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} _hover={{ filter: 'brightness(1.12)' }}
                  >
                    {top1 && <Box position="absolute" inset="-3px" borderRadius="full" animation={`${pulse} 1.8s ${LINE}ms infinite`} sx={calm} />}
                    {top1 && <Text as="span" aria-hidden="true" position="absolute" left="50%" top={small ? '-27px' : '-36px'} transform="translateX(-50%)" fontSize={small ? '22px' : '30px'} lineHeight="1" color="sun">♛</Text>}
                    <Face login={e.login} size={size - 6} />
                  </Box>
                  {e.record && (top1 || wide) && on === null && (
                    <Box position="absolute" zIndex={2} w="140px" left={`${x(i) - 70}px`} top={`${y(e.award) + size / 2 + 7}px`} textAlign="center" pointerEvents="none" lineHeight="1.3" animation={`${fade} 400ms ${delay(i)} both`} sx={calm}>
                      <Text fontWeight={700} fontSize="sm">{ada(e.award)}</Text>
                      {!small && <Text fontSize="xs" opacity={0.75} noOfLines={1}>{e.login}</Text>}
                    </Box>
                  )}
                </React.Fragment>
              );
            })}

            <Flex
              as="a" href="/make-it-cheaper#start" position="absolute" align="center" justify="center" w={`${face}px`} h={`${face}px`} left={`${you.x - face / 2}px`} top={`${you.y - face / 2}px`}
              borderRadius="full" border="3px dashed" borderColor="white" bg="navy" fontFamily="heading" fontWeight={900} fontSize={small ? 'lg' : '2xl'} zIndex={3}
              animation={`${pop} 420ms ${LINE + 150}ms both`} sx={calm} _hover={{ bg: 'sun', color: 'navy', borderColor: 'sun' }} aria-label={`You? Get to ${ada(target)} or less to take the record`}
            >?</Flex>
            {on === null && (
              <Box position="absolute" right={0} top={`${you.y + face / 2 + 7}px`} textAlign="right" pointerEvents="none" lineHeight="1.3" animation={`${fade} 400ms ${LINE + 250}ms both`} sx={calm}>
                <Text fontWeight={700} fontSize="sm">You?</Text>
                {!small && <Text fontSize="xs" opacity={0.75}>{ada(target)}</Text>}
              </Box>
            )}

            {picked && on !== null && (
              <Box
                position="absolute" zIndex={6} pointerEvents="none" bg="white" color="navy" borderRadius="xl" px={4} py={3} fontSize="sm" whiteSpace="nowrap"
                {...(y(picked.award) > height / 2 ? { bottom: `${height - y(picked.award) + face / 2 + 10}px` } : { top: `${y(picked.award) + face / 2 + 10}px` })}
                {...(x(on) > width / 2 ? { right: `${Math.max(0, width - x(on) - face)}px` } : { left: `${Math.max(0, x(on) - face)}px` })}
              >
                <Text fontWeight={700}>{ada(picked.award)}, {cheaperBy(picked.award)} off</Text>
                <Text>{picked.login}{picked.record && ' set a record'}</Text>
                <Text color="muted">{when(picked.at)}</Text>
              </Box>
            )}
          </>
        )}
      </Box>
      <Flex position="relative" gap={5} mt={4} fontSize="sm" opacity={0.85} flexWrap="wrap">
        <Flex align="center" gap={2}><Box w="14px" h="14px" borderRadius="full" border="3px solid" borderColor="sun" />Set a record</Flex>
        {all.some((e) => !e.record) && <Flex align="center" gap={2}><Box w="14px" h="14px" borderRadius="full" border="3px solid" borderColor="#8E9AC4" />Gave it a go</Flex>}
      </Flex>
    </Box>
  );
};

/** The button beside the price. */
export const TakeIt = (props: React.ComponentProps<typeof Button>) => <Button size="lg" bg="sun" color="navy" _hover={{ bg: 'white' }} {...props} />;
