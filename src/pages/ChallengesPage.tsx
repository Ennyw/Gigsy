import React from 'react';
import { Box, Button, Container, Flex, Heading, SimpleGrid, Skeleton, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { BreakBoard, CheaperBoard } from '../components/challenge/boards';
import { PriceChart, TakeIt } from '../components/challenge/PriceChart';
import { NoRealMoney, Panel, useChallengePage } from '../components/challenge/parts';
import { CHALLENGE, CHEAPER, REPO_URL } from '../config/challenge';
import { useBreaks } from '../utils/challengeBoard';
import { ada, cheaperBy, useCheaper } from '../utils/cheaperBoard';
import { useLockedEscrows } from '../utils/escrowCheck';
import { formatAdaAmount } from '../components/bounty/bountyItem';

const Card = ({ title, body, bg, value, says, ready = true, to, go }: {
  title: string; body: string; bg: string; value: string; says: string; ready?: boolean; to: string; go: string;
}) => (
  <Flex direction="column" align="flex-start" bg={bg} borderRadius="2xl" p={{ base: 6, md: 9 }}>
    <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} color="navy" mb={3}>{title}</Heading>
    <Text fontSize="lg" lineHeight="1.5" mb={7} maxW="42ch">{body}</Text>
    <Skeleton isLoaded={ready} startColor="whiteAlpha.500" endColor="whiteAlpha.800" borderRadius="lg">
      <Text fontFamily="heading" fontWeight={900} fontSize={{ base: '4xl', md: '6xl' }} color="navy" lineHeight="1.05" letterSpacing="-0.03em">{value}</Text>
    </Skeleton>
    <Text mt={1} mb={7} flex="1">{says}</Text>
    <Button as={RouterLink} to={to} size="lg" w={{ base: '100%', md: 'auto' }}>{go}</Button>
  </Flex>
);

const ChallengesPage = () => {
  useChallengePage('Challenges');
  const locked = useLockedEscrows(), breaks = useBreaks(), board = useCheaper();
  const lock = locked?.get(CHALLENGE.lockTx), record = board?.records[board.records.length - 1];
  return (
    <Box pb={24}>
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 14 }}>
        <Heading as="h1" fontSize={{ base: '4xl', md: '7xl' }} mb={4}>Challenges</Heading>
        <Text fontSize={{ base: 'lg', md: 'xl' }} color="muted" maxW="58ch" mb={5}>
          Trades, marketplaces and bounties on Cardano all rely on escrow: a contract that holds the money until everyone's done their part. Help make it safer and cheaper. It's all open source, so any project can use what people find.
        </Text>
        <NoRealMoney mb={{ base: 8, md: 12 }} />
        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }}>
          <Card
            title="Break the escrow" bg="sun" to="/break-our-escrow" go="Take it on"
            body="Get the test ADA out without permission. Every hole found here is one that doesn't have to be found with real money."
            ready={locked !== undefined} value={locked && !lock ? 'Taken' : formatAdaAmount(lock ? Number(lock.lovelace) / 1e6 : 500)} says={locked && !lock ? 'The safe is empty' : 'of test ADA, locked in the contract'}
          />
          <Card
            title="Make it cheaper" bg="sky" to="/make-it-cheaper" go="Take it on"
            body="Rewrite the contract to cost less and stay just as safe. Smaller contracts mean lower fees for whoever uses them."
            value={ada(record?.award ?? CHEAPER.today)} says={record ? `for each payout, ${cheaperBy(record.award)} cheaper than the ${ada(CHEAPER.today)} it started at` : 'for each payout today'}
          />
        </SimpleGrid>

        <Box as="section" id="leaderboard" scrollMarginTop="110px" mt={{ base: 14, md: 20 }}>
          <Heading as="h2" fontSize={{ base: '4xl', md: '6xl' }} mb={6}>Leaderboard</Heading>
          {!!board?.efforts.length && (
            <Box mb={{ base: 5, md: 6 }}><PriceChart efforts={board.efforts} start={<TakeIt as={RouterLink} to="/make-it-cheaper#start">Take the crown</TakeIt>} /></Box>
          )}
          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }} alignItems="stretch">
            <Panel title="Break the escrow"><BreakBoard breaks={breaks} /></Panel>
            <Panel title="Make it cheaper"><CheaperBoard board={board} /></Panel>
          </SimpleGrid>
        </Box>
        <Flex mt={{ base: 5, md: 6 }} bg="mint" borderRadius="2xl" p={{ base: 6, md: 9 }} gap={6} align={{ md: 'center' }} justify="space-between" direction={{ base: 'column', md: 'row' }}>
          <Box>
            <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} color="navy" mb={3}>Post your own challenge</Heading>
            <Text fontSize="lg" lineHeight="1.5" maxW="54ch">We're working on it. You'll be able to set a challenge, lock a reward and let people compete for it. Gigsy is open source, so you can help build it too.</Text>
          </Box>
          <Button as="a" href={`${REPO_URL}/issues/new?template=idea.yml`} target="_blank" rel="noreferrer" size="lg" flex="0 0 auto">Suggest a challenge</Button>
        </Flex>
      </Container>
    </Box>
  );
};

export default ChallengesPage;
