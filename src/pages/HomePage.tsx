import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Container,
  Grid,
  Heading,
  HStack,
  Link,
  ListItem,
  OrderedList,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { getBounties, getPlatformStats, Bounty, PlatformStats } from '../supabase/content';
import { bountyReward, bountyToItem, formatAdaAmount } from '../components/bounty/bountyItem';
import { Ledger } from '../components/listing/ListingPage';
import WorkOrderSlip, { SlipBounty } from '../components/bounty/WorkOrderSlip';

const EXAMPLE: SlipBounty = {
  title: 'Write property tests for a Plutus V3 validator',
  poster: 'a Cardano DeFi team',
  reward: '250 ₳',
  deadline: '31 days after posting',
  awardedTo: 'addr_test1qz…8f3k2a',
};

const STEPS = [
  {
    title: 'The poster funds it',
    body: 'Posting a paid bounty sends its ADA to the Gigsy escrow script, with the poster’s key and a refund deadline written into it. Anyone can check the amount on-chain.',
  },
  {
    title: 'You do the work',
    body: 'Apply through the bounty page and deliver. The reward cannot move while you work: the poster can only award it to someone else or wait for the deadline.',
  },
  {
    title: 'The script pays out',
    body: 'When the poster awards you, the script releases the funds only if your address receives the full amount. If nobody is awarded, the poster can take the ADA back after the deadline, and not before.',
  },
];

const MORE = [
  { title: 'Projects', to: '/projects', body: 'Longer engagements from teams building on Cardano.' },
  { title: 'Grants', to: '/grants', body: 'Funding programmes for public-good and ecosystem work.' },
  { title: 'Hackathons', to: '/hackathons', body: 'Upcoming events, tracks and prizes.' },
];

const statsSentence = (s: PlatformStats) => {
  const bounties = `${s.openBounties} open ${s.openBounties === 1 ? 'bounty' : 'bounties'}`;
  const escrow = s.escrowedAda > 0 ? ` with ${formatAdaAmount(s.escrowedAda)} in escrow` : '';
  const builders = `${s.builders} ${s.builders === 1 ? 'builder' : 'builders'} signed up`;
  const hackathons = s.hackathons > 0 ? `, and ${s.hackathons} ${s.hackathons === 1 ? 'hackathon' : 'hackathons'} coming up` : '';
  return `Right now: ${bounties}${escrow}, ${builders}${hackathons}.`;
};

const HomePage = () => {
  const location = useLocation();
  const [bounties, setBounties] = useState<Bounty[] | null>(null);
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    getBounties({ status: 'open', limit: 6 }).then(setBounties).catch(() => setBounties([]));
    getPlatformStats().then(setStats).catch(() => setStats(null));
  }, []);

  // The footer links to /#escrow; scroll there once the page has rendered.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [location.hash]);

  const slip = useMemo((): { bounty: SlipBounty; example: boolean } => {
    const live = bounties?.find((b) => b.is_contract_backed && b.contract_amount);
    if (!live) return { bounty: EXAMPLE, example: true };
    return {
      example: false,
      bounty: {
        title: live.title,
        poster: live.company || 'a Gigsy member',
        reward: bountyReward(live).label,
        deadline: live.deadline ? new Date(live.deadline).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : '30 days after posting',
      },
    };
  }, [bounties]);

  return (
    <Box>
      {/* Hero */}
      <Container maxW="1160px" px={{ base: 4, md: 6 }} pt={{ base: 10, md: 20 }} pb={{ base: 12, md: 20 }}>
        <Grid templateColumns={{ base: '1fr', lg: '1.15fr 1fr' }} gap={{ base: 14, lg: 16 }} alignItems="center">
          <Stack spacing={7} maxW="36rem">
            <Heading as="h1" fontSize={{ base: '4xl', md: '5xl', xl: '6xl' }} lineHeight="0.98" sx={{ fontStretch: '125%' }} fontWeight={850}>
              Do the work. The reward is already locked.
            </Heading>
            <Text fontSize={{ base: 'md', md: 'lg' }} maxW="34rem" lineHeight="1.6">
              Gigsy is a bounty board for Cardano builders. Every paid bounty puts its ADA in an on-chain escrow
              before it goes live, so you can see the money before you start.
            </Text>
            <HStack spacing={3} flexWrap="wrap">
              <Button as={RouterLink} to="/bounties" size="lg">Browse bounties</Button>
              <Button as={RouterLink} to="/post-bounty" size="lg" variant="outline">Post a bounty</Button>
            </HStack>
            <Skeleton isLoaded={stats !== null || bounties !== null} minH="1.5rem">
              {stats && (stats.openBounties > 0 || stats.builders > 0) && <Text fontSize="sm" color="muted">{statsSentence(stats)}</Text>}
            </Skeleton>
          </Stack>
          <WorkOrderSlip bounty={slip.bounty} example={slip.example} />
        </Grid>
      </Container>

      {/* Latest bounties */}
      <Box bg="white" borderY="1px solid" borderColor="rule">
        <Container maxW="1160px" px={{ base: 4, md: 6 }} py={{ base: 12, md: 16 }}>
          <HStack justify="space-between" align="baseline" mb={6}>
            <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }}>Open bounties</Heading>
            <Link as={RouterLink} to="/bounties" fontWeight={600}>All bounties</Link>
          </HStack>
          {bounties === null ? (
            <Stack spacing={3}>{[0, 1, 2].map((i) => <Skeleton key={i} h="56px" />)}</Stack>
          ) : bounties.length === 0 ? (
            <Stack spacing={4} py={10} px={6} border="1px dashed" borderColor="rule" borderRadius="md" align="flex-start">
              <Text fontWeight={700} color="ink" fontSize="lg">No open bounties yet.</Text>
              <Text maxW="44ch">Post the first one. Its reward goes into escrow when you publish it, so builders know it is real.</Text>
              <Button as={RouterLink} to="/post-bounty">Post a bounty</Button>
            </Stack>
          ) : (
            <Ledger items={bounties.map(bountyToItem)} />
          )}
        </Container>
      </Box>

      {/* How escrow works */}
      <Container id="escrow" maxW="1160px" px={{ base: 4, md: 6 }} py={{ base: 14, md: 20 }} scrollMarginTop="110px">
        <Grid templateColumns={{ base: '1fr', lg: '20rem 1fr' }} gap={{ base: 8, lg: 16 }}>
          <Stack spacing={4}>
            <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }}>How escrow works</Heading>
            <Text color="muted">
              A small Plutus V3 script holds each reward. It checks every payout itself, so neither Gigsy nor the poster can
              quietly move the money.
            </Text>
          </Stack>
          <OrderedList listStyleType="none" m={0} spacing={0}>
            {STEPS.map((step, i) => (
              <ListItem key={step.title} display="grid" gridTemplateColumns="3.5rem 1fr" py={6} borderTop="1px solid" borderColor="rule">
                <Text fontWeight={800} fontSize="2xl" color="ink" sx={{ fontStretch: '125%' }} lineHeight="1">{i + 1}</Text>
                <Stack spacing={2}>
                  <Text fontWeight={700} fontSize="lg" color="ink">{step.title}</Text>
                  <Text maxW="60ch" lineHeight="1.65">{step.body}</Text>
                </Stack>
              </ListItem>
            ))}
          </OrderedList>
        </Grid>
      </Container>

      {/* More than bounties */}
      <Box bg="white" borderY="1px solid" borderColor="rule">
        <Container maxW="1160px" px={{ base: 4, md: 6 }} py={{ base: 12, md: 16 }}>
          <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} mb={8}>More ways to work on Cardano</Heading>
          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={0} borderTop="1px solid" borderColor="rule">
            {MORE.map((m, i) => (
              <Stack
                key={m.to}
                spacing={2}
                py={6}
                pr={6}
                pl={{ base: 0, md: i === 0 ? 0 : 6 }}
                borderLeft={{ base: 'none', md: i === 0 ? 'none' : '1px solid' }}
                borderBottom={{ base: '1px solid', md: 'none' }}
                borderColor="rule"
              >
                <Link as={RouterLink} to={m.to} fontWeight={800} fontSize="xl" sx={{ fontStretch: '115%' }}>{m.title}</Link>
                <Text color="muted">{m.body}</Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* For posters */}
      <Container maxW="1160px" px={{ base: 4, md: 6 }} pt={{ base: 14, md: 20 }}>
        <Grid templateColumns={{ base: '1fr', md: '1fr auto' }} gap={6} alignItems="center" bg="ink" color="white" p={{ base: 8, md: 12 }} borderRadius="md">
          <Stack spacing={3}>
            <Heading as="h2" color="white" fontSize={{ base: '2xl', md: '3xl' }}>Have work that needs doing?</Heading>
            <Text maxW="52ch" opacity={0.85}>
              Describe it, set a reward of 2 ADA or more and a deadline, and sign one transaction. Builders see the escrowed
              amount next to your bounty.
            </Text>
          </Stack>
          <Button as={RouterLink} to="/post-bounty" size="lg" bg="canary.300" color="ink" _hover={{ bg: 'canary.400' }}>
            Post a bounty
          </Button>
        </Grid>
      </Container>
    </Box>
  );
};

export default HomePage;
