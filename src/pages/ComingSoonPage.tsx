import React from 'react';
import { Box, Button, Container, Flex, Heading, Link, SimpleGrid, Text } from '@chakra-ui/react';
import { Link as To, useLocation } from 'react-router-dom';
import { useChallengePage } from '../components/challenge/parts';

const SOON = [
  { name: 'Bounties', says: 'Post a task, lock the reward, and pay whoever does it.', bg: 'sun', tilt: -2 },
  { name: 'Projects', says: 'Longer work with teams building on Cardano.', bg: 'sky', tilt: 1.4 },
  { name: 'Grants', says: 'Funding for work that helps everyone.', bg: 'blush', tilt: -1.2 },
  { name: 'Hackathons', says: 'Events, with their tracks and prizes.', bg: 'mint', tilt: 2 },
];

/** Where bounties, projects, grants and hackathons will be. */
const ComingSoonPage = () => {
  const { pathname } = useLocation(), asked = SOON.find((s) => pathname.includes(s.name.toLowerCase().replace(/ies$|s$/, '')));
  useChallengePage('Coming soon');
  return (
    <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 10, md: 20 }}>
      <Heading as="h1" fontSize="clamp(44px, 10vw, 136px)" lineHeight="0.95" letterSpacing="-0.05em">{asked && <>{asked.name}:<br /></>}coming soon</Heading>
      <Flex mt={{ base: 7, md: 10 }} gap={{ base: 6, md: 12 }} direction={{ base: 'column', md: 'row' }} align={{ md: 'flex-end' }} justify="space-between">
        <Text fontSize={{ base: 'lg', md: 'xl' }} lineHeight="1.55" maxW="52ch">First, the escrow contract has to be right, because it holds the reward. So for now Gigsy is all challenges: break it, make it cheaper, or set one of your own.</Text>
        <Button as={To} to="/challenges" size="lg" flex="0 0 auto" alignSelf="flex-start">See the challenges</Button>
      </Flex>
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={{ base: 4, md: 6 }} mt={{ base: 12, md: 20 }}>
        {SOON.map((s) => (
          <Box key={s.name} bg={s.bg} borderRadius="2xl" p={6} minH={{ base: '150px', md: '210px' }} transform={{ base: 'none', sm: `rotate(${s.tilt}deg)` }}>
            <Heading as="h2" fontSize="2xl" color="navy" mb={3}>{s.name}</Heading><Text lineHeight="1.5">{s.says}</Text>
          </Box>
        ))}
      </SimpleGrid>
      <Text mt={{ base: 10, md: 14 }} color="muted">Already posted a bounty? It's still <Link as={To} to="/profile" textDecoration="underline">in your profile</Link>, and you can still award it or get your test ADA back.</Text>
    </Container>
  );
};

export default ComingSoonPage;
