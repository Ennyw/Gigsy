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

  // Listen for scroll to add shadow effect when page is scrolled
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
      bg="white" 
      borderBottom="1px solid"
      borderColor={scrolled ? "gray.200" : "gray.100"}
      boxShadow={scrolled ? "0 4px 20px -5px rgba(0,0,0,0.1), 0 2px 10px -5px rgba(0,0,0,0.05)" : "none"}
      width="100%"
      transition="all 0.3s ease"
      backdropFilter={scrolled ? "blur(8px)" : "none"}
      bgGradient="linear(to-r, white, gray.50, white)"
    >
      <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
        <Flex 
          h="70px" 
          align="center"
          justify="space-between"
        >
          {/* Logo */}
          <Flex align="center" flex="1" justify="flex-start">
            <ChakraLink as={RouterLink} to="/" _hover={{ textDecoration: 'none' }}>
              <Flex align="center">
                <Box 
                  bg="black" 
                  color="white" 
                  borderRadius="lg" 
                  p={2} 
                  mr={3}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  boxShadow="0 4px 10px rgba(0,0,0,0.2)"
                  transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                  _hover={{
                    transform: "translateY(-2px) scale(1.05)",
                    boxShadow: "0 6px 15px rgba(0,0,0,0.2)"
                  }}
                >
                  <Icon as={FiLayers} boxSize={5} />
                </Box>
                <Heading 
                  as="h1" 
                  fontSize="xl"
                  fontWeight="800"
                  color="black"
                  letterSpacing="-0.02em"
                  bgGradient="linear(to-r, black, gray.700)"
                  bgClip="text"
                  transition="all 0.3s ease"
                  _hover={{
                    bgGradient: "linear(to-r, black, accent.500)",
                    letterSpacing: "-0.03em"
                  }}
                >
                  Gigsy
                </Heading>
              </Flex>
            </ChakraLink>
          </Flex>

          {/* Desktop Navigation - Centered */}
          <Flex justify="center" flex="2" display={{ base: 'none', md: 'flex' }}>
            <HStack 
              spacing={10}
              justify="center"
              h="100%"
              mx="auto"
            >
              {NAV_ITEMS.map((navItem) => (
                <Box
                  key={navItem.label}
                  position="relative"
                  h="100%"
                  display="flex"
                  alignItems="center"
                >
                  <ChakraLink
                    as={RouterLink}
                    to={navItem.href ?? '#'}
                    fontSize="sm"
                    fontWeight="600"
                    fontFamily="Poppins"
                    color={isActive(navItem.href) ? 'black' : 'gray.600'}
                    transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                    position="relative"
                    px={2}
                    py={1}
                    _hover={{
                      textDecoration: 'none',
                      color: 'black',
                      transform: 'translateY(-1px)',
                    }}
                    display="flex"
                    alignItems="center"
                  >
                    <Icon 
                      as={navItem.icon} 
                      mr={2} 
                      boxSize={4}
                      color={isActive(navItem.href) ? 'black' : 'gray.500'}
                      transition="all 0.3s"
                      _groupHover={{ transform: 'scale(1.1)' }}
                    />
                    {navItem.label}
                  </ChakraLink>
                  {/* Active indicator */}
                  <Box
                    position="absolute"
                    height="2px"
                    bg="black"
                    bottom="0"
                    left="0"
                    right="0"
                    opacity={isActive(navItem.href) ? 1 : 0}
                    transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                    transform={isActive(navItem.href) ? 'scaleX(1)' : 'scaleX(0)'}
                    transformOrigin="center"
                    borderRadius="full"
                  />
                </Box>
              ))}
            </HStack>
          </Flex>

          {/* Right Side - Auth & Action Buttons */}
          <HStack spacing={4} flex="1" justify="flex-end">
            {/* Search */}
            <Popover placement="bottom-end">
              <PopoverTrigger>
                <IconButton
                  aria-label="Search"
                  icon={<FiSearch />}
                  variant="ghost"
                  size="sm"
                  colorScheme="gray"
                  _hover={{ bg: 'gray.100' }}
                  borderRadius="full"
                  display={{ base: 'none', md: 'flex' }}
                />
              </PopoverTrigger>
              <PopoverContent 
                w="300px" 
                p={2} 
                borderRadius="xl" 
                boxShadow="xl" 
                border="1px solid" 
                borderColor="gray.200"
              >
                <PopoverArrow />
                <PopoverBody p={1}>
                  <InputGroup size="md">
                    <InputLeftElement pointerEvents="none">
                      <FiSearch color="gray.400" />
                    </InputLeftElement>
                    <Input 
                      placeholder="Search for opportunities..." 
                      borderRadius="md"
                      variant="filled"
                      _focus={{
                        borderColor: 'black',
                        boxShadow: '0 0 0 1px black',
                        bg: 'white'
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
                    as={Button}
                    size="sm"
                    colorScheme="black"
                    bg="black"
                    color="white"
                    leftIcon={<FiPlus />}
                    _hover={{ 
                      bg: 'gray.800',
                      transform: "translateY(-1px)",
                      boxShadow: "sm"
                    }}
                    _active={{ bg: 'black' }}
                    transition="all 0.2s"
                    fontWeight="600"
                    display={{ base: 'none', md: 'flex' }}
                    borderRadius="md"
                  >
                    Create
                  </MenuButton>
                </Tooltip>
                <MenuList
                  zIndex={1001}
                  bg="white"
                  borderWidth="1px"
                  borderColor="gray.200"
                  boxShadow="xl"
                  p={2}
                  borderRadius="xl"
                  minWidth="200px"
                >
                  <MenuItem
                    as={RouterLink}
                    to="/post-bounty"
                    icon={<FiBriefcase />}
                    fontWeight="500"
                    color="gray.700"
                    bg="white"
                    borderRadius="md"
                    p={3}
                    mb={1}
                    _hover={{ bg: 'gray.50', color: 'black' }}
                    transition="all 0.2s"
                  >
                    Post a Bounty
                  </MenuItem>
                  <MenuItem
                    as={RouterLink}
                    to="/post-project"
                    icon={<FiCode />}
                    fontWeight="500"
                    color="gray.700"
                    bg="white"
                    borderRadius="md"
                    p={3}
                    mb={1}
                    _hover={{ bg: 'gray.50', color: 'black' }}
                    transition="all 0.2s"
                  >
                    Post a Project
                  </MenuItem>
                  <MenuItem
                    as={RouterLink}
                    to="/post-grant"
                    icon={<FiDollarSign />}
                    fontWeight="500"
                    color="gray.700"
                    bg="white"
                    borderRadius="md"
                    p={3}
                    mb={1}
                    _hover={{ bg: 'gray.50', color: 'black' }}
                    transition="all 0.2s"
                  >
                    Post a Grant
                  </MenuItem>
                  <MenuItem
                    as={RouterLink}
                    to="/post-hackathon"
                    icon={<FiCalendar />}
                    fontWeight="500"
                    color="gray.700"
                    bg="white"
                    borderRadius="md"
                    p={3}
                    _hover={{ bg: 'gray.50', color: 'black' }}
                    transition="all 0.2s"
                  >
                    Post a Hackathon
                  </MenuItem>
                </MenuList>
              </Menu>
            )}
            
            {/* Authenticated user: Show Profile Menu */}
            {currentUser ? (
              <>
                {/* Wallet Connect Button - Icon Only */}
                <Popover
                  isOpen={isWalletMenuOpen}
                  onClose={() => setIsWalletMenuOpen(false)}
                  placement="bottom-end"
                  closeOnBlur={true}
                  gutter={2}
                >
                  <PopoverTrigger>
                    <IconButton
                      aria-label="Wallet"
                      icon={wallet ? 
                        <Image src={wallet.icon} boxSize="20px" alt={wallet.name} /> : 
                        <FiCreditCard color="black" />
                      }
                      onClick={() => setIsWalletMenuOpen(!isWalletMenuOpen)}
                      size="sm"
                      colorScheme={wallet ? "green" : "gray"}
                      variant={wallet ? "solid" : "ghost"}
                      borderRadius="md"
                      display={{ base: 'none', md: 'flex' }}
                      _hover={{ 
                        transform: "translateY(-1px)", 
                        bg: wallet ? undefined : 'gray.100'
                      }}
                    />
                  </PopoverTrigger>
                  <PopoverContent
                    zIndex={1001}
                    bg="white"
                    borderWidth="1px"
                    borderColor="gray.200"
                    boxShadow="xl"
                    p={2}
                    borderRadius="xl"
                    minWidth="220px"
                  >
                    <PopoverArrow />
                    <PopoverBody p={2}>
                      {wallet ? (
                        <>
                          <Box p={3} borderRadius="md" bg="gray.50" mb={2}>
                            <HStack mb={2}>
                              <Image src={wallet.icon} boxSize="24px" alt={wallet.name} />
                              <Text fontWeight="bold" color="black">{wallet.name}</Text>
                              <Badge colorScheme="green" ml="auto">Connected</Badge>
                            </HStack>
                            <Text fontSize="xs" color="gray.600" isTruncated>
                              {walletAddress}
                            </Text>
                          </Box>
                          
                          {/* Wallet Balance */}
                          <Box p={3} borderRadius="md" bg="gray.50" mb={2}>
                            <HStack justify="space-between">
                              <Text fontSize="sm" fontWeight="medium" color="gray.700">Balance:</Text>
                              <HStack>
                                <Text fontSize="sm" fontWeight="bold" color="black">
                                  {formatAda(walletBalance)}
                                </Text>
                                <IconButton
                                  aria-label="Refresh balance"
                                  icon={<FiRefreshCw />}
                                  size="xs"
                                  variant="ghost"
                                  isLoading={isRefreshingBalance}
                                  onClick={handleRefreshBalance}
                                  color="black"
                                />
                              </HStack>
                            </HStack>
                          </Box>
                          
                          <Button
                            leftIcon={<FiUser />}
                            as={RouterLink}
                            to="/profile"
                            fontWeight="500"
                            color="gray.700"
                            bg="white"
                            borderRadius="md"
                            p={3}
                            mb={2}
                            _hover={{ bg: 'gray.50', color: 'black' }}
                            transition="all 0.2s"
                            w="full"
                            variant="ghost"
                            justifyContent="flex-start"
                            size="sm"
                            onClick={() => setIsWalletMenuOpen(false)}
                          >
                            Wallet Details
                          </Button>
                          <Divider my={1} />
                          <Button
                            onClick={() => {
                              handleDisconnectWallet();
                              setIsWalletMenuOpen(false);
                            }}
                            fontWeight="500"
                            color="red.600"
                            bg="white"
                            borderRadius="md"
                            p={3}
                            _hover={{ bg: 'red.50' }}
                            transition="all 0.2s"
                            w="full"
                            variant="ghost"
                            justifyContent="flex-start"
                            size="sm"
                            mt={1}
                          >
                            Disconnect Wallet
                          </Button>
                        </>
                      ) : (
                        <>
                          <Text p={2} fontSize="sm" fontWeight="medium" color="gray.600">
                            Select a wallet to connect:
                          </Text>
                          {installedWallets.length === 0 ? (
                            <Text p={2} fontSize="sm" color="gray.500">
                              No compatible wallets found. Please install a Cardano wallet.
                            </Text>
                          ) : (
                            <VStack spacing={1} align="stretch">
                              {installedWallets.map((walletOption) => (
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
                                      boxSize="24px"
                                    />
                                  }
                                  fontWeight="500"
                                  color="gray.700"
                                  bg="white"
                                  borderRadius="md"
                                  p={2}
                                  _hover={{ bg: 'gray.50', color: 'black' }}
                                  transition="all 0.2s"
                                  size="md"
                                  variant="ghost"
                                  justifyContent="flex-start"
                                >
                                  {walletOption.displayName}
                                </Button>
                              ))}
                            </VStack>
                          )}
                        </>
                      )}
                    </PopoverBody>
                  </PopoverContent>
                </Popover>

                <Menu>
                  <MenuButton
                    as={Button}
                    variant="outline"
                    size="sm"
                    rounded="md"
                    px={3}
                    py={1.5}
                    rightIcon={<ChevronDownIcon color="black" />}
                    borderColor="gray.200"
                    _hover={{ 
                      bg: 'gray.50',
                      borderColor: 'gray.300'
                    }}
                    _active={{ bg: 'gray.50' }}
                    transition="all 0.2s"
                  >
                    {loading || profileLoading ? (
                      <ProfileLoadingStatus />
                    ) : (
                      <HStack spacing={2}>
                        <Avatar 
                          size="xs" 
                          name={getUserDisplayName() || "User"} 
                          src={getUserAvatarUrl()} 
                          borderRadius="full"
                          boxShadow="0 0 0 2px white"
                        />
                        <Text 
                          fontWeight="500" 
                          fontSize="sm" 
                          display={{ base: 'none', md: 'block' }}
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
                    borderColor="gray.200" 
                    boxShadow="xl"
                    p={2}
                    borderRadius="xl"
                    minWidth="200px"
                  >
                    <MenuItem 
                      icon={<FiUser />} 
                      as={RouterLink} 
                      to="/profile"
                      color="gray.700"
                      bg="white"
                      fontWeight="500"
                      borderRadius="md"
                      p={3}
                      mb={1}
                      _hover={{ bg: 'gray.50', color: 'black' }}
                      transition="all 0.2s"
                    >
                      My Profile
                    </MenuItem>
                    <MenuItem 
                      icon={<FiBriefcase />} 
                      as={RouterLink} 
                      to="/my-jobs"
                      color="gray.700"
                      bg="white"
                      fontWeight="500"
                      borderRadius="md"
                      p={3}
                      _hover={{ bg: 'gray.50', color: 'black' }}
                      transition="all 0.2s"
                    >
                      My Jobs
                    </MenuItem>
                    <MenuDivider my={2} />
                    <MenuItem 
                      icon={<FiLogOut />} 
                      onClick={handleLogout}
                      color="gray.700"
                      bg="white"
                      fontWeight="500"
                      borderRadius="md"
                      p={3}
                      _hover={{ bg: 'red.50', color: 'red.600' }}
                      transition="all 0.2s"
                    >
                      Log Out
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
                  fontWeight="600"
                  fontFamily="Poppins"
                  color="gray.700"
                  display={{ base: 'none', md: 'inline-flex' }}
                  _hover={{
                    color: 'black',
                    bg: 'gray.50'
                  }}
                  transition="all 0.2s"
                  borderRadius="md"
                >
                  Login
                </Button>
                
                {/* Sign Up Button */}
                <Button
                  as={RouterLink}
                  to="/auth/signup"
                  size="sm"
                  bg="black"
                  color="white"
                  _hover={{
                    bg: "gray.800",
                    transform: 'translateY(-2px)',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                  }}
                  fontWeight="600"
                  transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                  display={{ base: 'none', md: 'flex' }}
                >
                  Sign Up
                </Button>
              </>
            )}

            {/* Mobile menu button */}
            <IconButton
              display={{ base: 'flex', md: 'none' }}
              onClick={onOpen}
              icon={<HamburgerIcon />}
              variant="ghost"
              aria-label="Open Menu"
              size="sm"
              _hover={{ bg: 'gray.50' }}
              borderRadius="md"
            />
          </HStack>
        </Flex>
      </Container>

      {/* Mobile Drawer */}
      <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="xs">
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton color="black" />
          <DrawerHeader borderBottomWidth="1px" bg="gray.50">
            {currentUser && (loading || profileLoading) ? (
              <ProfileLoadingStatus />
            ) : (
              <Flex align="center">
                <Box 
                  bg="black" 
                  color="white" 
                  borderRadius="md" 
                  p={1.5} 
                  mr={3}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Icon as={FiLayers} boxSize={4} />
                </Box>
                <Text fontWeight="bold" fontSize="lg" letterSpacing="-0.02em">Gigsy</Text>
              </Flex>
            )}
          </DrawerHeader>
          <DrawerBody p={4}>
            {/* Search in mobile menu */}
            <InputGroup size="md" mb={6} mt={2}>
              <InputLeftElement pointerEvents="none">
                <FiSearch color="gray.400" />
              </InputLeftElement>
              <Input 
                placeholder="Search..." 
                borderRadius="md"
                variant="filled"
                bg="gray.100"
                _focus={{
                  borderColor: 'black',
                  boxShadow: '0 0 0 1px black',
                  bg: 'white'
                }}
              />
            </InputGroup>
            
            <VStack align="start" spacing={1}>
              {/* Navigation Items */}
              {NAV_ITEMS.map((navItem) => (
                <ChakraLink
                  key={navItem.label}
                  as={RouterLink}
                  to={navItem.href ?? '#'}
                  w="full"
                  p={3}
                  rounded="md"
                  fontWeight="600"
                  fontFamily="Poppins"
                  color={isActive(navItem.href) ? 'black' : 'gray.700'}
                  bg={isActive(navItem.href) ? 'gray.100' : 'transparent'}
                  _hover={{
                    textDecoration: 'none',
                    bg: 'gray.50',
                    color: 'black'
                  }}
                  onClick={onClose}
                  display="flex"
                  alignItems="center"
                >
                  <Icon as={navItem.icon} mr={3} boxSize={5} color={isActive(navItem.href) ? 'black' : 'gray.500'} />
                  {navItem.label}
                </ChakraLink>
              ))}
              
              {/* Wallet Connect in Mobile Menu - Only for logged in users */}
              {currentUser && (
                <Box w="full" mt={4} mb={2}>
                  <Text fontWeight="600" fontSize="xs" color="gray.500" mb={2} textTransform="uppercase" letterSpacing="wider" px={3}>
                    Cardano Wallet
                  </Text>
                  {wallet ? (
                    <Box p={3} borderRadius="md" bg="gray.50" borderWidth="1px" borderColor="gray.200">
                      <HStack mb={2}>
                        <Image src={wallet.icon} boxSize="24px" alt={wallet.name} />
                        <Text fontWeight="bold" color="black">{wallet.name}</Text>
                        <Badge colorScheme="green" ml="auto">Connected</Badge>
                      </HStack>
                      <Text fontSize="xs" color="gray.600" isTruncated mb={2}>
                        {walletAddress}
                      </Text>
                      <Button
                        size="sm"
                        width="full"
                        onClick={handleDisconnectWallet}
                        colorScheme="red"
                        variant="outline"
                        mt={2}
                      >
                        Disconnect Wallet
                      </Button>
                    </Box>
                  ) : (
                    <VStack spacing={2}>
                      <Text fontSize="sm" color="gray.600" px={3}>
                        Connect your Cardano wallet to access premium features
                      </Text>
                      {installedWallets.map((walletOption) => (
                        <Button
                          key={walletOption.name}
                          leftIcon={
                            <Image src={walletOption.icon} boxSize="20px" alt={walletOption.displayName} />
                          }
                          onClick={() => {
                            handleConnectWallet(walletOption.name);
                            onClose();
                          }}
                          size="sm"
                          width="full"
                          variant="outline"
                          justifyContent="flex-start"
                          borderColor="gray.300"
                        >
                          Connect {walletOption.displayName}
                        </Button>
                      ))}
                    </VStack>
                  )}
                </Box>
              )}
              
              {/* Create Section in Mobile Menu - Only for logged in users */}
              {currentUser && (
                <Box w="full" mt={6} mb={2}>
                  <Text fontWeight="600" fontSize="xs" color="gray.500" mb={2} textTransform="uppercase" letterSpacing="wider" px={3}>
                    Create Content
                  </Text>
                  <VStack spacing={1} align="stretch">
                    <Button
                      as={RouterLink}
                      to="/post-bounty"
                      leftIcon={<FiBriefcase />}
                      justifyContent="flex-start"
                      variant="ghost"
                      size="sm"
                      fontWeight="500"
                      onClick={onClose}
                      p={3}
                      color="gray.700"
                      _hover={{ bg: 'gray.50', color: 'black' }}
                    >
                      Post a Bounty
                    </Button>
                    <Button
                      as={RouterLink}
                      to="/post-project"
                      leftIcon={<FiCode />}
                      justifyContent="flex-start"
                      variant="ghost"
                      size="sm"
                      fontWeight="500"
                      onClick={onClose}
                      p={3}
                      color="gray.700"
                      _hover={{ bg: 'gray.50', color: 'black' }}
                    >
                      Post a Project
                    </Button>
                    <Button
                      as={RouterLink}
                      to="/post-grant"
                      leftIcon={<FiDollarSign />}
                      justifyContent="flex-start"
                      variant="ghost"
                      size="sm"
                      fontWeight="500"
                      onClick={onClose}
                      p={3}
                      color="gray.700"
                      _hover={{ bg: 'gray.50', color: 'black' }}
                    >
                      Post a Grant
                    </Button>
                    <Button
                      as={RouterLink}
                      to="/post-hackathon"
                      leftIcon={<FiCalendar />}
                      justifyContent="flex-start"
                      variant="ghost"
                      size="sm"
                      fontWeight="500"
                      onClick={onClose}
                      p={3}
                      color="gray.700"
                      _hover={{ bg: 'gray.50', color: 'black' }}
                    >
                      Post a Hackathon
                    </Button>
                  </VStack>
                </Box>
              )}
              
              {/* Auth Section in Mobile Menu */}
              <Box pt={6} w="full" mt={2}>
                <Divider mb={6} />
                {currentUser ? (
                  <VStack spacing={3} align="stretch">
                    <Flex 
                      align="center" 
                      mb={2} 
                      p={3} 
                      bg="gray.50" 
                      borderRadius="md" 
                      borderWidth="1px" 
                      borderColor="gray.200"
                    >
                      <Avatar 
                        size="sm" 
                        name={getUserDisplayName()} 
                        src={getUserAvatarUrl()} 
                        mr={3}
                      />
                      <VStack align="start" spacing={0}>
                        <Text fontWeight="600" fontSize="sm" color="black">
                          {getUserDisplayName()}
                        </Text>
                        <Text fontSize="xs" color="gray.500">
                          Profile & Settings
                        </Text>
                      </VStack>
                    </Flex>
                    
                    <Button 
                      as={RouterLink} 
                      to="/profile" 
                      w="full" 
                      variant="outline" 
                      leftIcon={<FiUser />}
                      justifyContent="flex-start"
                      borderColor="gray.200"
                      color="black"
                      _hover={{ bg: "gray.50" }}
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
                      leftIcon={<FiLogOut />}
                      justifyContent="flex-start"
                      color="red.600"
                      bg="transparent"
                      variant="ghost"
                      _hover={{ bg: "red.50" }}
                    >
                      Log Out
                    </Button>
                  </VStack>
                ) : (
                  <VStack spacing={3} align="stretch">
                    <Button 
                      as={RouterLink} 
                      to="/auth/login" 
                      w="full" 
                      variant="outline" 
                      borderColor="gray.300"
                      color="black"
                      _hover={{ bg: "gray.50" }}
                      fontWeight="600"
                      fontFamily="Poppins"
                      onClick={onClose}
                    >
                      Login
                    </Button>
                    <Button 
                      as={RouterLink} 
                      to="/auth/signup" 
                      w="full" 
                      bg="black"
                      color="white"
                      _hover={{ bg: "gray.800" }}
                      fontWeight="600"
                      fontFamily="Poppins"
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
    label: 'Bounty Contract',
    href: '/bounty-contract-test',
    icon: FiDollarSign,
  },
];

export default Header; 