import React, { useEffect, useState } from 'react';
import { Box, Flex, Heading, Link, SimpleGrid, Text } from '@chakra-ui/react';
import { ROUND, ROUND2 } from '../../config/challenge';

const ends = Date.parse(ROUND.ends);
const when = new Date(ends).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
const two = (n: number) => String(n).padStart(2, '0');

/** Milliseconds until the round ends, kept up to date. Never below 0. */
const useLeft = () => {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (now >= ends) return undefined;
    const t = setTimeout(() => setNow(Date.now()), 1000 - (Date.now() % 1000));
    return () => clearTimeout(t);
  }, [now]);
  return Math.max(0, ends - now);
};

const Clock = ({ left }: { left: number }) => {
  const s = Math.floor(left / 1000), parts: [string | number, string][] = [...(s >= 86400 ? [[Math.floor(s / 86400), 'd'] as [number, string]] : []), [two(Math.floor(s / 3600) % 24), 'h'], [two(Math.floor(s / 60) % 60), 'm'], [two(s % 60), 's']];
  return (
    <Flex role="timer" aria-label={`Round ${ROUND.n} ends on ${when}, your time`} title={`${when}, your time`} gap={{ base: 1.5, md: 2.5 }} fontFamily="heading" fontWeight={900} fontSize={{ base: 'md', md: 'xl' }} letterSpacing="-0.03em" whiteSpace="nowrap">
      {parts.map(([n, u]) => <Box as="span" key={u} aria-hidden="true">{String(n).split('').map((c, i) => <Box as="span" key={i} display="inline-block" w="0.86em" textAlign="center">{c}</Box>)}<Box as="span" fontSize="0.7em" ml="1px">{u}</Box></Box>)}
    </Flex>
  );
};

/** The countdown. It stays under the site's header all the way down the page. */
export const RoundBar = () => {
  const left = useLeft(), [top, setTop] = useState(0);
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return undefined;
    const watch = new ResizeObserver(() => setTop(header.getBoundingClientRect().height)); watch.observe(header);
    return () => watch.disconnect();
  }, []);
  return (
    <Flex data-round position="sticky" top={`${top}px`} zIndex={20} bg="sun" color="navy" px={{ base: 4, md: 14 }} minH={{ base: '46px', md: '54px' }} align="center" justify="space-between" gap={{ base: 3, md: 6 }}>
      {left ? <Flex align="center" gap={{ base: 2.5, md: 4 }}><Text fontWeight={700} fontSize={{ base: 'sm', md: 'md' }} whiteSpace="nowrap">Round {ROUND.n} ends in</Text><Clock left={left} /></Flex> : <Text fontWeight={700} fontSize={{ base: 'sm', md: 'md' }}>Round {ROUND.n} is over. {ROUND2.thread ? <Link href="/challenges" color="navy" textDecoration="underline">Round 2 is this way</Link> : `Round ${ROUND.n + 1} is being built.`}</Text>}
      <Text display={{ base: 'none', lg: 'block' }} fontWeight={600} ml="auto">It all goes into a better escrow contract. Then Round {ROUND.n + 1}.</Text>
      <Link href="#next" fontWeight={700} fontSize={{ base: 'sm', md: 'md' }} textDecoration="underline" whiteSpace="nowrap" sx={{ '@media (max-width: 374px)': { display: 'none' } }}>What's next</Link>
    </Flex>
  );
};

/** Why any of this matters, and what comes after. */
export const NextRound = ({ dark }: { dark?: boolean }) => {
  const over = !useLeft();
  const steps = [
    { bg: 'sun', big: `Round ${ROUND.n}`, now: !over, title: 'Break it, and shrink it', body: over ? 'Finished. Thank you to everyone who played.' : `Find the holes, and find the savings. It ends on ${when}, your time.` },
    { bg: 'sky', big: 'The rebuild', now: over, title: 'We build a better one', body: 'The holes people found get closed, and the savings people found help make it cheaper. Everyone whose work is used gets the credit.' },
    { bg: 'blush', big: `Round ${ROUND.n + 1}`, now: false, title: 'You go again', body: 'The new contract gets a new prize to break into and a new record to beat. It will still have room to squeeze.' },
  ];
  return (
    <Box as="section" id="next" scrollMarginTop="190px" mb={{ base: 14, md: 20 }}>
      <Heading as="h2" fontSize={{ base: '3xl', md: '5xl' }} color={dark ? 'white' : undefined} mb={{ base: 5, md: 8 }} maxW="22ch">It all goes into a better escrow</Heading>
      <SimpleGrid as="ol" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={{ base: 4, md: 6 }}>
        {steps.map((s) => (
          <Flex as="li" key={s.big} direction="column" bg={s.bg} color="navy" borderRadius="2xl" p={{ base: 5, md: 7 }} aria-current={s.now ? 'step' : undefined}>
            <Flex align="center" justify="space-between" gap={3} mb={{ base: 3, md: 6 }}><Text fontFamily="heading" fontWeight={900} fontSize={{ base: '2xl', lg: '3xl' }} letterSpacing="-0.04em">{s.big}</Text>{s.now && <Text bg="navy" color="white" borderRadius="full" px={3} py={1} fontSize="sm" fontWeight={700}>Now</Text>}</Flex>
            <Text fontWeight={700} fontSize="lg">{s.title}</Text><Text mt={1} lineHeight="1.5">{s.body}</Text>
          </Flex>
        ))}
      </SimpleGrid>
      <Text mt={5} maxW="75ch" lineHeight="1.55" color={dark ? 'whiteAlpha.900' : 'navy'}><b>Please don't use Round {ROUND.n}'s contract for real.</b> People have found a hole in it, and the cheaper entries have to behave exactly like it, so they have the same one. Closing it is what Round {ROUND.n + 1} is for.</Text>
    </Box>
  );
};
