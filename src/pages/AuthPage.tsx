import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Divider,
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
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';

const WALLET_LINKS = [
  { name: 'Lace', href: 'https://www.lace.io' },
  { name: 'Eternl', href: 'https://eternl.io' },
  { name: 'Vespr', href: 'https://vespr.xyz' },
];

/**
 * Sign-in and sign-up are the same action: the first sign-in creates the
 * account. `mode` only changes the wording.
 */
const AuthPage = ({ mode }: { mode: 'signin' | 'signup' }) => {
  const { signInWithGoogle, signInWithDiscord, signInWithCardanoWallet, currentUser } = useAuth();
  const { installedWallets } = useWallet();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  if (currentUser) return <Navigate to="/profile" />;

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
    <Container maxW="30rem" px={{ base: 4, md: 6 }} py={{ base: 12, md: 20 }}>
      <Stack spacing={8}>
        <Stack spacing={2}>
          <Heading as="h1" fontSize={{ base: '3xl', md: '4xl' }} sx={{ fontStretch: '125%' }}>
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
            <Box p={4} bg="white" border="1px solid" borderColor="line" borderRadius="md">
              <Text fontSize="sm">
                No Cardano wallet found in this browser. Install{' '}
                {WALLET_LINKS.map((l, i) => (
                  <React.Fragment key={l.name}>
                    <Link href={l.href} isExternal textDecoration="underline">{l.name}</Link>
                    {i < WALLET_LINKS.length - 2 ? ', ' : i === WALLET_LINKS.length - 2 ? ' or ' : ''}
                  </React.Fragment>
                ))}
                , switch it to the Preprod network, then reload this page.
              </Text>
            </Box>
          )}
          <Text fontSize="sm" color="muted">
            You sign a short message to prove the wallet is yours. It is not a transaction and costs nothing.
          </Text>
        </Stack>

        <HStack>
          <Divider borderColor="line" />
          <Text fontSize="sm" color="muted" whiteSpace="nowrap" px={2}>or</Text>
          <Divider borderColor="line" />
        </HStack>

        <Stack spacing={3}>
          <Button
            size="lg"
            variant="outline"
            bg="white"
            leftIcon={<FcGoogle size={20} />}
            isLoading={busy === 'google'}
            isDisabled={busy !== null && busy !== 'google'}
            onClick={() => run('google', 'Google', signInWithGoogle)}
          >
            Continue with Google
          </Button>
          <Button
            size="lg"
            variant="outline"
            bg="white"
            leftIcon={<FaDiscord size={20} color="#5865F2" />}
            isLoading={busy === 'discord'}
            isDisabled={busy !== null && busy !== 'discord'}
            onClick={() => run('discord', 'Discord', signInWithDiscord)}
          >
            Continue with Discord
          </Button>
        </Stack>

        <Text fontSize="sm">
          {signup ? 'Already have an account? ' : 'New to Gigsy? '}
          <Link as={RouterLink} to={signup ? '/auth/login' : '/auth/signup'} fontWeight={700}>
            {signup ? 'Sign in' : 'Create an account'}
          </Link>
        </Text>
      </Stack>
    </Container>
  );
};

export default AuthPage;
