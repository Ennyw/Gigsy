import React from 'react';
import { Box, Container, Flex, Link, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';

const COLUMNS = [
  {
    title: 'Find work',
    links: [
      { label: 'Bounties', to: '/bounties' },
      { label: 'Projects', to: '/projects' },
      { label: 'Grants', to: '/grants' },
      { label: 'Hackathons', to: '/hackathons' },
    ],
  },
  {
    title: 'Hire',
    links: [
      { label: 'Post a bounty', to: '/post-bounty' },
      { label: 'Post a project', to: '/post-project' },
      { label: 'Post a grant', to: '/post-grant' },
      { label: 'Post a hackathon', to: '/post-hackathon' },
    ],
  },
  {
    title: 'Escrow',
    links: [
      { label: 'How escrow works', to: '/#escrow' },
      { label: 'Get test ADA', href: 'https://docs.cardano.org/cardano-testnets/tools/faucet' },
    ],
  },
];

const Footer = () => (
  <Box as="footer" bg="navy" color="white" mt={20} borderTopRadius={{ base: '2xl', md: '3xl' }}>
    <Container maxW="1160px" px={{ base: 4, md: 6 }} py={12}>
      <Flex direction={{ base: 'column', md: 'row' }} gap={10} justify="space-between">
        <Stack spacing={3} maxW="30ch">
          <Text fontFamily="heading" fontWeight={900} fontSize="2xl" color="sun" letterSpacing="-0.04em">gigsy</Text>
          <Text fontSize="sm" color="whiteAlpha.800">
            Cardano bounties whose rewards sit in an on-chain escrow before anyone starts work. Preprod testnet only.
          </Text>
        </Stack>
        <SimpleGrid columns={{ base: 2, sm: 3 }} spacing={10}>
          {COLUMNS.map((col) => (
            <Stack key={col.title} spacing={2}>
              <Text fontWeight={700} color="white" fontSize="sm">{col.title}</Text>
              {col.links.map((l) =>
                'href' in l ? (
                  <Link key={l.label} href={l.href} isExternal fontSize="sm" color="whiteAlpha.800" _hover={{ color: 'sun' }}>{l.label}</Link>
                ) : (
                  <Link key={l.label} as={RouterLink} to={l.to} fontSize="sm" color="whiteAlpha.800" _hover={{ color: 'sun' }}>{l.label}</Link>
                ),
              )}
            </Stack>
          ))}
        </SimpleGrid>
      </Flex>
      <Text fontSize="xs" color="whiteAlpha.600" mt={10}>© {new Date().getFullYear()} Gigsy</Text>
    </Container>
  </Box>
);

export default Footer;
