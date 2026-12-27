import React, { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  HStack,
  IconButton,
  Image,
  Link as ChakraLink,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  Text,
  VStack,
  useDisclosure,
  Spinner,
} from '@chakra-ui/react';
import { ChevronDownIcon, HamburgerIcon } from '@chakra-ui/icons';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { CHALLENGES_ONLY } from '../../config/focus';
import { IS_MAINNET, NETWORK } from '../../config/network';
import { FiCreditCard, FiRefreshCw } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { useWallet } from '../../contexts/WalletContext';

const NAV_ITEMS = CHALLENGES_ONLY ? [
  { label: 'Challenges', href: '/challenges' },
  { label: 'Coming soon', href: '/coming-soon' },
] : [
  { label: 'Bounties', href: '/bounties' },
  { label: 'Projects', href: '/projects' },
  { label: 'Grants', href: '/grants' },
  { label: 'Hackathons', href: '/hackathons' },
  { label: 'Challenges', href: '/challenges' },
];

const POST_ITEMS = CHALLENGES_ONLY ? [{ label: 'Post a challenge', href: '/challenges/new' }] : [
  { label: 'Post a bounty', href: '/post-bounty' },
  { label: 'Post a project', href: '/post-project' },
  { label: 'Post a grant', href: '/post-grant' },
  { label: 'Post a hackathon', href: '/post-hackathon' },
];

const shortAddress = (address?: string) =>
  address ? `${address.slice(0, 10)}…${address.slice(-6)}` : '';

const formatAda = (lovelace: string | null): string => {
  if (!lovelace || !/^\d+$/.test(lovelace)) return '–';
  const ada = Number(BigInt(lovelace) / BigInt(10000)) / 100;
  return `${ada.toLocaleString(undefined, { maximumFractionDigits: 2 })} ₳`;
};

export const Wordmark = ({ size = 'md' }: { size?: 'md' | 'lg' }) => (
  <Text as="span" fontFamily="heading" fontWeight={900} fontSize={size === 'lg' ? '3xl' : '2xl'} color="cardano" letterSpacing="-0.04em" lineHeight="1">
    gigsy
  </Text>
);

// Testnet reminder; not shown on mainnet.
const PreprodBar = () => IS_MAINNET ? null : (
  <Box bg="navy" color="white" fontSize="sm" py={2} textAlign="center">
    <Container maxW="1160px" px={{ base: 4, md: 6 }}>
      {CHALLENGES_ONLY ? "Gigsy's own challenges run on Preprod, Cardano's test network." : 'Gigsy runs on the Cardano Preprod testnet. Rewards are paid in test ADA.'}{' '}
      <ChakraLink
        href="https://docs.cardano.org/cardano-testnets/tools/faucet"
        isExternal
        color="sun"
        textDecoration="underline"
      >
        Get test ADA
      </ChakraLink>
    </Container>
  </Box>
);

const Header = () => {
  const drawer = useDisclosure();
  const location = useLocation();
  const { currentUser, userProfile, signOut, loading, profileLoading } = useAuth();
  const { wallet, walletAddress, walletBalance, connectToWallet, disconnectFromWallet, installedWallets, refreshBalance } =
    useWallet();
  const [walletOpen, setWalletOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const isActive = (href: string) => location.pathname.startsWith(href) || (CHALLENGES_ONLY && href === '/challenges' && location.pathname === '/');
  const displayName =
    userProfile?.username || currentUser?.user_metadata?.name || currentUser?.email?.split('@')[0] || 'Account';
  const avatarUrl = userProfile?.avatar_url || currentUser?.user_metadata?.avatar_url;

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (!error) window.location.href = '/';
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshBalance();
    setRefreshing(false);
  };

  const navLink = (item: { label: string; href: string }, onClick?: () => void) => (
    <ChakraLink
      key={item.href}
      as={RouterLink}
      to={item.href}
      onClick={onClick}
      px={4}
      py={2}
      borderRadius="full"
      fontWeight={600}
      color="navy"
      bg={isActive(item.href) ? 'white' : 'transparent'}
      _hover={{ textDecoration: 'none', bg: 'white' }}
      aria-current={isActive(item.href) ? 'page' : undefined}
    >
      {item.label}
    </ChakraLink>
  );

  return (
    <Box as="header" position="sticky" top={0} zIndex={1000}>
      <PreprodBar />
      <Box bg="board">
        <Container maxW="1160px" px={{ base: 4, md: 6 }}>
          <Flex h="76px" align="center" justify="space-between" gap={6}>
            <HStack spacing={8}>
              <ChakraLink as={RouterLink} to="/" _hover={{ textDecoration: 'none' }} aria-label="Gigsy home">
                <Wordmark />
              </ChakraLink>
              <HStack as="nav" spacing={1} display={{ base: 'none', lg: 'flex' }} aria-label="Main" bg="rgba(255,255,255,0.5)" p={1} borderRadius="full">
                {NAV_ITEMS.map((item) => navLink(item))}
              </HStack>
            </HStack>

            <HStack spacing={2}>
              {currentUser ? (
                <>
                  {CHALLENGES_ONLY ? <Button as={RouterLink} to="/challenges/new" size="sm" display={{ base: 'none', md: 'inline-flex' }}>Post a challenge</Button> : <Menu>
                    <MenuButton as={Button} size="sm" rightIcon={<ChevronDownIcon />} display={{ base: 'none', md: 'inline-flex' }}>
                      Post
                    </MenuButton>
                    <MenuList zIndex={1001}>
                      {POST_ITEMS.map((item) => (
                        <MenuItem key={item.href} as={RouterLink} to={item.href}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </MenuList>
                  </Menu>}

                  <Popover isOpen={walletOpen} onClose={() => setWalletOpen(false)} placement="bottom-end">
                    <PopoverTrigger>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setWalletOpen(!walletOpen)}
                        leftIcon={wallet ? <Image src={wallet.icon} boxSize="16px" alt="" /> : <FiCreditCard />}
                        display={{ base: 'none', md: 'inline-flex' }}
                      >
                        {wallet ? formatAda(walletBalance) : 'Connect wallet'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent w="280px" borderColor="line" zIndex={1001}>
                      <PopoverBody p={4}>
                        {wallet ? (
                          <VStack align="stretch" spacing={3}>
                            <HStack>
                              <Image src={wallet.icon} boxSize="20px" alt="" />
                              <Text fontWeight={700} color="navy">{wallet.name}</Text>
                            </HStack>
                            <Text fontSize="sm" color="muted" wordBreak="break-all">{shortAddress(walletAddress)}</Text>
                            <HStack justify="space-between">
                              <Text fontSize="sm">Balance</Text>
                              <HStack spacing={1}>
                                <Text fontWeight={700} color="navy">{formatAda(walletBalance)}</Text>
                                <IconButton aria-label="Refresh balance" icon={<FiRefreshCw />} size="xs" variant="ghost" isLoading={refreshing} onClick={handleRefresh} />
                              </HStack>
                            </HStack>
                            <Divider borderColor="line" />
                            <Button size="sm" variant="ghost" color="red.600" onClick={() => { disconnectFromWallet(); setWalletOpen(false); }}>
                              Disconnect
                            </Button>
                          </VStack>
                        ) : installedWallets.length === 0 ? (
                          <Text fontSize="sm">
                            No Cardano wallet found in this browser. Install Lace, Eternl or Vespr and switch it to {NETWORK === 'Mainnet' ? 'mainnet' : 'Preprod'}.
                          </Text>
                        ) : (
                          <VStack align="stretch" spacing={1}>
                            {installedWallets.map((w) => (
                              <Button
                                key={w.name}
                                variant="ghost"
                                justifyContent="flex-start"
                                leftIcon={<Image src={w.icon} boxSize="18px" alt="" />}
                                onClick={() => { connectToWallet(w.name); setWalletOpen(false); }}
                              >
                                {w.displayName}
                              </Button>
                            ))}
                          </VStack>
                        )}
                      </PopoverBody>
                    </PopoverContent>
                  </Popover>

                  <Menu>
                    <MenuButton as={Button} size="sm" variant="ghost" px={1} rightIcon={<ChevronDownIcon />} aria-label="Account menu">
                      {loading || profileLoading ? (
                        <Spinner size="xs" color="cardano" />
                      ) : (
                        <HStack spacing={2}>
                          <Avatar size="xs" name={displayName} src={avatarUrl} />
                          <Text display={{ base: 'none', xl: 'block' }}>{displayName}</Text>
                        </HStack>
                      )}
                    </MenuButton>
                    <MenuList zIndex={1001}>
                      <MenuItem as={RouterLink} to="/profile">Your profile and posts</MenuItem>
                      <MenuDivider />
                      <MenuItem onClick={handleSignOut} color="red.600">Sign out</MenuItem>
                    </MenuList>
                  </Menu>
                </>
              ) : (
                <>
                  <Button as={RouterLink} to="/auth/login" size="sm" variant="ghost" display={{ base: 'none', md: 'inline-flex' }}>
                    Sign in
                  </Button>
                  <Button as={RouterLink} to={CHALLENGES_ONLY ? '/challenges/new' : '/auth/signup'} size="sm" display={{ base: 'none', md: 'inline-flex' }}>
                    {CHALLENGES_ONLY ? 'Post a challenge' : 'Create account'}
                  </Button>
                </>
              )}
              <IconButton
                display={{ base: 'flex', lg: 'none' }}
                onClick={drawer.onOpen}
                icon={<HamburgerIcon />}
                variant="ghost"
                aria-label="Open menu"
                size="sm"
              />
            </HStack>
          </Flex>
        </Container>
      </Box>

      <Drawer isOpen={drawer.isOpen} placement="right" onClose={drawer.onClose} size="xs">
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader borderBottom="1px solid" borderColor="line">
            <Wordmark />
          </DrawerHeader>
          <DrawerBody py={4}>
            <VStack align="stretch" spacing={1} as="nav" aria-label="Main">
              {NAV_ITEMS.map((item) => navLink(item, drawer.onClose))}
            </VStack>
            <Divider my={4} borderColor="line" />
            {currentUser ? (
              <VStack align="stretch" spacing={2}>
                {POST_ITEMS.map((item) => (
                  <Button key={item.href} as={RouterLink} to={item.href} variant="ghost" justifyContent="flex-start" onClick={drawer.onClose}>
                    {item.label}
                  </Button>
                ))}
                <Divider my={2} borderColor="line" />
                <Button as={RouterLink} to="/profile" variant="outline" onClick={drawer.onClose}>Your profile and posts</Button>
                <Button variant="ghost" color="red.600" onClick={handleSignOut}>Sign out</Button>
              </VStack>
            ) : (
              <VStack align="stretch" spacing={2}>
                <Button as={RouterLink} to="/auth/login" variant="outline" onClick={drawer.onClose}>Sign in</Button>
                <Button as={RouterLink} to={CHALLENGES_ONLY ? '/challenges/new' : '/auth/signup'} onClick={drawer.onClose}>{CHALLENGES_ONLY ? 'Post a challenge' : 'Create account'}</Button>
              </VStack>
            )}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
};

export default Header;
