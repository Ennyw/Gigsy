import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Flex, 
  Button, 
  Stack, 
  Link as ChakraLink, 
  IconButton,
  useDisclosure,
  Container,
  Heading,
  HStack,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  Input,
  InputGroup,
  InputLeftElement,
  Icon,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  VStack,
  Text,
  Avatar,
  Tooltip,
  Divider,
  useColorModeValue,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverBody,
  PopoverArrow,
  Image,
  Badge,
} from '@chakra-ui/react';
import { HamburgerIcon, SearchIcon, ChevronDownIcon, AddIcon } from '@chakra-ui/icons';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { FiBriefcase, FiPlus, FiSearch, FiUser, FiCode, FiLayers, FiLogOut, FiDollarSign, FiHome, FiGift, FiCalendar, FiCreditCard, FiRefreshCw } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { useWallet } from '../../contexts/WalletContext';
import ProfileLoadingStatus from '../ProfileLoadingStatus';

// Helper function to format Cardano address
const formatAddress = (address?: string): string => {
  if (!address) return '';
  return `${address.substring(0, 8)}...${address.substring(address.length - 8)}`;
};

// Helper function to format ADA amount
const formatAda = (lovelace: string | null): string => {
  if (!lovelace) return '0 ₳';
  
  try {
    // Different wallets may return the balance in different formats
    let rawBalance = lovelace;
    
    // If it's not a valid number, return a fallback value
    if (!rawBalance || rawBalance === 'Balance unavailable' || rawBalance === '?') {
      return '0 ₳';
    }
    
    // For complex wallet data formats, log and return a default
    if (rawBalance.length > 100 && !rawBalance.match(/^\d+$/)) {
      console.log('Wallet returned complex data format, using default value');
      return '? ₳';
    }
    
    // If it starts with "0x", convert from hex to decimal
    if (typeof rawBalance === 'string' && rawBalance.startsWith('0x')) {
      rawBalance = BigInt(rawBalance).toString();
    }
    
    // Always use BigInt for lovelace conversion to avoid precision issues
    try {
      const adaBigInt = BigInt(rawBalance) / BigInt(1000000);
      const adaStr = adaBigInt.toString();
      
      // Format with commas for readability for larger numbers
      if (adaStr.length > 3) {
        return adaStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + ' ₳';
      }
      
      return `${adaStr} ₳`;
    } catch (e) {
      console.warn('BigInt conversion failed:', e);
      
      // Fallback to regular number conversion for smaller values
      try {
        const ada = parseInt(rawBalance) / 1000000;
        if (isNaN(ada)) {
          console.warn('Could not parse ADA balance:', lovelace);
          return '0 ₳';
        }
        
        return `${ada.toLocaleString(undefined, { maximumFractionDigits: 2 })} ₳`;
      } catch (parseError) {
        console.error('Error parsing balance as number:', parseError);
        return '0 ₳';
      }
    }
  } catch (error) {
    console.error('Error formatting ADA balance:', error);
    return '0 ₳'; // Show zero instead of a question mark
  }
};

const Header = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, userProfile, signOut, loading, profileLoading } = useAuth();
  const { wallet, walletAddress, walletBalance, connectToWallet, disconnectFromWallet, installedWallets, refreshBalance } = useWallet();
  const [scrolled, setScrolled] = useState(false);
  const [isWalletMenuOpen, setIsWalletMenuOpen] = useState(false);
  const [isRefreshingBalance, setIsRefreshingBalance] = useState(false);

  // Listen for scroll to add blur effect when page is scrolled
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      console.log("Logging out user...");
      const { error } = await signOut();
      
      if (error) {
        console.error("Error during logout:", error);
        return;
      }
      
      console.log("User logged out successfully, redirecting to home");
      
      // Force a page reload to ensure all state is cleared
      window.location.href = '/';
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // Get user display name from profile database
  const getUserDisplayName = () => {
    if (userProfile?.username) {
      return userProfile.username;
    }
    if (!currentUser) return null;
    // Fallback to auth metadata if profile is not loaded yet
    return currentUser.user_metadata?.name || currentUser.email?.split('@')[0] || 'User';
  };

  // Get user avatar URL from profile database
  const getUserAvatarUrl = () => {
    if (userProfile?.avatar_url) {
      return userProfile.avatar_url;
    }
    if (!currentUser) return undefined;
    // Fallback to auth metadata if profile is not loaded yet
    return currentUser.user_metadata?.avatar_url;
  };

  // Check if current path is active (handles nested routes too)
  const isActive = (path: string | undefined) => {
    if (!path) return false;
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  // Handle connecting to a wallet
  const handleConnectWallet = async (walletName: string) => {
    try {
      await connectToWallet(walletName);
      setIsWalletMenuOpen(false);
    } catch (error) {
      console.error('Error connecting wallet:', error);
    }
  };

  // Handle disconnecting wallet
  const handleDisconnectWallet = () => {
    disconnectFromWallet();
  };

  // Handle refreshing wallet balance
  const handleRefreshBalance = async () => {
    setIsRefreshingBalance(true);
    await refreshBalance();
    setTimeout(() => {
      setIsRefreshingBalance(false);
    }, 1000);
  };

  return (
    <Box 
      as="header" 
      position="sticky" 
      top="0" 
      zIndex="1000" 
      bg={scrolled ? "rgba(255, 255, 255, 0.8)" : "white"}
      backdropFilter={scrolled ? "blur(20px)" : "none"}
      borderBottom="1px solid"
      borderColor={scrolled ? "rgba(0, 0, 0, 0.1)" : "rgba(0, 0, 0, 0.05)"}
      width="100%"
      transition="all 0.3s ease"
    >
      <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
        <Flex 
          h="64px" 
          align="center"
          justify="space-between"
        >
          {/* Logo */}
          <Flex align="center" flex="1" justify="flex-start">
            <ChakraLink as={RouterLink} to="/" _hover={{ textDecoration: 'none' }}>
              <HStack spacing={3}>
                <Box 
                  w="32px"
                  h="32px"
                  bg="linear-gradient(135deg, #000000 0%, #434343 100%)"
                  borderRadius="8px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  transition="all 0.2s ease"
                  _hover={{
                    transform: "scale(1.05)",
                  }}
                >
                  <Icon as={FiLayers} boxSize={4} color="white" />
                </Box>
                <Heading 
                  as="h1" 
                  fontSize="20px"
                  fontWeight="700"
                  color="black"
                  letterSpacing="-0.5px"
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  Gigsy
                </Heading>
              </HStack>
            </ChakraLink>
          </Flex>

          {/* Desktop Navigation - Centered */}
          <Flex justify="center" flex="0 0 auto" display={{ base: 'none', lg: 'flex' }}>
            <HStack 
              spacing={1}
              bg="rgba(0, 0, 0, 0.04)"
              borderRadius="12px"
              p={1}
            >
              {NAV_ITEMS.map((navItem) => (
                <Box key={navItem.label} position="relative">
                  {navItem.isSpecial ? (
                    // Special Gigless button
                    <ChakraLink
                      as={RouterLink}
                      to={navItem.href ?? '#'}
                      bg="linear-gradient(135deg, #007AFF 0%, #5856D6 100%)"
                      color="white"
                      fontSize="14px"
                      fontWeight="600"
                      fontFamily="system-ui, -apple-system, sans-serif"
                      px={4}
                      py={2}
                      borderRadius="8px"
                      transition="all 0.2s ease"
                      _hover={{
                        textDecoration: 'none',
                        transform: 'scale(1.02)',
                        boxShadow: '0 4px 12px rgba(0, 122, 255, 0.3)',
                      }}
                      display="flex"
                      alignItems="center"
                      position="relative"
                    >
                      <Icon as={navItem.icon} mr={2} boxSize={4} />
                      {navItem.label}
                      <Box
                        position="absolute"
                        top="-2px"
                        right="-2px"
                        w="6px"
                        h="6px"
                        bg="#FF9500"
                        borderRadius="full"
                        border="1px solid white"
                      />
                    </ChakraLink>
                  ) : (
                    // Regular navigation items
                    <ChakraLink
                      as={RouterLink}
                      to={navItem.href ?? '#'}
                      fontSize="14px"
                      fontWeight="500"
                      fontFamily="system-ui, -apple-system, sans-serif"
                      color={isActive(navItem.href) ? 'white' : 'rgba(0, 0, 0, 0.7)'}
                      bg={isActive(navItem.href) ? 'black' : 'transparent'}
                      px={4}
                      py={2}
                      borderRadius="8px"
                      transition="all 0.2s ease"
                      _hover={{
                        textDecoration: 'none',
                        color: isActive(navItem.href) ? 'white' : 'black',
                        bg: isActive(navItem.href) ? 'black' : 'rgba(0, 0, 0, 0.06)',
                      }}
                      display="flex"
                      alignItems="center"
                    >
                      <Icon 
                        as={navItem.icon} 
                        mr={2} 
                        boxSize={4}
                        opacity={0.8}
                      />
                      {navItem.label}
                    </ChakraLink>
                  )}
                </Box>
              ))}
            </HStack>
          </Flex>

          {/* Right Side - Search, Create, Wallet, Profile */}
          <HStack spacing={3} flex="1" justify="flex-end">
            {/* Search */}
            <Popover placement="bottom-end">
              <PopoverTrigger>
                <IconButton
                  aria-label="Search"
                  icon={<FiSearch />}
                  variant="ghost"
                  size="sm"
                  w="36px"
                  h="36px"
                  borderRadius="8px"
                  color="rgba(0, 0, 0, 0.7)"
                  _hover={{ 
                    bg: 'rgba(0, 0, 0, 0.06)',
                    color: 'black'
                  }}
                  display={{ base: 'none', md: 'flex' }}
                />
              </PopoverTrigger>
              <PopoverContent 
                w="320px" 
                p={3} 
                borderRadius="16px" 
                boxShadow="0 10px 40px rgba(0, 0, 0, 0.15)" 
                border="1px solid" 
                borderColor="rgba(0, 0, 0, 0.1)"
                bg="white"
              >
                <PopoverArrow />
                <PopoverBody p={0}>
                  <InputGroup size="md">
                    <InputLeftElement pointerEvents="none" h="44px">
                      <FiSearch color="rgba(0, 0, 0, 0.4)" />
                    </InputLeftElement>
                    <Input 
                      placeholder="Search opportunities..." 
                      borderRadius="12px"
                      border="1px solid"
                      borderColor="rgba(0, 0, 0, 0.1)"
                      bg="rgba(0, 0, 0, 0.02)"
                      h="44px"
                      fontSize="14px"
                      _focus={{
                        borderColor: '#007AFF',
                        boxShadow: '0 0 0 3px rgba(0, 122, 255, 0.1)',
                        bg: 'white'
                      }}
                      _placeholder={{
                        color: 'rgba(0, 0, 0, 0.4)'
                      }}
                    />
                  </InputGroup>
                </PopoverBody>
              </PopoverContent>
            </Popover>
            
            {/* Create Button - Only visible when logged in */}
            {currentUser && (
              <Menu>
                <Tooltip label="Create new content" hasArrow placement="bottom" openDelay={500}>
                  <MenuButton
                    as={IconButton}
                    aria-label="Create"
                    icon={<FiPlus />}
                    size="sm"
                    bg="black"
                    color="white"
                    w="36px"
                    h="36px"
                    borderRadius="8px"
                    _hover={{ 
                      bg: 'rgba(0, 0, 0, 0.8)',
                      transform: "scale(1.02)",
                    }}
                    _active={{ bg: 'black' }}
                    transition="all 0.2s ease"
                    display={{ base: 'none', md: 'flex' }}
                  />
                </Tooltip>
                <MenuList
                  zIndex={1001}
                  bg="white"
                  borderWidth="1px"
                  borderColor="rgba(0, 0, 0, 0.1)"
                  boxShadow="0 10px 40px rgba(0, 0, 0, 0.15)"
                  p={2}
                  borderRadius="16px"
                  minWidth="200px"
                >
                  <MenuItem
                    as={RouterLink}
                    to="/post-bounty"
                    icon={<FiBriefcase />}
                    fontWeight="500"
                    fontSize="14px"
                    color="black"
                    bg="white"
                    borderRadius="8px"
                    p={3}
                    mb={1}
                    _hover={{ bg: 'rgba(0, 0, 0, 0.04)' }}
                    transition="all 0.2s ease"
                  >
                    Post a Bounty
                  </MenuItem>
                  <MenuItem
                    as={RouterLink}
                    to="/post-project"
                    icon={<FiCode />}
                    fontWeight="500"
                    fontSize="14px"
                    color="black"
                    bg="white"
                    borderRadius="8px"
                    p={3}
                    mb={1}
                    _hover={{ bg: 'rgba(0, 0, 0, 0.04)' }}
                    transition="all 0.2s ease"
                  >
                    Post a Project
                  </MenuItem>
                  <MenuItem
                    as={RouterLink}
                    to="/post-grant"
                    icon={<FiDollarSign />}
                    fontWeight="500"
                    fontSize="14px"
                    color="black"
                    bg="white"
                    borderRadius="8px"
                    p={3}
                    mb={1}
                    _hover={{ bg: 'rgba(0, 0, 0, 0.04)' }}
                    transition="all 0.2s ease"
                  >
                    Post a Grant
                  </MenuItem>
                  <MenuItem
                    as={RouterLink}
                    to="/post-hackathon"
                    icon={<FiCalendar />}
                    fontWeight="500"
                    fontSize="14px"
                    color="black"
                    bg="white"
                    borderRadius="8px"
                    p={3}
                    _hover={{ bg: 'rgba(0, 0, 0, 0.04)' }}
                    transition="all 0.2s ease"
                  >
                    Post a Hackathon
                  </MenuItem>
                </MenuList>
              </Menu>
            )}
            
            {/* Authenticated user: Show Wallet & Profile */}
            {currentUser ? (
              <>
                {/* Wallet Connect Button */}
                <Popover
                  isOpen={isWalletMenuOpen}
                  onClose={() => setIsWalletMenuOpen(false)}
                  placement="bottom-end"
                  closeOnBlur={true}
                  gutter={8}
                >
                  <PopoverTrigger>
                    <IconButton
                      aria-label="Wallet"
                      icon={wallet ? 
                        <Image src={wallet.icon} boxSize="18px" alt={wallet.name} /> : 
                        <FiCreditCard />
                      }
                      onClick={() => setIsWalletMenuOpen(!isWalletMenuOpen)}
                      size="sm"
                      w="36px"
                      h="36px"
                      borderRadius="8px"
                      bg={wallet ? "rgba(52, 199, 89, 0.1)" : "rgba(0, 0, 0, 0.04)"}
                      color={wallet ? "#34C759" : "rgba(0, 0, 0, 0.7)"}
                      border={wallet ? "1px solid rgba(52, 199, 89, 0.2)" : "1px solid transparent"}
                      _hover={{ 
                        transform: "scale(1.02)",
                        bg: wallet ? "rgba(52, 199, 89, 0.15)" : "rgba(0, 0, 0, 0.06)"
                      }}
                      display={{ base: 'none', md: 'flex' }}
                      transition="all 0.2s ease"
                    />
                  </PopoverTrigger>
                  <PopoverContent
                    zIndex={1001}
                    bg="white"
                    borderWidth="1px"
                    borderColor="rgba(0, 0, 0, 0.1)"
                    boxShadow="0 10px 40px rgba(0, 0, 0, 0.15)"
                    p={3}
                    borderRadius="16px"
                    minWidth="260px"
                  >
                    <PopoverArrow />
                    <PopoverBody p={0}>
                      {wallet ? (
                        <VStack spacing={3} align="stretch">
                          <Box p={3} borderRadius="12px" bg="rgba(0, 0, 0, 0.02)">
                            <HStack mb={2}>
                              <Image src={wallet.icon} boxSize="20px" alt={wallet.name} />
                              <Text fontWeight="600" fontSize="14px" color="black">{wallet.name}</Text>
                              <Badge colorScheme="green" fontSize="10px" px={2} py={1} borderRadius="6px">Connected</Badge>
                            </HStack>
                            <Text fontSize="12px" color="rgba(0, 0, 0, 0.6)" fontFamily="mono">
                              {formatAddress(walletAddress)}
                            </Text>
                          </Box>
                          
                          <Box p={3} borderRadius="12px" bg="rgba(0, 0, 0, 0.02)">
                            <HStack justify="space-between">
                              <Text fontSize="14px" fontWeight="500" color="black">Balance</Text>
                              <HStack>
                                <Text fontSize="14px" fontWeight="600" color="black">
                                  {formatAda(walletBalance)}
                                </Text>
                                <IconButton
                                  aria-label="Refresh balance"
                                  icon={<FiRefreshCw />}
                                  size="xs"
                                  variant="ghost"
                                  isLoading={isRefreshingBalance}
                                  onClick={handleRefreshBalance}
                                  borderRadius="6px"
                                />
                              </HStack>
                            </HStack>
                          </Box>
                          
                          <Button
                            leftIcon={<FiUser />}
                            as={RouterLink}
                            to="/profile"
                            fontWeight="500"
                            fontSize="14px"
                            color="black"
                            bg="white"
                            borderRadius="8px"
                            h="36px"
                            _hover={{ bg: 'rgba(0, 0, 0, 0.04)' }}
                            transition="all 0.2s ease"
                            w="full"
                            variant="ghost"
                            justifyContent="flex-start"
                            onClick={() => setIsWalletMenuOpen(false)}
                          >
                            Wallet Details
                          </Button>
                          <Divider />
                          <Button
                            onClick={() => {
                              handleDisconnectWallet();
                              setIsWalletMenuOpen(false);
                            }}
                            fontWeight="500"
                            fontSize="14px"
                            color="#FF3B30"
                            bg="white"
                            borderRadius="8px"
                            h="36px"
                            _hover={{ bg: 'rgba(255, 59, 48, 0.04)' }}
                            transition="all 0.2s ease"
                            w="full"
                            variant="ghost"
                            justifyContent="flex-start"
                          >
                            Disconnect
                          </Button>
                        </VStack>
                      ) : (
                        <VStack spacing={3} align="stretch">
                          <Text fontSize="14px" fontWeight="500" color="black" mb={1}>
                            Connect Wallet
                          </Text>
                          {installedWallets.length === 0 ? (
                            <Text fontSize="13px" color="rgba(0, 0, 0, 0.6)">
                              No compatible wallets found. Please install a Cardano wallet.
                            </Text>
                          ) : (
                            installedWallets.map((walletOption) => (
                              <Button
                                key={walletOption.name}
                                onClick={() => {
                                  handleConnectWallet(walletOption.name);
                                  setIsWalletMenuOpen(false);
                                }}
                                leftIcon={
                                  <Image
                                    src={walletOption.icon}
                                    alt={walletOption.displayName}
                                    boxSize="20px"
                                  />
                                }
                                fontWeight="500"
                                fontSize="14px"
                                color="black"
                                bg="white"
                                borderRadius="8px"
                                h="40px"
                                _hover={{ bg: 'rgba(0, 0, 0, 0.04)' }}
                                transition="all 0.2s ease"
                                variant="ghost"
                                justifyContent="flex-start"
                              >
                                {walletOption.displayName}
                              </Button>
                            ))
                          )}
                        </VStack>
                      )}
                    </PopoverBody>
                  </PopoverContent>
                </Popover>

                {/* Profile Menu */}
                <Menu>
                  <MenuButton
                    as={Button}
                    variant="ghost"
                    size="sm"
                    h="36px"
                    px={2}
                    borderRadius="8px"
                    rightIcon={<ChevronDownIcon boxSize={4} color="rgba(0, 0, 0, 0.4)" />}
                    _hover={{ 
                      bg: 'rgba(0, 0, 0, 0.04)'
                    }}
                    _active={{ bg: 'rgba(0, 0, 0, 0.06)' }}
                    transition="all 0.2s ease"
                  >
                    {loading || profileLoading ? (
                      <ProfileLoadingStatus />
                    ) : (
                      <HStack spacing={2}>
                        <Avatar 
                          size="sm" 
                          w="28px"
                          h="28px"
                          name={getUserDisplayName() || "User"} 
                          src={getUserAvatarUrl()} 
                          borderRadius="6px"
                        />
                        <Text 
                          fontWeight="500" 
                          fontSize="14px" 
                          display={{ base: 'none', lg: 'block' }}
                          color="black"
                        >
                          {getUserDisplayName()}
                        </Text>
                      </HStack>
                    )}
                  </MenuButton>
                  <MenuList 
                    zIndex={1001} 
                    bg="white" 
                    borderWidth="1px"
                    borderColor="rgba(0, 0, 0, 0.1)" 
                    boxShadow="0 10px 40px rgba(0, 0, 0, 0.15)"
                    p={2}
                    borderRadius="16px"
                    minWidth="200px"
                  >
                    <MenuItem 
                      icon={<FiUser />} 
                      as={RouterLink} 
                      to="/profile"
                      color="black"
                      bg="white"
                      fontWeight="500"
                      fontSize="14px"
                      borderRadius="8px"
                      p={3}
                      mb={1}
                      _hover={{ bg: 'rgba(0, 0, 0, 0.04)' }}
                      transition="all 0.2s ease"
                    >
                      My Profile
                    </MenuItem>
                    <MenuItem 
                      icon={<FiBriefcase />} 
                      as={RouterLink} 
                      to="/my-jobs"
                      color="black"
                      bg="white"
                      fontWeight="500"
                      fontSize="14px"
                      borderRadius="8px"
                      p={3}
                      _hover={{ bg: 'rgba(0, 0, 0, 0.04)' }}
                      transition="all 0.2s ease"
                    >
                      My Jobs
                    </MenuItem>
                    <MenuDivider my={2} />
                    <MenuItem 
                      icon={<FiLogOut />} 
                      onClick={handleLogout}
                      color="#FF3B30"
                      bg="white"
                      fontWeight="500"
                      fontSize="14px"
                      borderRadius="8px"
                      p={3}
                      _hover={{ bg: 'rgba(255, 59, 48, 0.04)' }}
                      transition="all 0.2s ease"
                    >
                      Sign Out
                    </MenuItem>
                  </MenuList>
                </Menu>
              </>
            ) : (
              <>
                {/* Login Button */}
                <Button
                  as={RouterLink}
                  to="/auth/login"
                  variant="ghost"
                  size="sm"
                  h="36px"
                  px={4}
                  fontWeight="500"
                  fontSize="14px"
                  fontFamily="system-ui, -apple-system, sans-serif"
                  color="rgba(0, 0, 0, 0.7)"
                  display={{ base: 'none', md: 'inline-flex' }}
                  borderRadius="8px"
                  _hover={{
                    color: 'black',
                    bg: 'rgba(0, 0, 0, 0.04)'
                  }}
                  transition="all 0.2s ease"
                >
                  Sign In
                </Button>
                
                {/* Sign Up Button */}
                <Button
                  as={RouterLink}
                  to="/auth/signup"
                  size="sm"
                  h="36px"
                  px={4}
                  bg="black"
                  color="white"
                  fontSize="14px"
                  fontWeight="600"
                  fontFamily="system-ui, -apple-system, sans-serif"
                  borderRadius="8px"
                  _hover={{
                    bg: "rgba(0, 0, 0, 0.8)",
                    transform: 'scale(1.02)',
                  }}
                  transition="all 0.2s ease"
                  display={{ base: 'none', md: 'flex' }}
                >
                  Sign Up
                </Button>
              </>
            )}

            {/* Mobile menu button */}
            <IconButton
              display={{ base: 'flex', lg: 'none' }}
              onClick={onOpen}
              icon={<HamburgerIcon />}
              variant="ghost"
              aria-label="Open Menu"
              size="sm"
              w="36px"
              h="36px"
              borderRadius="8px"
              color="rgba(0, 0, 0, 0.7)"
              _hover={{ 
                bg: 'rgba(0, 0, 0, 0.06)',
                color: 'black'
              }}
            />
          </HStack>
        </Flex>
      </Container>

      {/* Mobile Drawer - iOS Style */}
      <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="xs">
        <DrawerOverlay bg="rgba(0, 0, 0, 0.4)" />
        <DrawerContent bg="white" borderTopLeftRadius="20px" borderBottomLeftRadius="20px">
          <DrawerCloseButton 
            color="black" 
            size="lg"
            top={4}
            right={4}
            borderRadius="8px"
            _hover={{ bg: 'rgba(0, 0, 0, 0.06)' }}
          />
          <DrawerHeader borderBottomWidth="1px" borderColor="rgba(0, 0, 0, 0.1)" bg="rgba(0, 0, 0, 0.02)" pt={6}>
            {currentUser && (loading || profileLoading) ? (
              <ProfileLoadingStatus />
            ) : (
              <HStack>
                <Box 
                  w="32px"
                  h="32px"
                  bg="linear-gradient(135deg, #000000 0%, #434343 100%)"
                  borderRadius="8px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Icon as={FiLayers} boxSize={4} color="white" />
                </Box>
                <Text fontWeight="700" fontSize="18px" letterSpacing="-0.5px" color="black">Gigsy</Text>
              </HStack>
            )}
          </DrawerHeader>
          <DrawerBody p={4}>
            {/* Search in mobile menu */}
            <InputGroup size="md" mb={6} mt={2}>
              <InputLeftElement pointerEvents="none" h="44px">
                <FiSearch color="rgba(0, 0, 0, 0.4)" />
              </InputLeftElement>
              <Input 
                placeholder="Search..." 
                borderRadius="12px"
                border="1px solid"
                borderColor="rgba(0, 0, 0, 0.1)"
                bg="rgba(0, 0, 0, 0.02)"
                h="44px"
                fontSize="14px"
                _focus={{
                  borderColor: '#007AFF',
                  boxShadow: '0 0 0 3px rgba(0, 122, 255, 0.1)',
                  bg: 'white'
                }}
                _placeholder={{
                  color: 'rgba(0, 0, 0, 0.4)'
                }}
              />
            </InputGroup>
            
            <VStack align="start" spacing={2}>
              {/* Navigation Items */}
              {NAV_ITEMS.map((navItem) => (
                <ChakraLink
                  key={navItem.label}
                  as={RouterLink}
                  to={navItem.href ?? '#'}
                  w="full"
                  p={3}
                  borderRadius="12px"
                  fontWeight={navItem.isSpecial ? "600" : "500"}
                  fontSize="16px"
                  fontFamily="system-ui, -apple-system, sans-serif"
                  color={navItem.isSpecial ? 'white' : (isActive(navItem.href) ? 'white' : 'black')}
                  bg={
                    navItem.isSpecial ? 'linear-gradient(135deg, #007AFF 0%, #5856D6 100%)' : 
                    (isActive(navItem.href) ? 'black' : 'transparent')
                  }
                  _hover={{
                    textDecoration: 'none',
                    bg: navItem.isSpecial ? 'linear-gradient(135deg, #0056CC 0%, #4A47B8 100%)' : 
                        (isActive(navItem.href) ? 'black' : 'rgba(0, 0, 0, 0.04)'),
                    transform: 'scale(1.01)'
                  }}
                  onClick={onClose}
                  display="flex"
                  alignItems="center"
                  position="relative"
                  transition="all 0.2s ease"
                >
                  <Icon as={navItem.icon} mr={3} boxSize={5} opacity={0.9} />
                  {navItem.label}
                  {navItem.isSpecial && (
                    <Box
                      position="absolute"
                      top="8px"
                      right="8px"
                      w="6px"
                      h="6px"
                      bg="#FF9500"
                      borderRadius="full"
                      border="1px solid white"
                    />
                  )}
                </ChakraLink>
              ))}
              
              {/* Auth Section in Mobile Menu */}
              <Box pt={6} w="full" mt={4}>
                <Divider mb={6} borderColor="rgba(0, 0, 0, 0.1)" />
                {currentUser ? (
                  <VStack spacing={3} align="stretch">
                    <Box 
                      p={4} 
                      bg="rgba(0, 0, 0, 0.02)" 
                      borderRadius="12px" 
                      borderWidth="1px" 
                      borderColor="rgba(0, 0, 0, 0.1)"
                    >
                      <HStack>
                        <Avatar 
                          size="md" 
                          name={getUserDisplayName()} 
                          src={getUserAvatarUrl()} 
                          borderRadius="8px"
                        />
                        <VStack align="start" spacing={0}>
                          <Text fontWeight="600" fontSize="16px" color="black">
                            {getUserDisplayName()}
                          </Text>
                          <Text fontSize="14px" color="rgba(0, 0, 0, 0.6)">
                            Profile & Settings
                          </Text>
                        </VStack>
                      </HStack>
                    </Box>
                    
                    <Button 
                      as={RouterLink} 
                      to="/profile" 
                      w="full" 
                      h="44px"
                      variant="outline" 
                      leftIcon={<FiUser />}
                      justifyContent="flex-start"
                      borderColor="rgba(0, 0, 0, 0.1)"
                      borderRadius="12px"
                      fontSize="16px"
                      fontWeight="500"
                      color="black"
                      _hover={{ bg: "rgba(0, 0, 0, 0.04)" }}
                      onClick={onClose}
                    >
                      My Profile
                    </Button>
                    
                    <Button 
                      onClick={() => {
                        handleLogout();
                        onClose();
                      }} 
                      w="full" 
                      h="44px"
                      leftIcon={<FiLogOut />}
                      justifyContent="flex-start"
                      color="#FF3B30"
                      bg="transparent"
                      variant="ghost"
                      borderRadius="12px"
                      fontSize="16px"
                      fontWeight="500"
                      _hover={{ bg: "rgba(255, 59, 48, 0.04)" }}
                    >
                      Sign Out
                    </Button>
                  </VStack>
                ) : (
                  <VStack spacing={3} align="stretch">
                    <Button 
                      as={RouterLink} 
                      to="/auth/login" 
                      w="full" 
                      h="44px"
                      variant="outline" 
                      borderColor="rgba(0, 0, 0, 0.1)"
                      borderRadius="12px"
                      fontSize="16px"
                      fontWeight="500"
                      color="black"
                      _hover={{ bg: "rgba(0, 0, 0, 0.04)" }}
                      fontFamily="system-ui, -apple-system, sans-serif"
                      onClick={onClose}
                    >
                      Sign In
                    </Button>
                    <Button 
                      as={RouterLink} 
                      to="/auth/signup" 
                      w="full" 
                      h="44px"
                      bg="black"
                      color="white"
                      borderRadius="12px"
                      fontSize="16px"
                      fontWeight="600"
                      _hover={{ bg: "rgba(0, 0, 0, 0.8)" }}
                      fontFamily="system-ui, -apple-system, sans-serif"
                      onClick={onClose}
                    >
                      Sign Up
                    </Button>
                  </VStack>
                )}
              </Box>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
};

interface NavItem {
  label: string;
  href?: string;
  icon: React.ComponentType;
  isSpecial?: boolean;
}

const NAV_ITEMS: Array<NavItem> = [
  {
    label: 'Bounties',
    href: '/',
    icon: FiBriefcase,
  },
  {
    label: 'Projects',
    href: '/projects',
    icon: FiCode,
  },
  {
    label: 'Grants',
    href: '/grants',
    icon: FiGift,
  },
  {
    label: 'Hackathons',
    href: '/hackathons',
    icon: FiCalendar,
  },
  {
    label: 'Gigless',
    href: '/giggless-gamble',
    icon: FiDollarSign,
    isSpecial: true,
  },
];

export default Header; 