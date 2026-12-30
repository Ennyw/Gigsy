import React from 'react';
import { Box, Container, Flex, Heading, Link, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { PriceChart } from '../components/challenge/PriceChart';
import { Face, TakeIt, useChallengePage } from '../components/challenge/parts';
import { OWNER, REPO_URL, ROUND2 } from '../config/challenge';
import { BEFORE, BREAKS, BREAK_THREAD, CHEAPER_THREAD, CLOSE, EFFORTS, PLACES, WINNER, ada, off } from '../config/round1';

const Name = ({ login, to }: { login: string; to?: string }) => <Link href={to ?? `https://github.com/${login}`} isExternal color="inherit" fontWeight={600} minW={0} noOfLines={1}>{login}{login === OWNER && <Text as="span" fontWeight={400} opacity={0.75}> (host)</Text>}</Link>;
const FIXES: [string, string][] = [
  ['You could "pay" a script instead of a person', 'The winner has to be an ordinary wallet'],
  ['You could pay the contract itself, and skip the deadline', 'Same fix'],
  ['One payment could count for two contracts', 'Nothing else can run at the same time'],
  ['Tokens locked with the ADA could be kept back', 'The winner gets everything that was locked'],
];

const Round1Page = () => {
  useChallengePage('How Round 1 went');
  const best = PLACES[0];
  return (
    <Box pb={{ base: 14, md: 24 }}>
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 14 }}>
        <Heading as="h1" fontSize={{ base: '4xl', md: '7xl' }} mb={4}>How Round 1 went</Heading>
        <Text fontSize={{ base: 'lg', md: 'xl' }} maxW="60ch" mb={{ base: 6, md: 9 }}>People had about 30 hours to break Gigsy's escrow contract, or make it cheaper to use. They did both. All of it went into a better contract for Round 2.</Text>
        <PriceChart efforts={EFFORTS.filter((e) => e.record)} />

        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }} mt={{ base: 5, md: 6 }} alignItems="start">
          <Box bg="sun" color="navy" borderRadius="2xl" p={{ base: 6, md: 8 }}>
            <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} color="navy">Made it cheaper</Heading>
            <Flex align="center" gap={{ base: 4, md: 5 }} mt={{ base: 5, md: 7 }}>
              <Face login={WINNER} size={76} />
              <Box minW={0}><Text fontFamily="heading" fontWeight={900} fontSize={{ base: '3xl', md: '5xl' }} lineHeight="1.05" letterSpacing="-0.045em" whiteSpace="nowrap">{ada(best.award)}</Text><Flex gap={2} align="baseline" flexWrap="wrap"><Name login={WINNER} to={best.url} /><Text fontSize="sm">won it, {off(best.award)} off</Text></Flex></Box>
            </Flex>
            <Stack as="ol" listStyleType="none" spacing={0} mt={{ base: 5, md: 7 }}>
              {PLACES.slice(1).map((e, i) => (
                <Flex as="li" key={e.login} align="center" gap={3} py={2.5} borderTop="1px solid" borderColor="blackAlpha.200"><Text fontFamily="heading" fontWeight={900} w="1.4em">{i + 2}</Text><Face login={e.login} /><Box flex="1" minW={0}><Name login={e.login} to={e.url} /></Box><Text fontWeight={600} whiteSpace="nowrap">{ada(e.award)}</Text></Flex>
              ))}
            </Stack>
            <Text mt={5} fontSize="sm" lineHeight="1.55">
              {CLOSE.map((e, i) => <React.Fragment key={e.login}>{i > 0 && (i === CLOSE.length - 1 ? ' and ' : ', ')}<Link href={e.url} isExternal color="inherit" textDecoration="underline">{e.login} ({ada(e.award)})</Link></React.Fragment>)} also had entries that were a touch stricter than the real contract in one rare case. They're safe, but the rule was the same answer every time.
            </Text>
          </Box>

          <Stack spacing={{ base: 5, md: 6 }}>
            <Box bg="blush" color="navy" borderRadius="2xl" p={{ base: 6, md: 8 }}>
              <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} color="navy">Broke it</Heading>
              <Stack as="ol" listStyleType="none" spacing={4} mt={{ base: 5, md: 6 }}>
                {BREAKS.map((b, i) => <Flex as="li" key={b.proof} align="center" gap={3}><Face login={b.by} size={52} /><Box minW={0}><Name login={b.by} /><Text fontSize="sm">{i ? 'Got in second' : 'Got in first'}. <Link href={b.proof} isExternal color="inherit" textDecoration="underline">See the transaction</Link></Text></Box></Flex>)}
              </Stack>
              <Text mt={5} lineHeight="1.55">Both used a lock of their own, and took their own ADA back early. Nobody took anybody else's.</Text>
            </Box>
            <Box bg="mint" color="navy" borderRadius="2xl" p={{ base: 6, md: 8 }}>
              <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} color="navy">Tested the tests</Heading>
              <Flex align="center" gap={3} mt={{ base: 5, md: 6 }}><Face login="Ryun1" size={52} /><Box><Name login="Ryun1" /><Text fontSize="sm">Found four gaps in the judge and another hole in the contract</Text></Box></Flex>
              <Text mt={5} lineHeight="1.55">One of the gaps cost Ryun1 the win, and Ryun1 is the one who reported it. That's how to play. <Link href="https://github.com/odinfree" isExternal color="inherit" textDecoration="underline">odinfree</Link> spotted one too, in their own entry.</Text>
            </Box>
          </Stack>
        </SimpleGrid>

        <Box as="section" mt={{ base: 14, md: 24 }}>
          <Heading as="h2" fontSize={{ base: '3xl', md: '6xl' }} mb={{ base: 5, md: 8 }}>What changed because of it</Heading>
          <Box bg="white" borderRadius="2xl" px={{ base: 6, md: 8 }} py={2}>
            {FIXES.map(([was, now], i) => <SimpleGrid key={was} columns={{ base: 1, md: 2 }} spacingX={10} spacingY={1} py={5} borderTop={i ? '1px solid' : undefined} borderColor="line" lineHeight="1.5"><Text>{was}</Text><Text fontWeight={700}>{now}</Text></SimpleGrid>)}
            <SimpleGrid columns={{ base: 1, md: 2 }} spacingX={10} spacingY={1} py={5} borderTop="1px solid" borderColor="line" lineHeight="1.5"><Text>A payout added {ada(BEFORE)} to the fee</Text><Text fontWeight={700}>Now it adds {ada(ROUND2.today)}, with room to squeeze</Text></SimpleGrid>
          </Box>
          <Text mt={5} maxW="72ch" lineHeight="1.55"><b>Please don't use any Round 1 contract for real.</b> The entries had to behave just like the old one, so they have the same holes.</Text>
          <Flex gap={3} mt={{ base: 6, md: 8 }} flexWrap="wrap" align="center">
            {!!ROUND2.thread && <TakeIt as={RouterLink} to="/challenges" _hover={{ bg: 'navy', color: 'white' }}>Play the latest one</TakeIt>}
            <Text>Read it all: <Link href={CHEAPER_THREAD} isExternal textDecoration="underline">making it cheaper</Link>, <Link href={BREAK_THREAD} isExternal textDecoration="underline">breaking it</Link>, and <Link href={`${REPO_URL}/blob/main/bounty/round-2/validators/escrow.ak`} isExternal textDecoration="underline">the new contract</Link>.</Text>
          </Flex>
        </Box>
      </Container>
    </Box>
  );
};

export default Round1Page;
