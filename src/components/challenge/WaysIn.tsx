import React from 'react';
import { Box, Button, Flex, Heading, Link, SimpleGrid, Skeleton, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { CHALLENGE, CHEAPER } from '../../config/challenge';
import { useBoard } from '../../utils/challengeBoard';
import { useLockedEscrows } from '../../utils/escrowCheck';
import { formatAdaAmount } from '../bounty/bountyItem';

const WAYS = [
  { title: 'Play', needs: '2 minutes, no account', body: 'Crack five faulty safes in your browser and get a card to show off.', go: 'Crack the safes', to: '#safes', bg: 'mint' },
  { title: 'Get on the board', needs: 'A GitHub account', body: 'Build an attack by picking words, then paste it on GitHub. A bot scores it in about a minute.', go: 'Build an attack', to: '#attack', bg: 'sun' },
  { title: 'Bring your AI', needs: 'Claude Code, Codex or similar', body: 'Copy one prompt. Your agent sets itself up, tries its ideas, and checks with you before it posts.', go: 'Get the prompt', to: '#agent', bg: 'sky' },
];

const Stat = ({ value, label, ready }: { value: string; label: string; ready: boolean }) => (
  <Box>
    <Skeleton isLoaded={ready} startColor="line" endColor="white" borderRadius="lg" display="inline-block" minW="2.5ch">
      <Text fontFamily="heading" fontWeight={900} fontSize={{ base: '3xl', md: '5xl' }} color="navy" lineHeight="1.1" letterSpacing="-0.03em" whiteSpace="nowrap">{value}</Text>
    </Skeleton>
    <Text color="muted">{label}</Text>
  </Box>
);

/** The top of the page: what this is, how it's going, and three ways in. */
const WaysIn = () => {
  const locked = useLockedEscrows();
  const board = useBoard();
  const lock = locked?.get(CHALLENGE.lockTx);
  const leader = board?.players[0];
  return (
    <>
      <Heading as="h1" fontSize={{ base: '4xl', md: '7xl' }} mb={4}>Break our escrow</Heading>
      <Text fontSize={{ base: 'lg', md: 'xl' }} color="muted" maxW="58ch" mb={{ base: 7, md: 9 }}>
        Gigsy's contract is holding real test ADA on Cardano's Preprod testnet. Get it out without the poster's signature and it's yours.
      </Text>
      <Flex gap={{ base: 6, md: 14 }} flexWrap="wrap" mb={{ base: 8, md: 10 }}>
        <Stat ready={locked !== undefined} value={locked === null ? '500 ₳' : lock ? formatAdaAmount(Number(lock.lovelace) / 1e6) : '0 ₳'} label="in the safe" />
        {!!board?.attacks && <Stat ready value={board.attacks.toLocaleString('en-GB')} label={`${board.attacks === 1 ? 'attack' : 'attacks'} by ${board.people} ${board.people === 1 ? 'person' : 'people'}`} />}
        {board && <Stat ready value={String(board.breaks.length)} label={board.breaks.length === 1 ? 'break-in' : 'break-ins'} />}
        {leader && (
          <Box>
            <Flex align="center" gap={3} h={{ base: '40px', md: '53px' }}>
              <Box as="img" src={`https://github.com/${leader.login}.png?size=80`} alt="" w="40px" h="40px" borderRadius="full" bg="line" />
              <Text fontWeight={700} fontSize="xl">♛ {leader.login}</Text>
            </Flex>
            <Text color="muted">leading with {leader.gaps} of 5 gaps</Text>
          </Box>
        )}
      </Flex>
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={{ base: 4, md: 6 }}>
        {WAYS.map((w) => (
          <Flex key={w.to} direction="column" align="flex-start" bg={w.bg} borderRadius="2xl" p={{ base: 5, md: 7 }}>
            <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} color="navy" mb={1}>{w.title}</Heading>
            <Text fontSize="sm" fontWeight={600} mb={3}>{w.needs}</Text>
            <Text lineHeight="1.5" mb={6} flex="1">{w.body}</Text>
            <Button as="a" href={w.to} size="lg" w={{ base: '100%', md: 'auto' }}>{w.go}</Button>
          </Flex>
        ))}
      </SimpleGrid>
      {!!CHEAPER.thread && <Text mt={5} color="muted">Rather build than break? <Link as={RouterLink} to="/make-it-cheaper" fontWeight={600} textDecoration="underline">Make our escrow cheaper</Link>.</Text>}
    </>
  );
};

export default WaysIn;
