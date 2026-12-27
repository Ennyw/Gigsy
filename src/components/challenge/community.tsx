import React from 'react';
import { Box, Button, Flex, Heading, SimpleGrid, Text, type TextProps } from '@chakra-ui/react';
import { Link as To } from 'react-router-dom';
import { Face } from './parts';
import { adaOf, dayOf, type Community } from '../../utils/community';
import { hasEnded, type Kind, type Net } from '../../utils/communityForm';

export const COLOUR: Record<Kind, string> = { 'Break it': 'blush', 'Make it better': 'sky', 'Build it': 'mint', 'Find it': 'sun', Anything: 'white' };

/** Who stands behind a challenge: the person who set it, and nobody else. */
export const YourOwnRisk = (props: TextProps) => (
  <Text fontSize="sm" lineHeight="1.6" maxW="72ch" {...props}>
    Gigsy is an open source project for fun, not a business. Whoever sets a challenge runs it and pays any prize. Gigsy never holds it, checks they'll pay, or takes responsibility for it. You never have to send ADA or share your seed phrase to enter.
  </Text>
);

export const NetTag = ({ net }: { net: Net }) => (
  <Text as="span" bg={net === 'Mainnet' ? 'navy' : 'transparent'} color={net === 'Mainnet' ? 'sun' : 'navy'} border="2px solid" borderColor="navy" borderRadius="full" px={3} py={0.5} fontWeight={600} fontSize="sm" whiteSpace="nowrap">
    {net === 'Mainnet' ? 'Mainnet, real money' : 'Preprod, no real money'}
  </Text>
);

/** The big thing on a card: what there is to win. */
export const upForGrabs = (c: Pick<Community, 'prize' | 'offer' | 'net'>) => (c.prize ? adaOf(c.prize.lovelace) : c.offer || 'Bragging rights');

type Shown = Pick<Community, 'title' | 'by' | 'kind' | 'net' | 'prize' | 'offer' | 'entries' | 'who' | 'status' | 'winner' | 'ends'>;
export const ChallengeCard = ({ c, to }: { c: Shown; to?: string }) => {
  const over = c.status !== 'open' || hasEnded(c.ends);
  return (
    <Flex {...(to ? { as: To, to } : {})} direction="column" h="100%" minH="300px" bg={COLOUR[c.kind]} color="navy" borderRadius="2xl" p={{ base: 6, md: 7 }} position="relative" overflow="hidden"
      transition="transform .35s cubic-bezier(.2,.9,.3,1.3), background .3s" _hover={to ? { transform: 'translateY(-6px) rotate(-.8deg)', textDecoration: 'none' } : undefined}>
      <Flex justify="space-between" gap={3} align="center" mb={5} flexWrap="wrap">
        <Text fontWeight={600}>{c.kind}</Text><NetTag net={c.net} />
      </Flex>
      <Heading as="h3" color="navy" fontSize={{ base: '2xl', md: '3xl' }} lineHeight="1.08" noOfLines={4} sx={{ overflowWrap: 'anywhere' }}>{c.title}</Heading>
      <Box mt="auto" pt={6}>
        {c.winner ? (
          <Flex align="center" gap={3}><Face login={c.winner} size={40} /><Box minW={0}><Text fontWeight={600} noOfLines={1}>♛ {c.winner}</Text><Text fontSize="sm">won it</Text></Box></Flex>
        ) : (
          <>
            <Text fontFamily="heading" fontWeight={900} fontSize={c.prize ? '3xl' : 'lg'} lineHeight="1.15" sx={{ overflowWrap: 'anywhere' }}>{upForGrabs(c)}</Text>
            {(c.prize || c.offer) && <Text fontSize="sm">{c.prize ? (c.status === 'taken' ? 'has been taken' : 'to whoever takes it first') : `promised by ${c.by}`}</Text>}
          </>
        )}
        <Flex mt={4} pt={4} borderTop="2px solid" borderColor="navy" align="center" justify="space-between" gap={3} fontSize="sm">
          <Flex align="center" gap={2} minW={0}><Face login={c.by} size={24} /><Text noOfLines={1} fontWeight={600}>{c.by}</Text></Flex>
          <Text whiteSpace="nowrap">{over ? 'Finished' : c.entries ? `${c.entries} ${c.entries === 1 ? 'entry' : 'entries'}` : 'Be the first'}</Text>
        </Flex>
      </Box>
    </Flex>
  );
};

const Invite = ({ alone }: { alone: boolean }) => (
  <Flex as={To} to="/challenges/new" role="group" direction="column" justify="space-between" gridColumn={alone ? '1 / -1' : undefined} minH={{ base: '280px', md: alone ? '340px' : '300px' }} borderRadius="2xl" border="3px dashed" borderColor="sun" color="white" p={{ base: 6, md: 8 }}
    transition="background .25s, color .25s" _hover={{ bg: 'sun', color: 'navy', textDecoration: 'none' }}>
    <Heading as="h3" color="inherit" fontSize={alone ? { base: '3xl', md: '6xl' } : '3xl'} lineHeight="1.05" maxW="14ch">What would you dare people to do?</Heading>
    <Flex mt={8} align="center" gap={4} flexWrap="wrap">
      <Flex as="span" align="center" h="52px" px={7} borderRadius="full" bg="sun" color="navy" fontWeight={600} _groupHover={{ bg: 'navy', color: 'white' }} transition="inherit">Post a challenge →</Flex>
      {alone && <Text maxW="40ch">Your contract, your puzzle, your idea. Anything on Cardano.</Text>}
    </Flex>
  </Flex>
);

/** The challenges people have set, and a way to set one. */
export const SetByYou = ({ list }: { list: Community[] | null | undefined }) => {
  const open = (list ?? []).filter((c) => c.status === 'open').reverse(), done = (list ?? []).filter((c) => c.status !== 'open').reverse().slice(0, 6), all = [...open, ...done];
  return (
    <Box as="section" id="yours" scrollMarginTop="110px" mt={{ base: 16, md: 28 }}>
      <Flex align="flex-end" justify="space-between" gap={6} flexWrap="wrap" mb={{ base: 6, md: 10 }}>
        <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '7xl' }}>Set by you</Heading>
        {all.length > 0 && <Button as={To} to="/challenges/new" size="lg" bg="sun" color="navy" _hover={{ bg: 'white' }}>Post a challenge</Button>}
      </Flex>
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={{ base: 5, md: 6 }}>
        {all.map((c) => <ChallengeCard key={c.n} c={c} to={`/challenges/${c.n}`} />)}
        <Invite alone={!all.length} />
      </SimpleGrid>
      {list === null && <Text color="white" opacity={0.8} mt={5}>GitHub isn't answering, so challenges people have set can't be shown right now.</Text>}
      <YourOwnRisk color="white" opacity={0.75} mt={8} />
    </Box>
  );
};
