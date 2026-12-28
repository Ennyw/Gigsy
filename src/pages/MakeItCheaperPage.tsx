import React, { useEffect } from 'react';
import { Box, Button, Code, Container, Flex, Heading, Link, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { CheaperBoard } from '../components/challenge/boards';
import { PriceChart, TakeIt } from '../components/challenge/PriceChart';
import { RoundBar, NextRound } from '../components/challenge/Round';
import { RaceStage } from '../components/challenge/RaceStage';
import { wantsStill } from '../components/challenge/stage';
import { NoRealMoney, Panel, StartHere, Steps, useChallengePage } from '../components/challenge/parts';
import { CHEAPER, REPO_URL, ROUND2 } from '../config/challenge';
import { ada, useCheaper } from '../utils/cheaperBoard';

const TODAY = CHEAPER.today, SIZE = 1193 * 44; // lovelace: what its bytes cost, and the rest is running it

const PROMPT = `Help me make an escrow contract cheaper, in an open challenge on GitHub.
It's a small Cardano contract in Aiken. Today it adds ${ada(TODAY)} to the fee of every award.
Most of that is its size, so smaller compiled code helps most.

In a new folder, run:
  git clone ${REPO_URL}
  cd Gigsy
  npm ci
  cp -r bounty/bounty my-escrow

Read CHEAPER.md first. Its rules are required.
Edit only my-escrow/validators/escrow.ak. After each change, run:
  aiken build my-escrow
  npm run cheaper -- my-escrow/plutus.json
Keep every safety check. A cheaper contract that isn't safe doesn't count.
Tell me each result and what you changed, including what failed.

Only when I say so, post my entry:
  gh issue comment ${CHEAPER.thread || '<thread>'} --repo Ennyw/Gigsy --body-file my-entry.txt`;

const COMMANDS = `git clone ${REPO_URL}
cd Gigsy
npm ci
cp -r bounty/bounty my-escrow

# Change my-escrow/validators/escrow.ak, then build it and judge it:
aiken build my-escrow
npm run cheaper -- my-escrow/plutus.json`;

const Bar = ({ label, value, parts }: { label: React.ReactNode; value: number; parts: { n: number; bg: string; says?: string }[] }) => (
  <Box>
    <Flex justify="space-between" align="baseline" gap={4} mb={2}>
      <Text fontWeight={600}>{label}</Text>
      <Text fontFamily="heading" fontWeight={900} fontSize={{ base: 'xl', md: '3xl' }} color="navy" whiteSpace="nowrap">{ada(value)}</Text>
    </Flex>
    <Flex h={{ base: '44px', md: '56px' }} w={`${(value / TODAY) * 100}%`} borderRadius="xl" overflow="hidden">
      {parts.map((p) => (
        <Flex key={p.bg} w={`${(p.n / value) * 100}%`} bg={p.bg} color={p.bg === 'cardano' ? 'white' : 'navy'} align="center" px={{ base: 3, md: 4 }} fontWeight={600} fontSize={{ base: 'sm', md: 'md' }} whiteSpace="nowrap" overflow="hidden">{p.says}</Flex>
      ))}
    </Flex>
  </Box>
);

const MakeItCheaperPage = () => {
  useChallengePage('Make it cheaper');
  const board = useCheaper();
  const open = !!CHEAPER.thread, thread = `${REPO_URL}/issues/${CHEAPER.thread}`;
  const racing = !!board?.efforts.some((e) => e.record) && !wantsStill();
  // The race arrives after the page does and pushes everything down, so go back to where a link pointed.
  useEffect(() => { if (racing && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, [racing]);
  return (
    <Box pb={24} overflowX="clip">
      <RoundBar />
      {racing ? <RaceStage efforts={board!.efforts} thread={thread} /> : null}
      {!board && (
        <Flex bg="navy" color="white" minH={{ base: '70vh', md: 'calc(100vh - 113px)' }} direction="column" px={{ base: 4, md: 14 }} py={{ base: 7, md: 9 }}>
          <Heading as="h1" color="white" fontSize={{ base: '3xl', md: '5xl' }}>Make it cheaper</Heading>
          <Text color="blush" fontWeight={600} mt={3}>Just for fun. It's Cardano's test network, so there's no real money to win.</Text>
          <Text mt="auto" fontSize="lg">Getting the race from <Link href={thread} isExternal color="sun" textDecoration="underline">GitHub</Link>.</Text>
        </Flex>
      )}
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 14 }}>
        {board && !racing && (
          <>
        <Heading as="h1" fontSize={{ base: '4xl', md: '7xl' }} mb={4}>Make it cheaper</Heading>
            <Text fontSize={{ base: 'lg', md: 'xl' }} color="muted" maxW="58ch" mb={5}>
              Trades, marketplaces and bounties all rely on escrow. A smaller contract means lower fees for everyone who uses one.
            </Text>
            <NoRealMoney mb={{ base: 8, md: 10 }} />

            <Box mb={{ base: 4, md: 6 }}>
              {board?.efforts.length ? (
                <PriceChart
                  efforts={board.efforts}
                  start={<Flex gap={3} flexWrap="wrap"><TakeIt as="a" href="#start">Take the crown</TakeIt><TakeIt as="a" href={thread} target="_blank" rel="noreferrer" bg="transparent" color="white" border="1px solid" borderColor="whiteAlpha.500" _hover={{ borderColor: 'white' }}>Post an entry</TakeIt></Flex>}
                />
              ) : (
                <Stack spacing={6} bg="white" borderRadius="2xl" p={{ base: 5, md: 8 }}>
                  <Bar label="Today's contract" value={TODAY} parts={[{ n: SIZE, bg: 'cardano', says: 'Size' }, { n: TODAY - SIZE, bg: 'sky', says: 'Time' }]} />
                  <Flex gap={3} flexWrap="wrap">
                    <Button as="a" href="#start" size="lg">Start</Button>
                    {open && <Button as="a" href={thread} target="_blank" rel="noreferrer" size="lg" variant="outline">Post an entry</Button>}
                  </Flex>
                </Stack>
              )}
            </Box>
          </>
        )}

        <NextRound />
        <Steps steps={[
          { title: 'Change it', body: 'Copy the contract and rewrite it to be smaller or quicker. Use Aiken, or anything that compiles to Plutus V3.' },
          { title: 'Check it', body: 'One command on your own computer tells you whether it is still safe, and what it costs.' },
          { title: 'Post it', body: 'Paste it on GitHub. A bot judges it again in a minute or two and puts you on the board.' },
        ]} />

        {!ROUND2.thread && <StartHere prompt={PROMPT} commands={COMMANDS} needs="Needs git, Node 24 and Aiken 1.1.24. The GitHub CLI is only for posting." guide="CHEAPER.md" />}

        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }} mt={{ base: 14, md: 20 }} alignItems="start">
          <Panel title="Leaderboard">
            <CheaperBoard board={board} />
          </Panel>
          <Panel title="The rules">
            <Stack as="ul" pl={5} spacing={3} lineHeight="1.55">
              <li><b>Safe first.</b> It has to give the same answer as today's contract to more than 250 transactions. One wrong answer and it doesn't score.</li>
              <li><b>Then cheap.</b> The score is what it adds to the fee of an award. Refunds can't cost more than they do now.</li>
              <li><b>Beat the record by 1%</b> or more to take the crown. Everyone keeps their best score on the board.</li>
              <li><b>Practise as much as you like</b> with <Code>npm run cheaper</Code>. It gives the same answer as the bot. Then enter as often as you like.</li>
              <li><b>The newest tools work.</b> It runs contracts at protocol version 11, like Preprod, so you can branch straight on lists, pairs and true or false.</li>
              <li><b>Found a gap in the judge?</b> Say so on GitHub. That's worth credit too.</li>
              <li><b>It's for everyone.</b> Entries are public and open source, so any project can learn from them.</li>
              <li><b>There's no money prize,</b> and passing isn't a security audit, so don't use an entry with real ADA.</li>
            </Stack>
            <Button as={RouterLink} to="/challenges" variant="outline" size="lg" mt={6}>See the other challenge</Button>
          </Panel>
        </SimpleGrid>
      </Container>
    </Box>
  );
};

export default MakeItCheaperPage;
