import React, { useEffect, useRef, useState } from 'react';
import { Box, Flex, Text } from '@chakra-ui/react';
import { Face } from './parts';
import { CHEAPER } from '../../config/challenge';
import { ada, cheaperBy, type Effort } from '../../utils/cheaperBoard';

const TOP = 48, BOTTOM = 26, LEFT = 6;
const when = (at: string) => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** The price of an award falling with each record, and everyone's go at it along the way. */
export const PriceChart = ({ efforts: all, height = 300 }: { efforts: Effort[]; height?: number }) => {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [on, setOn] = useState<number | null>(null);
  useEffect(() => {
    if (!box.current) return undefined;
    const watch = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  // The line starts from the contract we have today, or from the record before the ones shown.
  const most = width < 500 ? 12 : 28; // as many faces as fit
  const efforts = all.slice(-most), earlier = all.slice(0, -most).filter((e) => e.record);
  const start = earlier.length ? earlier[earlier.length - 1].award : CHEAPER.today;
  const size = efforts.length > 14 || width < 420 ? 28 : 38, right = size / 2 + 4;
  const step = (width - LEFT - right) / Math.max(efforts.length, 1);
  const x = (i: number) => LEFT + step * (i + 1), y = (v: number) => TOP + (1 - v / CHEAPER.today) * (height - TOP - BOTTOM), floor = height - BOTTOM;

  let line = `M${LEFT},${y(start)}`;
  efforts.forEach((e, i) => { if (e.record) line += `H${x(i)}V${y(e.award)}`; });
  line += `H${width - 2}`;
  const picked = on === null ? null : efforts[on];

  return (
    <Box>
      <Box ref={box} position="relative" h={`${height}px`} role="group" aria-label="The price of an award after each entry" onMouseLeave={() => setOn(null)}>
        {width > 0 && (
          <>
            <svg width={width} height={height} aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
              {[0.02, 0.04, 0.06].map((v) => <line key={v} x1={0} x2={width} y1={y(v * 1e6)} y2={y(v * 1e6)} stroke="#DDE3F5" strokeWidth={1} />)}
              <line x1={0} x2={width} y1={floor} y2={floor} stroke="#B9C2DF" strokeWidth={1} />
              <path d={`${line}V${floor}H${LEFT}Z`} fill="#B9E4FF" opacity={0.45} />
              <path d={line} fill="none" stroke="#0033AD" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            {[0.02, 0.04, 0.06].map((v) => <Text key={v} position="absolute" left="12px" top={`${y(v * 1e6) + 1}px`} fontSize="xs" color="muted">{v.toFixed(2)}</Text>)}
            <Text position="absolute" left={0} top={0} fontSize="sm" fontWeight={600} color="navy">{earlier.length ? 'Earlier record' : 'Started at'} {ada(start)}</Text>
            <Text position="absolute" left={0} top={`${floor + 5}px`} fontSize="xs" color="muted">0 ₳</Text>
            <Text position="absolute" right={0} top={`${floor + 5}px`} fontSize="xs" color="muted">Every entry, in order</Text>
            {efforts.map((e, i) => (
              <Box
                key={e.url} as="a" href={e.url} target="_blank" rel="noreferrer" position="absolute"
                left={`${x(i) - size / 2}px`} top={`${y(e.award) - size / 2}px`} w={`${size}px`} h={`${size}px`} borderRadius="full" bg="white"
                border="3px solid" borderColor={e.record ? 'cardano' : '#B9C2DF'} zIndex={on === i ? 3 : e.record ? 2 : 1}
                transform={on === i ? 'scale(1.18)' : undefined} transition="transform .12s"
                aria-label={`${e.login}, ${ada(e.award)}, ${cheaperBy(e.award)} cheaper than our contract${e.record ? ', a record' : ''}`}
                onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)}
              >
                <Face login={e.login} size={size - 6} />
              </Box>
            ))}
            {picked && on !== null && (
              <Box
                position="absolute" zIndex={4} pointerEvents="none" bg="navy" color="white" borderRadius="xl" px={4} py={3} fontSize="sm" whiteSpace="nowrap"
                top={y(picked.award) > height / 2 ? `${y(picked.award) - size / 2 - 96}px` : `${y(picked.award) + size / 2 + 10}px`}
                {...(x(on) > width / 2 ? { right: `${Math.max(0, width - x(on) - size)}px` } : { left: `${Math.max(0, x(on) - size)}px` })}
              >
                <Text fontWeight={700}>{ada(picked.award)}</Text>
                <Text>{picked.login}{picked.record ? ' set a record' : ''}, {cheaperBy(picked.award)} off</Text>
                <Text opacity={0.75}>{when(picked.at)}</Text>
              </Box>
            )}
          </>
        )}
      </Box>
      {efforts.some((e) => !e.record) && (
        <Flex gap={5} mt={3} fontSize="sm" color="muted" flexWrap="wrap">
          <Flex align="center" gap={2}><Box w="14px" h="14px" borderRadius="full" border="3px solid" borderColor="cardano" />A record</Flex>
          <Flex align="center" gap={2}><Box w="14px" h="14px" borderRadius="full" border="3px solid" borderColor="#B9C2DF" />Another good try</Flex>
        </Flex>
      )}
    </Box>
  );
};
