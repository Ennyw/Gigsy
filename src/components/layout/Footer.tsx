import React from 'react';
import { Box, Container, Flex, Link, Text, Wrap, WrapItem } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { REPO_URL } from '../../config/challenge';
import { CHALLENGES_ONLY } from '../../config/focus';
import { IS_MAINNET } from '../../config/network';

const LINKS: { label: string; to?: string; href?: string }[] = CHALLENGES_ONLY ? [
  { label: 'Challenges', to: '/challenges' },
  { label: 'Break the escrow', to: '/break-our-escrow' },
  { label: 'Make it cheaper', to: '/make-it-cheaper' },
  { label: 'Post a challenge', to: '/challenges/new' },
  { label: 'Coming soon', to: '/coming-soon' },
  { label: 'Get test ADA', href: 'https://docs.cardano.org/cardano-testnets/tools/faucet' },
  { label: 'GitHub', href: REPO_URL },
] : [
  { label: 'Bounties', to: '/bounties' },
  { label: 'Projects', to: '/projects' },
  { label: 'Grants', to: '/grants' },
  { label: 'Hackathons', to: '/hackathons' },
  { label: 'Post a bounty', to: '/post-bounty' },
  { label: 'How escrow works', to: '/#escrow' },
  { label: 'Challenges', to: '/challenges' },
  { label: 'Get test ADA', href: 'https://docs.cardano.org/cardano-testnets/tools/faucet' },
].filter((l) => !IS_MAINNET || l.label !== 'Get test ADA');

const Footer = () => (
  <Box as="footer" mt={{ base: 16, md: 24 }}>
    <Container maxW="1200px" px={{ base: 4, md: 8 }}>
      <Flex
        borderTop="1px solid"
        borderColor="line"
        py={6}
        gap={{ base: 4, md: 8 }}
        direction={{ base: 'column', md: 'row' }}
        align={{ base: 'flex-start', md: 'center' }}
        justify="space-between"
      >
        <Text fontFamily="heading" fontWeight={900} fontSize="lg" color="cardano" letterSpacing="-0.04em">gigsy</Text>
        <Wrap as="nav" aria-label="Footer" spacingX={5} spacingY={2} flex="1" justify={{ md: 'center' }}>
          {LINKS.map((l) => (
            <WrapItem key={l.label}>
              {l.href ? (
                <Link href={l.href} isExternal fontSize="sm" color="muted" _hover={{ color: 'cardano' }}>{l.label}</Link>
              ) : (
                <Link as={RouterLink} to={l.to!} fontSize="sm" color="muted" _hover={{ color: 'cardano' }}>{l.label}</Link>
              )}
            </WrapItem>
          ))}
        </Wrap>
        <Text fontSize="sm" color="muted" whiteSpace="nowrap">{IS_MAINNET ? 'Cardano mainnet' : 'Preprod testnet'}, © {new Date().getFullYear()}</Text>
      </Flex>
      <Text fontSize="sm" color="muted" pb={6} lineHeight="1.6" maxW="80ch">Gigsy is an open source project made for fun, not a business. It comes with no guarantees, so use it at your own risk.</Text>
    </Container>
  </Box>
);

export default Footer;
