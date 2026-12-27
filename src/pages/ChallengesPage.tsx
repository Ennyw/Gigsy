import React from 'react';
import { Box, Button, Container, Flex, Heading, Link, SimpleGrid, Skeleton, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { Face, useChallengePage } from '../components/challenge/parts';
import { CHALLENGE, CHEAPER, REPO_URL } from '../config/challenge';
import { useBreaks } from '../utils/challengeBoard';
import { ada, cheaperBy, useCheaper } from '../utils/cheaperBoard';
import { useLockedEscrows } from '../utils/escrowCheck';
import { formatAdaAmount } from '../components/bounty/bountyItem';

const Card = ({ title, body, bg, value, says, ready = true, leader, to, go }: {
  title: string; body: string; bg: string; value: string; says: string; ready?: boolean; leader: React.ReactNode; to: string; go: string;
}) => (
  <Flex direction="column" align="flex-start" bg={bg} borderRadius="2xl" p={{ base: 6, md: 9 }}>
    <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} color="navy" mb={3}>{title}</Heading>
    <Text fontSize="lg" lineHeight="1.5" mb={7} maxW="42ch">{body}</Text>
    <Skeleton isLoaded={ready} startColor="whiteAlpha.500" endColor="whiteAlpha.800" borderRadius="lg">
      <Text fontFamily="heading" fontWeight={900} fontSize={{ base: '4xl', md: '6xl' }} color="navy" lineHeight="1.05" letterSpacing="-0.03em">{value}</Text>
    </Skeleton>
    <Text mt={1} mb={6}>{says}</Text>
    <Flex align="center" gap={3} minH="32px" mb={7} flex="1">{leader}</Flex>
    <Button as={RouterLink} to={to} size="lg" w={{ base: '100%', md: 'auto' }}>{go}</Button>
  </Flex>
);

const ChallengesPage = () => {
  useChallengePage('Challenges');
  const locked = useLockedEscrows(), breaks = useBreaks(), board = useCheaper();
  const lock = locked?.get(CHALLENGE.lockTx), first = breaks?.[0], record = board?.records[board.records.length - 1];
  return (
    <Box pb={24}>
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 14 }}>
        <Heading as="h1" fontSize={{ base: '4xl', md: '7xl' }} mb={4}>Challenges</Heading>
        <Text fontSize={{ base: 'lg', md: 'xl' }} color="muted" maxW="58ch" mb={{ base: 8, md: 12 }}>
          Open problems on the contract that holds Gigsy's rewards. Work on your own or bring an AI agent. A bot checks the results in public,
          and the credit is yours.
        </Text>
        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }}>
          <Card
            title="Break our escrow" bg="sun" to="/break-our-escrow" go="Take it on"
            body="Get the test ADA out of the contract without the poster's signature. If you can take it, it's yours."
            ready={locked !== undefined} value={locked && !lock ? 'Taken' : formatAdaAmount(lock ? Number(lock.lovelace) / 1e6 : 500)} says={locked && !lock ? 'The safe is empty' : 'locked in the contract'}
            leader={first ? <>{first.by && <Face login={first.by} />}<Text fontWeight={600}>♛ {first.by ?? 'Broken, by someone who has not said who'}</Text></> : <Text fontWeight={600}>Nobody has broken it yet</Text>}
          />
          <Card
            title="Make it cheaper" bg="sky" to="/make-it-cheaper" go="Take it on"
            body="Rewrite the contract so it costs less every time a bounty is awarded, and stays just as safe."
            value={ada(record?.award ?? CHEAPER.today)} says={record ? `for each award, ${cheaperBy(record.award)} cheaper than the ${ada(CHEAPER.today)} we started with` : 'for each award today'}
            leader={record ? <><Face login={record.login} /><Text fontWeight={600}>♛ {record.login}</Text><Text>{board!.entries.length} {board!.entries.length === 1 ? 'person' : 'people'} on the board</Text></> : <Text fontWeight={600}>No record yet, so the first one is yours to take</Text>}
          />
        </SimpleGrid>
        <Text mt={8} color="muted" maxW="70ch">
          Everything runs on Cardano's Preprod testnet or your own computer, so it costs nothing and there's no money prize. Got an idea for the next one?{' '}
          <Link href={`${REPO_URL}/issues/new?template=idea.yml`} isExternal textDecoration="underline">Suggest a challenge</Link>.
        </Text>
      </Container>
    </Box>
  );
};

export default ChallengesPage;
