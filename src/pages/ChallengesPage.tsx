import React from 'react';
import { Box, Container, Heading, SimpleGrid } from '@chakra-ui/react';
import { BreakBoard, CheaperBoard } from '../components/challenge/boards';
import { RoundBar, NextRound } from '../components/challenge/Round';
import { SplitStage } from '../components/challenge/SplitStage';
import { Panel, useChallengePage } from '../components/challenge/parts';
import { CHALLENGE } from '../config/challenge';
import { useBreaks, type Break } from '../utils/challengeBoard';
import { SetByYou } from '../components/challenge/community';
import { useCommunity } from '../utils/community';
import { useCheaper } from '../utils/cheaperBoard';
import { useLockedEscrows } from '../utils/escrowCheck';

const NONE: Break[] = [];

const ChallengesPage = () => {
  useChallengePage('Challenges');
  const locked = useLockedEscrows(), breaks = useBreaks(), board = useCheaper(), yours = useCommunity(), lock = locked?.get(CHALLENGE.lockTx);
  return (
    <Box bg="navy" mb="-1px">
      <RoundBar />
      <SplitStage breaks={breaks ?? NONE} known={!!breaks} board={board} amount={locked && !lock ? 0 : Math.round(Number(lock?.lovelace ?? CHALLENGE.ada * 1e6) / 1e6)} />
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 14, md: 24 }} pb={{ base: 14, md: 24 }}>
        <NextRound dark />
        <Box as="section" id="leaderboard" scrollMarginTop="190px">
          <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '7xl' }} mb={{ base: 6, md: 10 }}>Leaderboard</Heading>
          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }} alignItems="stretch">
            <Panel title="Break the escrow"><BreakBoard breaks={breaks} /></Panel>
            <Panel title="Make it cheaper"><CheaperBoard board={board} /></Panel>
          </SimpleGrid>
        </Box>
        <SetByYou list={yours} />
      </Container>
    </Box>
  );
};

export default ChallengesPage;
