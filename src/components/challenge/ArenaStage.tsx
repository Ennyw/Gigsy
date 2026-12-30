import React, { useEffect, useMemo, useRef } from 'react';
import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import { Face, TakeIt } from './parts';
import { OWNER, REPO_URL, ROUND2 } from '../../config/challenge';
import { ada, howLong, type Phase, type Round2Board } from '../../utils/round2Board';

const matches = (q: string) => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches;

/** The race itself, filmed, with one way in. */
export const Stage = ({ title, hot, who, says, over, second, first, to = ['/arena?go', '/arena?connect'] }: { title: string; hot: string; who?: string; says: React.ReactNode; over: boolean; second: string; first?: string; to?: [string, string] }) => {
  const film = useRef<HTMLVideoElement>(null), shape = useMemo(() => (matches('(max-aspect-ratio: 1/1)') ? 'tall' : 'wide'), []), still = useMemo(() => matches('(prefers-reduced-motion: reduce)'), []);
  // Some phones won't play it, to save battery. They keep the picture.
  useEffect(() => { film.current?.play?.()?.catch(() => {}); }, []);
  return (
    <Box position="relative" bg="navy" color="white" overflow="hidden" h={{ base: 'calc(100svh - 150px)', md: 'calc(100svh - 160px)' }} minH={{ base: '520px', md: '560px' }}>
      <Box as="video" ref={film} src={still ? undefined : `/film/${shape}.mp4`} poster={`/film/${shape}.jpg`} muted loop playsInline autoPlay={!still} preload="auto" aria-hidden="true" tabIndex={-1} position="absolute" top={0} left={{ base: 0, md: '22%' }} w="100%" h={{ base: '72%', md: '100%' }} objectFit="cover" objectPosition={{ base: '50% 45%', md: '50% 40%' }} sx={{ '&::-webkit-media-controls-start-playback-button': { display: 'none' } }} />
      <Box position="absolute" inset={0} pointerEvents="none" bg={{ base: 'linear-gradient(transparent 34%, rgba(11,27,77,.8) 56%, #0B1B4D 72%)', md: 'linear-gradient(90deg, #0B1B4D 22%, rgba(11,27,77,.55) 44%, transparent 60%), linear-gradient(transparent 62%, #0B1B4D)' }} />
      <Flex direction="column" justify={{ base: 'flex-end', md: 'center' }} position="relative" h="100%" maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} pb={{ base: 6, md: 10 }}>
        <Heading as="h1" color="white" fontSize={{ base: 'min(11vw, 7.4svh)', md: 'min(6.4vw, 12vh)' }} lineHeight="1" letterSpacing="-0.055em">{title}<Box as="span" display="block" color="sun">{hot}</Box></Heading>
        <Flex align="center" gap={3} mt={{ base: 4, md: 6 }} minH="44px">
          {who && <Face login={who} size={44} />}
          <Text fontSize={{ base: 'md', md: 'xl' }} lineHeight="1.35">{who && <b>{who}{who === OWNER ? ' (host)' : ''} </b>}{says}</Text>
        </Flex>
        <Flex mt={{ base: 5, md: 8 }} gap={3} direction={{ base: 'column', md: 'row' }}>
          <TakeIt as="a" href={to[0]} h={{ base: '62px', md: '72px' }} px={{ md: 12 }} fontSize={{ base: 'xl', md: '2xl' }} fontWeight={700}>{first ?? (over ? 'Watch how it went' : 'Join the race')}</TakeIt>
          {!over && <TakeIt as="a" href={to[1]} h={{ base: '54px', md: '72px' }} px={{ md: 9 }} fontSize={{ base: 'md', md: 'xl' }} bg="blackAlpha.500" color="white" border="1px solid" borderColor="whiteAlpha.700" _hover={{ bg: 'white', color: 'navy' }}>{second}</TakeIt>}
        </Flex>
        <Text mt={4} fontSize="sm" color="whiteAlpha.900">Just for fun. It's Cardano's test network, so there's no real money.</Text>
      </Flex>
    </Box>
  );
};

/** Round 2's. The race has moved on to Challenge 3, so these go to its thread and its results. */
export const ArenaStage = ({ board, phase, now }: { board: Round2Board | null; phase: Phase; now: number }) => {
  const held = board?.crown ?? null, over = phase === 'over', best = board?.cheapest[0], fixing = !!held?.fixBy, who = over ? best?.login : held?.login;
  const line = !board ? 'Finding out who has the crown' : over ? (best ? `won Round 2, at ${ada(best.award)}` : 'Nothing survived Round 2') : !held ? 'The crown is free. Beat our contract and it’s yours'
    : fixing ? `just robbed the crown, and has ${howLong(Math.max(0, Date.parse(held.fixBy!) - now))} to fix it` : `has had the crown for ${howLong(now - Date.parse(held.since))}`;
  return <Stage title="Get robbed?" hot="Rob it back." who={who} over={over} first={over ? 'See the results' : 'Go to the thread'} second="Who’s cheapest" to={[over ? '#board' : `${REPO_URL}/issues/${ROUND2.thread}`, '#board']} says={<>{line}{held && !over && !fixing && held.award ? <>, at <b>{ada(held.award)}</b></> : ''}.</>} />;
};
