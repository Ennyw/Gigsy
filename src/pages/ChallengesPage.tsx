import React from 'react';
import { Box, Button, Container, Flex, Heading, SimpleGrid, Text } from '@chakra-ui/react';
import { BreakBoard, CheaperBoard } from '../components/challenge/boards';
import { SplitStage } from '../components/challenge/SplitStage';
import { Panel, useChallengePage } from '../components/challenge/parts';
import { CHALLENGE, REPO_URL } from '../config/challenge';
import { useBreaks, type Break } from '../utils/challengeBoard';
import { useCheaper } from '../utils/cheaperBoard';
import { useLockedEscrows } from '../utils/escrowCheck';

const NONE: Break[] = [];

const ChallengesPage = () => {
  useChallengePage('Challenges');
  const locked = useLockedEscrows(), breaks = useBreaks(), board = useCheaper(), lock = locked?.get(CHALLENGE.lockTx);
  return (
    <Box bg="navy" mb="-1px">
      <SplitStage breaks={breaks ?? NONE} board={board} amount={locked && !lock ? 0 : Math.round(Number(lock?.lovelace ?? 500_000_000) / 1e6)} />
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 14, md: 24 }} pb={{ base: 14, md: 24 }}>
        <Box as="section" id="leaderboard" scrollMarginTop="150px">
          <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '7xl' }} mb={{ base: 6, md: 10 }}>Leaderboard</Heading>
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
