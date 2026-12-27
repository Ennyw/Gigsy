import React, { useEffect, useRef } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Box, Button, Code, Flex, Heading, Link, SimpleGrid, Skeleton, Stack, Text, useClipboard } from '@chakra-ui/react';
import { CHALLENGE, REPO_URL } from '../../config/challenge';
import { LEGENDS, type Legend } from '../../config/fame';
import { ESCROW_ADDRESS, explorerTx } from '../../config/network';
import { useBoard } from '../../utils/challengeBoard';
import { useLockedEscrows } from '../../utils/escrowCheck';
import { formatAdaAmount } from '../bounty/bountyItem';

const Detail = ({ label, value }: { label: string; value: string }) => {
  const { onCopy, hasCopied } = useClipboard(value);
  return (
    <Flex align="center" gap={3} py={3} borderTop="1px solid" borderColor="line">
      <Box flex="1" minW={0}>
        <Text fontSize="sm" color="muted">{label}</Text>
        <Code bg="transparent" p={0} fontSize="13px" sx={{ overflowWrap: 'anywhere' }}>{value}</Code>
      </Box>
      <Button size="sm" variant="outline" flex="0 0 auto" onClick={onCopy} aria-label={`Copy ${label.toLowerCase()}`}>{hasCopied ? 'Copied' : 'Copy'}</Button>
    </Flex>
  );
};

const List = ({ title, bg, items }: { title: string; bg: string; items: React.ReactNode[] }) => (
  <Box bg={bg} borderRadius="2xl" p={{ base: 5, md: 6 }}>
    <Text fontFamily="heading" fontWeight={700} fontSize="xl" letterSpacing="-0.02em" mb={3}>{title}</Text>
    <Stack as="ul" pl={5} spacing={2} lineHeight="1.5">{items.map((x, i) => <li key={i}>{x}</li>)}</Stack>
  </Box>
);

/** The part that isn't a simulation: test ADA on Preprod, open to anyone's own transactions. */
const RealChallenge = () => {
  const locked = useLockedEscrows();
  const board = useBoard();
  const thread = `${REPO_URL}/issues/${CHALLENGE.thread}`;
  const legends: Legend[] = [
    ...LEGENDS,
    ...(board?.breaks ?? []).map((b) => ({
      name: b.by ?? 'Someone who has not said who they are', url: b.by ? `https://github.com/${b.by}` : undefined, proof: b.proof,
      how: b.kind === 'chain' ? 'Took the real test ADA.' : 'Broke the real contract on the practice chain.',
    })),
  ];
  const section = useRef<HTMLDivElement>(null);
  const { hash } = useLocation();
  useEffect(() => { if (hash === '#challenge') section.current?.scrollIntoView(); }, [hash]);
  const open = !!CHALLENGE.lockTx;
  const lock = locked?.get(CHALLENGE.lockTx);
  // The chain decides what this says, not us.
  const status = !open ? 'Opening soon'
    : locked === null ? 'Could not reach the chain just now'
    : lock ? `${formatAdaAmount(Number(lock.lovelace) / 1e6)} still in there`
    : 'The safe is empty';

  return (
    <Box as="section" ref={section} id="challenge" scrollMarginTop="110px" mt={{ base: 14, md: 20 }}>
      <Heading as="h2" fontSize={{ base: '4xl', md: '6xl' }} mb={4}>Now break the real one</Heading>
      <Text fontSize="lg" color="muted" maxW="60ch" mb={8}>
        Everything above is practice, and a good warm-up. This is the same contract on Cardano's Preprod testnet with real test ADA inside. Write your own
        transaction, take the ADA, and it's yours. If you find a hole, you've helped us fix it before anyone trusts it with real money.
      </Text>

      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }} mb={{ base: 5, md: 6 }}>
        <Flex direction="column" justify="space-between" gap={8} bg="navy" color="white" borderRadius="2xl" p={{ base: 6, md: 8 }}>
          <Box role="status">
            <Text opacity={0.8} mb={1}>{open ? 'In the safe right now' : 'The challenge'}</Text>
            <Skeleton isLoaded={!open || locked !== undefined} startColor="whiteAlpha.200" endColor="whiteAlpha.400" borderRadius="lg">
              <Text fontFamily="heading" fontWeight={900} fontSize={{ base: '3xl', md: '5xl' }} lineHeight="1.05" letterSpacing="-0.03em">{status}</Text>
            </Skeleton>
            {lock?.deadline && <Text opacity={0.8} mt={3}>Open until {new Date(lock.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}, when the poster can take it back.</Text>}
          </Box>
          <Flex gap={3} flexWrap="wrap">
            <Button as={RouterLink} to={CHALLENGE.bounty} size="lg" bg="sun" color="navy" _hover={{ bg: 'white' }}>I found a way in</Button>
            {open && <Button as="a" href={explorerTx(CHALLENGE.lockTx)} target="_blank" rel="noreferrer" size="lg" variant="outline" bg="transparent" color="white" borderColor="whiteAlpha.500" _hover={{ borderColor: 'white' }}>See it on-chain</Button>}
          </Flex>
        </Flex>

        <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }}>
          <Text fontFamily="heading" fontWeight={700} fontSize="xl" letterSpacing="-0.02em" mb={2}>What you need</Text>
          <Text color="muted" mb={4}>
            <Link href={`${REPO_URL}/blob/main/bounty/bounty/validators/escrow.ak`} isExternal textDecoration="underline">Read the contract</Link>: it's one short file.
            To try ideas offline first, clone <Link href={REPO_URL} isExternal textDecoration="underline">the repo</Link> and add yours to <Code>scripts/test-escrow.mjs</Code>.
          </Text>
          <Detail label="Contract address (Preprod)" value={ESCROW_ADDRESS} />
          {open && <Detail label="Transaction that locked the ADA" value={CHALLENGE.lockTx} />}
          {lock?.creator && <Detail label="Poster's key hash" value={lock.creator} />}
        </Box>
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={{ base: 5, md: 6 }}>
        <List title="What counts" bg="mint" items={[
          'Taking the ADA without the poster signing.',
          'Making the ADA impossible to award or refund.',
          'Getting a payout past the rules, such as paying the winner less than the full reward.',
          'A flaw you can explain, even if you never moved the ADA.',
        ]} />
        <List title="What doesn't" bg="blush" items={[
          "Attacking the website, database or anyone's account. Please leave those alone.",
          "Going after the poster's wallet or keys, or tricking people.",
          "Taking ADA from anyone else's bounty. Only the transaction above is fair game.",
          'A poster awarding a second wallet of their own. We know about that one.',
        ]} />
        <List title="What happens next" bg="sky" items={[
          "Apply to the challenge bounty with the button above and say how you did it. Only we can read it, so please don't post it publicly until it's fixed.",
          'We fix the contract and add your attack to its tests.',
          'Your name goes on the wall of fame below, if you want it, and you keep the test ADA.',
          "Test ADA has no cash value, so there's no money prize.",
        ]} />
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }} mt={{ base: 5, md: 6 }}>
        <Flex direction="column" align="flex-start" justify="space-between" gap={6} bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }}>
          <Box>
            <Heading as="h3" fontSize={{ base: '2xl', md: '4xl' }} mb={3}>Or attack it from GitHub</Heading>
            <Text color="muted">
              Comment your attack on the challenge thread. A bot runs it against the real contract on a practice chain, tells you what
              stopped it, and keeps the scores. You can write your own CBOR there too.
            </Text>
          </Box>
          <Button as="a" href={thread} target="_blank" rel="noreferrer" size="lg">Attack from GitHub</Button>
        </Flex>
        <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }}>
          <Text fontFamily="heading" fontWeight={700} fontSize="xl" letterSpacing="-0.02em" mb={3}>GitHub leaderboard</Text>
          {board?.players.length ? (
            <Stack as="ol" listStyleType="none" spacing={0}>
              {board.players.slice(0, 5).map((p, i) => (
                <Flex as="li" key={p.login} align="center" gap={4} py={2.5} borderTop={i ? '1px solid' : undefined} borderColor="line">
                  <Text fontFamily="heading" fontWeight={900} w="1.6em">{i + 1}</Text>
                  <Link href={`https://github.com/${p.login}`} isExternal flex="1" minW={0} noOfLines={1}>{p.login}</Link>
                  <Text color="muted" fontSize="sm">{p.gaps} of 5 gaps, {p.attacks} {p.attacks === 1 ? 'attack' : 'attacks'}</Text>
                </Flex>
              ))}
            </Stack>
          ) : (
            <Text color="muted">{board ? 'Nobody has scored yet, so first place is free.' : <>The scores are on <Link href={thread} isExternal textDecoration="underline">the challenge thread</Link>.</>}</Text>
          )}
        </Box>
      </SimpleGrid>

      <Box id="fame" mt={{ base: 5, md: 6 }} bg="sun" borderRadius="2xl" p={{ base: 6, md: 8 }} scrollMarginTop="110px">
        <Heading as="h3" fontSize={{ base: '2xl', md: '4xl' }} mb={legends.length ? 5 : 2}>Wall of fame</Heading>
        {legends.length ? (
          <Stack as="ol" listStyleType="none" spacing={4}>
            {legends.map((l, i) => (
              <Flex as="li" key={l.proof} gap={4} align="baseline">
                <Text fontFamily="heading" fontWeight={900} fontSize="2xl">{i + 1}</Text>
                <Box>
                  <Text fontWeight={700} fontSize="lg">{l.url ? <Link href={l.url} isExternal>{l.name}</Link> : l.name}</Text>
                  <Text>{l.how} <Link href={l.proof} isExternal textDecoration="underline">See the proof</Link></Text>
                </Box>
              </Flex>
            ))}
          </Stack>
        ) : (
          <Text fontSize="lg" maxW="60ch">Nobody has broken the real one yet. The first person to do it goes at the top, and stays there.</Text>
        )}
      </Box>
    </Box>
  );
};

export default RealChallenge;
