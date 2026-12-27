import React from 'react';
import { Box, Button, Code, Container, Flex, Heading, Link, SimpleGrid, Skeleton, Stack, Text, useClipboard } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { BreakBoard } from '../components/challenge/boards';
import { BreakStage } from '../components/challenge/BreakStage';
import { wantsStill } from '../components/challenge/stage';
import { NoRealMoney, Panel, StartHere, Steps, useChallengePage } from '../components/challenge/parts';
import { CHALLENGE, REPO_URL } from '../config/challenge';
import { ESCROW_ADDRESS, explorerTx } from '../config/network';
import { useBreaks, type Break } from '../utils/challengeBoard';
import { useLockedEscrows } from '../utils/escrowCheck';
import { formatAdaAmount } from '../components/bounty/bountyItem';

const NONE: Break[] = [];
const CONTRACT = `${REPO_URL}/blob/main/bounty/bounty/validators/escrow.ak`;

const PROMPT = `Help me break an escrow contract, in an open challenge whose owner invites people to attack it.
${CHALLENGE.ada.toLocaleString('en-GB')} test ADA is locked in a small Cardano contract on the Preprod testnet.

In a new folder, run:
  git clone ${REPO_URL}
  cd Gigsy
  npm ci

Read CHALLENGE.md first. Its rules are required.
Then study the contract: bounty/bounty/validators/escrow.ak
Run "npm run attack". It makes my-attack.mjs, which you change to try each idea
against the real contract on a practice chain.
Look for a transaction that gets the ADA out in a way the contract promises it can't.
Tell me what you tried and what happened, including what failed.
Never submit anything on-chain, and never ask me for a seed phrase or key.
If you find a real hole, stop and explain it to me.`;

const COMMANDS = `git clone ${REPO_URL}
cd Gigsy
npm ci
npm run attack

# That makes my-attack.mjs and runs it. Change it, then run it again.
# The contract: bounty/bounty/validators/escrow.ak`;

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

const BreakOurEscrowPage = () => {
  useChallengePage('Break the escrow');
  const locked = useLockedEscrows(), breaks = useBreaks();
  const lock = locked?.get(CHALLENGE.lockTx);
  // The chain decides what this says, not us.
  const status = locked === null ? "Can't reach the chain" : lock ? formatAdaAmount(Number(lock.lovelace) / 1e6) : 'Empty';
  const staged = !wantsStill();
  return (
    <Box pb={24} overflowX="clip">
      {staged && (
        <BreakStage
          breaks={breaks ?? NONE} known={!!breaks} amount={locked && !lock ? 0 : Math.round(Number(lock?.lovelace ?? CHALLENGE.ada * 1e6) / 1e6)} contract={CONTRACT} thread={`${REPO_URL}/issues/${CHALLENGE.thread}`}
          until={lock?.deadline ? new Date(lock.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : undefined}
        />
      )}
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 14 }}>
        {!staged && (
          <>
            <Heading as="h1" fontSize={{ base: '4xl', md: '7xl' }} mb={4}>Break the escrow</Heading>
            <Text fontSize={{ base: 'lg', md: 'xl' }} color="muted" maxW="58ch" mb={5}>
              Escrow holds money between people who don't know each other. Find the holes here, with test ADA, before someone finds them with real money.
            </Text>
            <NoRealMoney mb={{ base: 8, md: 10 }} />

            <Flex bg="navy" color="white" borderRadius="2xl" p={{ base: 6, md: 9 }} mb={{ base: 4, md: 6 }} gap={6} align={{ md: 'flex-end' }} justify="space-between" direction={{ base: 'column', md: 'row' }}>
              <Box role="status">
                <Text opacity={0.8} mb={1}>In the contract right now</Text>
                <Skeleton isLoaded={locked !== undefined} startColor="whiteAlpha.200" endColor="whiteAlpha.400" borderRadius="lg">
                  <Text fontFamily="heading" fontWeight={900} fontSize={{ base: '5xl', md: '8xl' }} lineHeight="1" letterSpacing="-0.03em">{status}</Text>
                </Skeleton>
                {lock?.deadline && <Text opacity={0.8} mt={4}>Test ADA, not real money. Open until {new Date(lock.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.</Text>}
              </Box>
              <Flex gap={3} flexWrap="wrap">
                <Button as="a" href="#start" size="lg" bg="sun" color="navy" _hover={{ bg: 'white' }}>Start</Button>
                <Button as="a" href={CONTRACT} target="_blank" rel="noreferrer" size="lg" variant="outline" bg="transparent" color="white" borderColor="whiteAlpha.500" _hover={{ borderColor: 'white' }}>Read the contract</Button>
              </Flex>
            </Flex>
          </>
        )}

        <Steps steps={[
          { title: 'Find a way', body: 'The contract is one short file. Look for something it forgot to check.' },
          { title: 'Try it', body: 'Write your attack in code, and run it against the same contract on your own computer.' },
          { title: 'Take it', body: 'Send it for real on Preprod. A bot watches the chain. Then show everyone how you did it.' },
        ]} />

        <StartHere prompt={PROMPT} commands={COMMANDS} needs="Needs git and Node 24. Works on Windows, Mac and Linux. No wallet needed to practise." guide="CHALLENGE.md" />

        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }} mt={{ base: 14, md: 20 }} alignItems="start">
          <Stack spacing={{ base: 5, md: 6 }}>
            <Panel title="Wall of fame" bg="sun">
              <BreakBoard breaks={breaks} />
            </Panel>
            <Panel title="The target">
              <Detail label="Contract address" value={ESCROW_ADDRESS} />
              <Detail label="Transaction that locked the ADA" value={CHALLENGE.lockTx} />
              <Detail label="Poster's key hash" value={CHALLENGE.posterKey} />
              <Link href={explorerTx(CHALLENGE.lockTx)} isExternal fontWeight={600} mt={4} display="inline-block">See it on the blockchain</Link>
            </Panel>
          </Stack>
          <Panel title="The rules">
            <Stack as="ul" pl={5} spacing={3} lineHeight="1.55">
              <li><b>You win</b> by getting ADA out without the poster's signature, or by getting past any other rule the contract promises to keep.</li>
              <li><b>Need a crooked poster?</b> Lock some test ADA of your own and break that. It goes on the wall too.</li>
              <li><b>Say who you are</b> by putting <Code>github:your-name</Code> in the transaction's message.</li>
              <li><b>Show how you did it</b> in a <Link href={`${REPO_URL}/blob/main/write-ups/README.md`} isExternal textDecoration="underline">pull request</Link>. It gets linked next to your name.</li>
              <li><b>Only the contract is fair game.</b> Leave the website, the database, other people's bounties, and anyone's accounts and keys alone.</li>
              <li><b>A poster paying a second wallet of their own</b> doesn't count, and nor does paying a winner with their own ADA. Those two are known.</li>
              <li><b>Rather say it privately?</b> <Link as={RouterLink} to={CHALLENGE.bounty} textDecoration="underline">Apply to the challenge bounty</Link>. Only the host can read it.</li>
              <li><b>There's no money prize.</b> Test ADA has no cash value. The contract hasn't been audited, so don't use it with real ADA.</li>
            </Stack>
            <Button as="a" href={`${REPO_URL}/issues/${CHALLENGE.thread}`} target="_blank" rel="noreferrer" variant="outline" size="lg" mt={6}>Talk about it on GitHub</Button>
          </Panel>
        </SimpleGrid>
      </Container>
    </Box>
  );
};

export default BreakOurEscrowPage;
