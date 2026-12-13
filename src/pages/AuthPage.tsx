import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Container,
  Divider,
  Flex,
  Heading,
  HStack,
  Image,
  Link,
  Stack,
  Text,
  useToast,
} from '@chakra-ui/react';
import { FcGoogle } from 'react-icons/fc';
import { FaDiscord } from 'react-icons/fa';
import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import { rememberNext, takeNext } from '../utils/afterSignIn';
import { IS_MAINNET } from '../config/network';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import PinCard, { LedgerItem } from '../components/listing/PinCard';
import { tokens } from '../theme/enhanced-theme';

const WALLET_LINKS = [
  { name: 'Lace', href: 'https://www.lace.io' },
  { name: 'Eternl', href: 'https://eternl.io' },
  { name: 'Vespr', href: 'https://vespr.xyz' },
];

/**
 * Sign-in and sign-up are the same action: the first sign-in creates the
 * account. `mode` only changes the wording.
 */
/** Which social providers are switched on in Supabase, so we never offer a dead button. */
const useSocialProviders = () => {
  const [enabled, setEnabled] = useState<{ google: boolean; discord: boolean } | null>(null);
  useEffect(() => {
    const url = process.env.REACT_APP_SUPABASE_URL;
    const key = process.env.REACT_APP_SUPABASE_ANON_KEY;
    if (!url || !key) { setEnabled({ google: false, discord: false }); return; }
    fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })
      .then((r) => r.json())
      .then((d) => setEnabled({ google: !!d?.external?.google, discord: !!d?.external?.discord }))
      .catch(() => setEnabled({ google: false, discord: false }));
  }, []);
  return enabled;
};

const PEEK: LedgerItem[] = [
  { id: 'peek-1', href: '/bounties', title: 'Property tests for a Plutus V3 validator', subtitle: 'A DeFi team', when: '', amount: '250 ₳', searchText: '' },
  { id: 'peek-2', href: '/bounties', title: 'Design a wallet onboarding flow', subtitle: 'A wallet team', when: '', amount: '400 ₳', searchText: '' },
  { id: 'peek-3', href: '/bounties', title: 'Indexer for CIP-68 metadata', subtitle: 'An infra team', when: '', amount: '600 ₳', searchText: '' },
];

const AuthPage = ({ mode }: { mode: 'signin' | 'signup' }) => {
  const { signInWithGoogle, signInWithDiscord, signInWithCardanoWallet, currentUser } = useAuth();
  const { installedWallets } = useWallet();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  const social = useSocialProviders();
  const { search } = useLocation();
  rememberNext(search); // idempotent; must run before the redirect below
  if (currentUser) return <Navigate to={takeNext()} replace />;

  const run = async (key: string, label: string, fn: () => Promise<{ error?: unknown } | any>) => {
    setBusy(key);
    try {
      const result = await fn();
      if (result?.error) throw result.error;
    } catch (error) {
      toast({
        title: `${label} sign-in failed`,
        description: error instanceof Error ? error.message : String(error),
        status: 'error',
        duration: 7000,
        isClosable: true,
      });
      setBusy(null);
    }
  };

  const signup = mode === 'signup';

  return (
    <Container maxW="1100px" px={{ base: 4, md: 8 }} py={{ base: 8, md: 16 }}>
      <Flex gap={{ base: 0, lg: 16 }} align="center" justify="center">
      <Box position="relative" w="100%" maxW="30rem" bg="white" borderRadius="3xl" boxShadow="card" p={{ base: 6, md: 10 }}>
      <Box position="absolute" top="-12px" left="50%" w="80px" h="24px" bg="sun" opacity={0.85} transform="translateX(-50%) rotate(-3deg)" />
      <Stack spacing={8}>
        <Stack spacing={2}>
          <Heading as="h1" fontSize={{ base: '3xl', md: '4xl' }} letterSpacing="-0.04em">
            {signup ? 'Create your account' : 'Sign in'}
          </Heading>
          <Text color="muted">
            {signup
              ? 'Your first sign-in creates your Gigsy account. Use a wallet if you want to post or win escrowed bounties.'
              : 'Use the wallet or account you signed up with.'}
          </Text>
        </Stack>

        <Stack spacing={3}>
          <Text fontWeight={700} color="cardano">With a Cardano wallet</Text>
          {installedWallets.length > 0 ? (
            installedWallets.map((w) => (
              <Button
                key={w.name}
                size="lg"
                variant="outline"
                bg="white"
                justifyContent="flex-start"
                leftIcon={<Image src={w.icon} boxSize="22px" alt="" />}
                isLoading={busy === w.name}
                isDisabled={busy !== null && busy !== w.name}
                onClick={() => run(w.name, w.displayName, () => signInWithCardanoWallet(w.name))}
              >
                {w.displayName}
              </Button>
            ))
          ) : (
            <Box p={4} bg="board" borderRadius="xl">
              <Text fontSize="sm">
                No Cardano wallet found in this browser. Install{' '}
                {WALLET_LINKS.map((l, i) => (
                  <React.Fragment key={l.name}>
                    <Link href={l.href} isExternal textDecoration="underline">{l.name}</Link>
                    {i < WALLET_LINKS.length - 2 ? ', ' : i === WALLET_LINKS.length - 2 ? ' or ' : ''}
                  </React.Fragment>
                ))}
                , switch it to {IS_MAINNET ? 'mainnet' : 'the Preprod network'}, then reload this page.
              </Text>
            </Box>
          )}
          <Text fontSize="sm" color="muted">
            You sign a short message to prove the wallet is yours. It is not a transaction and costs nothing.
          </Text>
        </Stack>

        {social && (social.google || social.discord) && (<>
        <HStack>
          <Divider borderColor="line" />
          <Text fontSize="sm" color="muted" whiteSpace="nowrap" px={2}>or</Text>
          <Divider borderColor="line" />
        </HStack>

        <Stack spacing={3}>
          {social.google && <Button
            size="lg"
            variant="outline"
            bg="white"
            leftIcon={<FcGoogle size={20} />}
            isLoading={busy === 'google'}
            isDisabled={busy !== null && busy !== 'google'}
            onClick={() => run('google', 'Google', signInWithGoogle)}
          >
            Continue with Google
          </Button>}
          {social.discord && <Button
            size="lg"
            variant="outline"
            bg="white"
            leftIcon={<FaDiscord size={20} color="#5865F2" />}
            isLoading={busy === 'discord'}
            isDisabled={busy !== null && busy !== 'discord'}
            onClick={() => run('discord', 'Discord', signInWithDiscord)}
          >
            Continue with Discord
          </Button>}
        </Stack>
        </>)}

        <Text fontSize="sm">
          {signup ? 'Already have an account? ' : 'New to Gigsy? '}
          <Link as={RouterLink} to={signup ? '/auth/login' : '/auth/signup'} fontWeight={700}>
            {signup ? 'Sign in' : 'Create an account'}
          </Link>
        </Text>
      </Stack>
      </Box>
      {/* A peek at the board, wide screens only */}
      <Stack display={{ base: 'none', lg: 'flex' }} w="300px" spacing={-6} aria-hidden>
        {PEEK.map((item, i) => (
          <Box key={item.id} transform={`rotate(${[-6, 4, -3][i]}deg) translateX(${[0, 40, 10][i]}px)`} sx={{ '& > a': { bg: [tokens.sun, tokens.sky, tokens.mint][i], pointerEvents: 'none' } }}>
            <PinCard item={item} example />
          </Box>
        ))}
      </Stack>
      </Flex>
    </Container>
  );
};

export default AuthPage;
