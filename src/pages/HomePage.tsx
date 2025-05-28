import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  Container,
  Flex,
  Grid,
  Heading,
  Image,
  SimpleGrid,
  Stack,
  Text,
  HStack,
  VStack,
  Badge,
  Avatar,
  Link,
  Input,
  InputGroup,
  InputLeftElement,
  Tag,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  useColorModeValue,
  Icon,
  Tooltip,
  useClipboard,
  IconButton,
  Center,
  Divider,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { Link as RouterLink } from 'react-router-dom';
import {
  FiSearch,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiCalendar,
  FiUsers,
  FiExternalLink,
  FiStar,
  FiAward,
  FiTrendingUp,
  FiFilter,
  FiHeadphones,
  FiGithub,
  FiCornerDownRight,
  FiCopy,
  FiCheckCircle,
  FiLayers,
  FiBriefcase,
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';
import { getBounties, Bounty as DBBounty } from '../supabase/content';
import { getHackathons, Hackathon as DBHackathon } from '../supabase/content';
import AdaPrice from '../components/AdaPrice';

// Color Swatch Component
interface ColorSwatchProps {
  name: string;
  colors: string[];
}

const ColorSwatch = ({ name, colors }: ColorSwatchProps) => {
  return (
    <Box>
      <Text fontWeight="bold" mb={2}>{name}</Text>
      <VStack spacing={1} align="stretch">
        {colors.map((color, index) => (
          <ColorSwatchItem key={color} color={color} />
        ))}
      </VStack>
    </Box>
  );
};

interface ColorSwatchItemProps {
  color: string;
}

const ColorSwatchItem = ({ color }: ColorSwatchItemProps) => {
  const { hasCopied, onCopy } = useClipboard(color);
  
  return (
    <Tooltip 
      label={hasCopied ? "Copied!" : "Click to copy"} 
      placement="top"
      hasArrow
    >
      <Flex
        bg={color}
        h="32px"
        align="center"
        justify="space-between"
        px={2}
        borderRadius="md"
        cursor="pointer"
        onClick={onCopy}
        _hover={{
          transform: 'scale(1.05)',
        }}
        transition="transform 0.2s"
      >
        <Text 
          fontSize="xs" 
          fontWeight="medium"
          color={color.includes('.50') || color.includes('.100') || color.includes('.200') ? 'gray.800' : 'white'}
        >
          {color.split('.')[1]}
        </Text>
        <Icon 
          as={hasCopied ? FiCheckCircle : FiCopy} 
          opacity={0.7}
          color={color.includes('.50') || color.includes('.100') || color.includes('.200') ? 'gray.800' : 'white'}
        />
      </Flex>
    </Tooltip>
  );
};

// Type definitions
interface Bounty {
  id: string;
  title: string;
  company: string;
  logo: string;
  location: string;
  type: string;
  tags: string[];
  payment: string;
  paymentAmount: number;
  deadline: string;
  description: string;
  difficulty: string;
  featured?: boolean;
  profiles?: {
    avatar_url?: string;
    username?: string;
    full_name?: string;
  };
}

interface Hackathon {
  id: string;
  title: string;
  organizer: string;
  logo: string;
  startDate: string;
  endDate: string;
  location: string;
  prizes: string;
  tags: string[];
  participants: string;
  description: string;
  featured?: boolean;
  link: string;
  profiles?: {
    avatar_url?: string;
    username?: string;
    full_name?: string;
  };
}

// Filter tags for quick filtering
const filterTags = [
  'All Bounties',
  'Smart Contract',
  'Frontend',
  'Backend',
  'Design',
  'Security',
  'Documentation',
];

const HomePage = () => {
  const [loading, setLoading] = useState(false);
  const [copyButtonText, setCopyButtonText] = useState('Copy');
  const { onCopy } = useClipboard("https://gigsyoncardano.com");
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All Bounties');
  const [currentHeroImage, setCurrentHeroImage] = useState('/Hero.png');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const slideshowInterval = useRef<NodeJS.Timeout | null>(null);
  const [dbBounties, setDbBounties] = useState<Bounty[]>([]);
  const [dbHackathons, setDbHackathons] = useState<Hackathon[]>([]);
  
  // Hero images
  const heroImages = ['/Hero.png', '/Hero-2.png'];
  const slideTransitionTime = 0.8; // Animation duration in seconds

  // Animation keyframes
  const slideIn = keyframes`
    0% { transform: translateX(100%) scale(1.1); opacity: 0; }
    100% { transform: translateX(0) scale(1); opacity: 1; }
  `;

  const slideOut = keyframes`
    0% { transform: translateX(0) scale(1); opacity: 1; }
    100% { transform: translateX(-100%) scale(0.9); opacity: 0; }
  `;

  const fadeIn = keyframes`
    0% { opacity: 0; }
    100% { opacity: 1; }
  `;

  const zoomOut = keyframes`
    0% { transform: scale(1.1); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
  `;

  // Add useEffect to fetch bounties from database
  useEffect(() => {
    const fetchBounties = async () => {
      setLoading(true);
      try {
        const fetchedBounties = await getBounties({ status: 'open' });
        
        console.log('Fetched bounties from Supabase:', fetchedBounties);
        
        if (!fetchedBounties || fetchedBounties.length === 0) {
          setDbBounties([]);
          setLoading(false);
          return;
        }
        
        // Convert DB bounties to UI bounty format
        const formattedBounties: Bounty[] = fetchedBounties.map(bounty => {
          // Debug the structure of each bounty
          console.log('Processing bounty:', bounty);
          
          return {
            id: bounty.id,
            title: bounty.title,
            company: bounty.company,
            logo: bounty.logo || 'https://placehold.co/40x40',
            location: bounty.location || 'Remote',
            type: 'Smart Contract', // Force type to ensure visibility
            tags: bounty.skills || [],
            payment: bounty.payment_amount 
              ? `${bounty.payment_amount} ADA` 
              : bounty.payment || 'Negotiable',
            paymentAmount: bounty.payment_amount || 0,
            deadline: bounty.deadline || 'Ongoing',
            description: bounty.description,
            difficulty: 'Intermediate', // Default value since DB doesn't have this
            featured: bounty.featured || false, // Use the actual featured value from the database
            profiles: bounty.profiles
          };
        });
        
        console.log('Formatted bounties:', formattedBounties);
        setDbBounties(formattedBounties);
      } catch (error) {
        console.error('Error fetching bounties:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBounties();
  }, []);

  // Add useEffect to fetch hackathons from database
  useEffect(() => {
    const fetchHackathons = async () => {
      try {
        const fetchedHackathons = await getHackathons({ status: 'upcoming' });
        
        console.log('Fetched hackathons from Supabase:', fetchedHackathons);
        
        if (!fetchedHackathons || fetchedHackathons.length === 0) {
          setDbHackathons([]);
          return;
        }
        
        // Convert DB hackathons to UI hackathon format
        const formattedHackathons: Hackathon[] = fetchedHackathons.map(hackathon => {
          return {
            id: hackathon.id,
            title: hackathon.title,
            organizer: hackathon.organizer,
            logo: hackathon.logo || 'https://placehold.co/40x40',
            startDate: hackathon.start_date,
            endDate: hackathon.end_date,
            location: hackathon.location || 'Virtual',
            prizes: hackathon.prize || 'TBA',
            tags: hackathon.tracks || [],
            participants: hackathon.participants?.toString() || '0',
            description: hackathon.description,
            featured: hackathon.featured,
            link: hackathon.registration_url || hackathon.website || '',
            profiles: hackathon.profiles
          };
        });
        
        console.log('Formatted hackathons:', formattedHackathons);
        setDbHackathons(formattedHackathons);
      } catch (error) {
        console.error('Error fetching hackathons:', error);
      }
    };

    fetchHackathons();
  }, []);

  // Function to handle manual image change
  const changeImage = (index: number) => {
    // Only change if selecting a different index
    if (index !== currentImageIndex) {
      setCurrentImageIndex(index);
      setCurrentHeroImage(heroImages[index]);
      
      // Reset the interval timer when manually changing
      if (slideshowInterval.current) {
        clearInterval(slideshowInterval.current);
      }
      
      // Restart the interval
      slideshowInterval.current = setInterval(() => {
        setCurrentImageIndex(prev => {
          const newIndex = prev === 0 ? 1 : 0;
          setCurrentHeroImage(heroImages[newIndex]);
          return newIndex;
        });
      }, 5000);
    }
  };

  // Slideshow effect
  useEffect(() => {
    // Set initial hero image on component mount
    setCurrentHeroImage(heroImages[0]);
    setCurrentImageIndex(0);
    
    // Start the slideshow interval
    slideshowInterval.current = setInterval(() => {
      setCurrentImageIndex(prev => {
        const newIndex = prev === 0 ? 1 : 0;
        setCurrentHeroImage(heroImages[newIndex]);
        return newIndex;
      });
    }, 5000); // Change image every 5 seconds

    // Cleanup interval on component unmount
    return () => {
      if (slideshowInterval.current) {
        clearInterval(slideshowInterval.current);
      }
    };
  }, []);

  // Combine mock bounties and DB bounties
  const allBounties = dbBounties;
  
  // Update the filtered bounties to use the combined list
  const filteredBounties = allBounties.filter(
    bounty => {
      return activeFilter === 'All Bounties' || bounty.type === activeFilter;
    }
  );
  
  // Check if any bounties (mock or database) are featured
  const hasFeaturedBounties = allBounties.some(b => b.featured);

  // Filter to only show featured hackathons
  const featuredHackathons = dbHackathons.filter(h => h.featured);

  return (
    <Box bg="background.secondary" minH="100vh">
      {/* Main Container */}
      <Container maxW="container.xl" py={8}>
        {/* Hero and Stats Section - Floating side by side */}
        <Flex 
          direction={{ base: 'column', lg: 'row' }}
          mb={8}
          gap={{ base: 6, lg: 8 }}
        >
          {/* Hero Image Section */}
          <Box
            flex={{ lg: '1.5' }}
            borderRadius="xl"
            height={{ base: "240px", md: "280px" }}
            minH={{ base: "240px", md: "280px" }}
            maxH={{ base: "240px", md: "280px" }}
            position="relative"
            overflow="hidden"
            boxShadow="0 20px 30px -12px rgba(0, 0, 0, 0.15), 0 18px 20px -15px rgba(0, 0, 0, 0.1)"
            transform="translateZ(0)"
          >
            {/* First hero image */}
            <Box
              position="absolute"
              top={0}
              left={0}
              right={0}
              bottom={0}
              bgImage="url('/Hero.png')"
              bgSize="cover"
              bgPosition="center"
              transition={`transform ${slideTransitionTime}s, opacity ${slideTransitionTime}s`}
              opacity={currentImageIndex === 0 ? 1 : 0}
              transform={currentImageIndex === 0 ? 'translateX(0) scale(1)' : 'translateX(-100%) scale(0.9)'}
              zIndex={1}
            />
            
            {/* Second hero image */}
            <Box
              position="absolute"
              top={0}
              left={0}
              right={0}
              bottom={0}
              bgImage="url('/Hero-2.png')"
              bgSize="cover"
              bgPosition="center"
              transition={`transform ${slideTransitionTime}s, opacity ${slideTransitionTime}s`}
              opacity={currentImageIndex === 1 ? 1 : 0}
              transform={currentImageIndex === 1 ? 'translateX(0) scale(1)' : 'translateX(100%) scale(1.1)'}
              zIndex={1}
            />

            {/* Overlay elements */}
            <Box
              position="absolute"
              top={0}
              left={0}
              right={0}
              bottom={0}
              bgGradient="linear(to-r, rgba(0,0,0,0.5), rgba(0,0,0,0.3))"
              zIndex={2}
            />
            <Box
              position="absolute"
              bottom={0}
              left={0}
              right={0}
              height="70%"
              bgGradient="linear(to-t, rgba(0,0,0,0.6), transparent)"
              zIndex={2}
            />
            <Box
              position="absolute"
              top={0}
              left={0}
              width="full"
              height="full"
              bgImage="url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjZmZmIj48L3JlY3Q+CjxwYXRoIGQ9Ik0wIDVMNSAwWk02IDRMNCA2Wk0tMSAxTDEgLTFaIiBzdHJva2U9IiNmMGYwZjAiIHN0cm9rZS13aWR0aD0iMSI+PC9wYXRoPgo8L3N2Zz4=')"
              opacity={0.3}
              zIndex={2}
            />
            <Flex 
              position="relative" 
              zIndex={3} 
              direction="column" 
              align="center" 
              justify="center" 
              textAlign="center" 
              p={{ base: 4, md: 6 }} 
              height="100%"
              width="100%"
              color="white"
            >
              {/* Slideshow indicators */}
              <HStack 
                position="absolute" 
                bottom="4" 
                spacing={2}
              >
                {heroImages.map((_, index) => (
                  <Box
                    key={index}
                    w="8px"
                    h="8px"
                    borderRadius="full"
                    bg={currentImageIndex === index ? "white" : "rgba(255,255,255,0.4)"}
                    cursor="pointer"
                    onClick={() => changeImage(index)}
                    transition="all 0.2s"
                    _hover={{ transform: "scale(1.2)" }}
                  />
                ))}
              </HStack>
              
              {/* Content for first slide - Hero.png */}
              {currentImageIndex === 0 && (
                <Box height="100%" width="100%" display="flex" flexDirection="column" justifyContent="center" alignItems="center">
                  <Heading 
                    size={{ base: "sm", md: "md" }}
                    mb={2}
                    fontWeight="800"
                    lineHeight="1.05"
                    whiteSpace="nowrap"
                    w="100%"
                    maxW="100%"
                    textAlign="center"
                    bgGradient="linear(to-r, white, gray.200)"
                    bgClip="text"
                    letterSpacing="-0.02em"
                  >
                    Premium Blockchain Opportunities
                  </Heading>
                  <Text
                    fontSize={{ base: "xs", md: "sm" }}
                    mb={4}
                    maxW="550px"
                    fontWeight="400"
                    lineHeight="1.6"
                    textAlign="center"
                    textShadow="0 1px 3px rgba(0,0,0,0.3)"
                  >
                    Participate in bounties or apply to freelance gigs of world-class crypto companies, all with a single profile.
                  </Text>
                  <Flex direction={{ base: "column", sm: "row" }} align="center" justify="center" width="100%">
                    <Button
                      size={{ base: "sm", md: "md" }}
                      bgGradient="linear(to-r, white, gray.100)"
                      color="black"
                      _hover={{
                        bgGradient: "linear(to-r, white, gray.200)",
                        transform: "translateY(-2px)",
                        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)"
                      }}
                      transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                      as={RouterLink}
                      to="/signup"
                      mb={{ base: 4, sm: 0 }}
                      mr={{ base: 0, sm: 4 }}
                      fontSize={{ base: "sm", md: "md" }}
                      fontWeight="600"
                      px={6}
                      borderRadius="xl"
                      boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                    >
                      Sign Up
                    </Button>
                    <Flex 
                      align="center" 
                      bg="rgba(0,0,0,0.2)" 
                      p={2} 
                      pl={3} 
                      borderRadius="full"
                      backdropFilter="blur(10px)"
                    >
                      <HStack spacing="-3" mr={3}>
                        <Avatar size="xs" name="User 1" bg="accent.500" border="2px solid white" />
                        <Avatar size="xs" name="User 2" bg="gray.700" border="2px solid white" />
                        <Avatar size="xs" name="User 3" bg="accent.400" border="2px solid white" />
                      </HStack>
                      <Text color="gray.100" fontWeight="500" fontSize="xs">Growing community</Text>
                    </Flex>
                  </Flex>
                </Box>
              )}

              {/* Content for second slide - Hero-2.png */}
              {currentImageIndex === 1 && (
                <Box height="100%" width="100%" display="flex" flexDirection="column" justifyContent="center" alignItems="center">
                  <Heading 
                    size={{ base: "sm", md: "md" }}
                    mb={2}
                    fontWeight="800"
                    lineHeight="1.05"
                    whiteSpace="nowrap"
                    w="100%"
                    maxW="100%"
                    textAlign="center"
                    bgGradient="linear(to-r, white, gray.200)"
                    bgClip="text"
                    letterSpacing="-0.02em"
                  >
                    Become a Gigsy Partner
                  </Heading>
                  <Text
                    fontSize={{ base: "xs", md: "sm" }}
                    mb={4}
                    maxW="550px"
                    fontWeight="400"
                    lineHeight="1.6"
                    textAlign="center"
                    textShadow="0 1px 3px rgba(0,0,0,0.3)"
                  >
                    Get unlimited bounty posts, featured listings, and priority access to top talent. Grow your project with our partner program.
                  </Text>
                  <Flex direction={{ base: "column", sm: "row" }} align="center" justify="center" width="100%">
                    <Button
                      size={{ base: "sm", md: "md" }}
                      bgGradient="linear(to-r, white, gray.100)"
                      color="black"
                      _hover={{
                        bgGradient: "linear(to-r, white, gray.200)",
                        transform: "translateY(-2px)",
                        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)"
                      }}
                      transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                      as={RouterLink}
                      to="/partners"
                      mb={{ base: 4, sm: 0 }}
                      mr={{ base: 0, sm: 4 }}
                      fontSize={{ base: "sm", md: "md" }}
                      fontWeight="600"
                      px={6}
                      borderRadius="xl"
                      boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                    >
                      Partner With Us
                    </Button>
                    <Flex 
                      align="center" 
                      bg="rgba(0,0,0,0.2)" 
                      p={2} 
                      pl={3} 
                      borderRadius="full"
                      backdropFilter="blur(10px)"
                    >
                      <HStack spacing="-3" mr={3}>
                        <Avatar size="xs" name="Partner 1" bg="accent.600" border="2px solid white" />
                        <Avatar size="xs" name="Partner 2" bg="gray.800" border="2px solid white" />
                        <Avatar size="xs" name="Partner 3" bg="accent.500" border="2px solid white" />
                      </HStack>
                      <Text color="gray.100" fontWeight="500" fontSize="xs">Trusted partners</Text>
                    </Flex>
                  </Flex>
                </Box>
              )}
            </Flex>
          </Box>

          {/* Platform Stats */}
          <Box
            flex={{ lg: '1' }}
            borderRadius="xl"
            p={{ base: 5, md: 6 }}
            display="flex"
            flexDirection="column"
            justifyContent="center"
            position="relative"
            overflow="hidden"
          >
            <Flex 
              direction="column" 
              position="relative" 
              zIndex={1} 
              py={2}
              px={0}
            >  
              <SimpleGrid 
                columns={2} 
                spacing={8} 
                alignItems="center"
                justifyContent="center"
              >
                <StatBox 
                  label="Active Bounties" 
                  value="543" 
                  icon={FiBriefcase} 
                  trend="+12%" 
                  color="black"
                  borderColor="black"
                />
                <StatBox 
                  label="Total Value" 
                  value="$2.4M" 
                  icon={FiDollarSign} 
                  trend="+8%" 
                  color="green.500"
                  borderColor="green.500"
                />
                <StatBox 
                  label="Developers" 
                  value="12.5k" 
                  icon={FiUsers} 
                  trend="+15%" 
                  color="blue.500"
                  borderColor="blue.500"
                />
                <StatBox 
                  label="Projects" 
                  value="230" 
                  icon={FiLayers} 
                  trend="+5%" 
                  color="purple.500"
                  borderColor="purple.500"
                />
              </SimpleGrid>
            </Flex>
          </Box>
        </Flex>
        
        {/* Tabs for Bounties and Hackathons */}
        <Tabs variant="enclosed" colorScheme="gray" mb={8}>
          <TabList mb={4}>
            <Tab 
              fontSize="md" 
              fontWeight="600" 
              fontFamily="Poppins"
              _selected={{ 
                color: 'black', 
                borderColor: 'black', 
                borderBottomColor: 'white' 
              }}
            >
              <Icon as={FiAward} mr={2} />
              Active Bounties
            </Tab>
            <Tab 
              fontSize="md" 
              fontWeight="600"
              fontFamily="Poppins"
              _selected={{ 
                color: 'black', 
                borderColor: 'black', 
                borderBottomColor: 'white' 
              }}
            >
              <Icon as={FiCalendar} mr={2} />
              Upcoming Hackathons
            </Tab>
          </TabList>
          
          <TabPanels>
            {/* Bounties Panel */}
            <TabPanel p={0}>
              {/* Featured Bounties Section */}
              {hasFeaturedBounties && (
                <Box 
                  mb={6} 
                  bg="white" 
                  borderRadius="xl" 
                  p={5} 
                  position="relative" 
                  overflow="hidden"
                  boxShadow="0 10px 30px -5px rgba(0, 0, 0, 0.1)"
                  borderWidth="1px"
                  borderColor="gray.100"
                >
                  {/* Decorative elements */}
                  <Box 
                    position="absolute" 
                    top="-30px" 
                    right="-30px" 
                    width="150px" 
                    height="150px" 
                    bgGradient="linear(to-br, black, transparent)" 
                    opacity="0.03" 
                    borderRadius="full" 
                    transform="rotate(-45deg)"
                  />
                  <Box 
                    position="absolute" 
                    bottom="-40px" 
                    left="-20px" 
                    width="180px" 
                    height="180px" 
                    bgGradient="linear(to-tr, accent.500, transparent)" 
                    opacity="0.04" 
                    borderRadius="full" 
                  />
                  <Box
                    position="absolute"
                    top="50%"
                    right="-10px"
                    width="20px"
                    height="60%"
                    bg="gray.50"
                    transform="translateY(-50%)"
                    borderLeftRadius="full"
                  />
                  
                  {/* Header */}
                  <Flex 
                    mb={4}
                    align="center"
                    justify="space-between"
                    position="relative"
                    zIndex={1}
                  >
                    <HStack 
                      spacing={3}
                      position="relative"
                    >
                      <Box
                        position="relative"
                        bg="black"
                        w="32px"
                        h="32px"
                        borderRadius="md"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        boxShadow="0 2px 6px rgba(0,0,0,0.15)"
                      >
                        <Icon as={FiStar} color="white" boxSize={4} />
                      </Box>
                      <Heading 
                        size="md" 
                        fontWeight="700"
                        letterSpacing="-0.02em"
                        bgGradient="linear(to-r, black, gray.600)"
                        bgClip="text"
                        position="relative"
                        _before={{
                          content: '""',
                          position: 'absolute',
                          bottom: '-4px',
                          left: 0,
                          width: '30px',
                          height: '2px',
                          bg: 'black',
                          borderRadius: 'full'
                        }}
                      >
                        Featured Bounties
                      </Heading>
                    </HStack>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      colorScheme="gray" 
                      fontWeight="600"
                      fontSize="sm"
                      px={3}
                      h="32px"
                      rightIcon={<FiExternalLink size={14} />}
                      as={RouterLink}
                      to="/featured"
                      _hover={{
                        bg: 'gray.50'
                      }}
                    >
                      View all
                    </Button>
                  </Flex>
                  
                  {/* Scrollable container */}
                  <Box 
                    overflowX="auto" 
                    css={{
                      '&::-webkit-scrollbar': {
                        height: '6px',
                      },
                      '&::-webkit-scrollbar-track': {
                        background: 'rgba(0,0,0,0.03)',
                        borderRadius: '4px',
                      },
                      '&::-webkit-scrollbar-thumb': {
                        background: 'rgba(0,0,0,0.12)',
                        borderRadius: '4px',
                      },
                      'scrollbarWidth': 'thin',
                      'scrollbarColor': 'rgba(0,0,0,0.12) rgba(0,0,0,0.03)',
                    }}
                    pb={1}
                    mx={-1}
                    px={1}
                  >
                    <Flex gap={4} pb={1}>
                      {allBounties
                        .filter(bounty => bounty.featured)
                        .map(bounty => (
                          <Box 
                            key={bounty.id} 
                            minW="280px" 
                            maxW="280px"
                            height="180px"
                            bg="white"
                            p={4}
                            borderRadius="xl"
                            boxShadow="rgba(0, 0, 0, 0.06) 0px 2px 4px, rgba(0, 0, 0, 0.05) 0px 0.5px 1px"
                            position="relative"
                            transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                            overflow="hidden"
                            display="flex"
                            flexDirection="column"
                            _hover={{
                              transform: 'translateY(-4px) scale(1.02)',
                              boxShadow: '0 12px 20px rgba(0,0,0,0.08)',
                              "& .card-shine": {
                                opacity: 1,
                              }
                            }}
                          >
                            {/* Decorative card elements */}
                            <Box
                              className="card-shine"
                              position="absolute"
                              top="-50%"
                              left="-50%"
                              width="200%"
                              height="200%"
                              bgGradient="linear(to-br, white, transparent)"
                              opacity={0}
                              transform="rotate(25deg)"
                              pointerEvents="none"
                              transition="opacity 0.5s"
                              zIndex={0}
                            />
                            <Box 
                              position="absolute" 
                              top={0} 
                              left={0} 
                              right={0} 
                              height="4px" 
                              bgGradient="linear(to-r, black, accent.600)"
                              zIndex={1}
                            />
                            <Box 
                              position="absolute" 
                              top={2} 
                              right={2}
                              color="accent.500"
                              zIndex={1}
                            >
                              <Icon as={FiStar} boxSize={4} />
                            </Box>
                            
                            {/* Card content */}
                            <HStack mb={2} position="relative" zIndex={1}>
                              <Avatar 
                                size="sm" 
                                name={bounty.profiles && typeof bounty.profiles === 'object' 
                                  ? (bounty.profiles.full_name || bounty.profiles.username || bounty.company) 
                                  : bounty.company}
                                src={bounty.profiles && typeof bounty.profiles === 'object' 
                                  ? (bounty.profiles.avatar_url || bounty.logo) 
                                  : bounty.logo}
                                bg="gray.100"
                                border="1px solid"
                                borderColor="gray.100"
                                borderRadius={bounty.profiles && typeof bounty.profiles === 'object' && bounty.profiles.avatar_url 
                                  ? "full" 
                                  : "md"}
                              />
                              <Box>
                                <Text fontWeight="600" fontSize="xs" fontFamily="Poppins">
                                  {bounty.profiles && typeof bounty.profiles === 'object' 
                                    ? (bounty.profiles.full_name || bounty.profiles.username || bounty.company) 
                                    : bounty.company}
                                </Text>
                                <Badge 
                                  colorScheme={getBadgeColor(bounty.difficulty)} 
                                  fontSize="2xs"
                                  px={2}
                                  py={0.5}
                                  borderRadius="full"
                                  textTransform="capitalize"
                                  variant="subtle"
                                  boxShadow="inset 0 0 0 1px rgba(0,0,0,0.05)"
                                >
                                  {bounty.difficulty}
                                </Badge>
                              </Box>
                            </HStack>
                            
                            <Heading 
                              as="h3" 
                              size="sm" 
                              mb={2} 
                              lineHeight="1.3"
                              noOfLines={2}
                              fontWeight="700"
                              fontFamily="Poppins"
                              letterSpacing="-0.01em"
                              position="relative"
                              zIndex={1}
                            >
                              <Link 
                                as={RouterLink} 
                                to={`/bounties/${bounty.id}`} 
                                color="gray.800"
                                _hover={{ color: 'black', textDecoration: 'none' }}
                              >
                                {bounty.title}
                              </Link>
                            </Heading>
                            
                            <Flex 
                              justify="space-between" 
                              mt="auto"
                              pt={2} 
                              borderTop="1px solid" 
                              borderColor="gray.100"
                              position="relative"
                              zIndex={1}
                            >
                              <Flex align="center" color="gray.700" fontSize="xs" fontWeight="600">
                                <Icon as={FiDollarSign} mr={1} color="green.500" />
                                {bounty.payment.split(' ')[0]}
                              </Flex>
                              <Flex align="center" color="gray.700" fontSize="xs" fontWeight="600">
                                <Icon as={FiClock} mr={1} color="accent.500" />
                                {bounty.deadline}
                              </Flex>
                            </Flex>
                          </Box>
                        ))}
                    </Flex>
                  </Box>
                </Box>
              )}
              
              {/* All Bounties Section */}
              <Box>
                <Flex 
                  mb={4}
                  direction={{ base: 'column', md: 'row' }}
                  justify="space-between"
                  align={{ base: 'flex-start', md: 'center' }}
                >
                  <HStack mb={{ base: 3, md: 0 }}>
                    <Icon as={FiCornerDownRight} color="black" boxSize={5} />
                    <Heading 
                      size="md"
                      fontWeight="700"
                      letterSpacing="-0.01em"
                    >
                      All Bounties ({filteredBounties.length})
                    </Heading>
                    
                    <Button
                      as={RouterLink}
                      to="/post-bounty"
                      size="sm"
                      colorScheme="green"
                      leftIcon={<FiCornerDownRight size={14} />}
                      ml={4}
                    >
                      Create Bounty
                    </Button>
                  </HStack>
                  
                  {/* Filter Tags - Moved from search section */}
                  <Flex wrap="wrap" gap={2} justify={{ base: 'flex-start', md: 'flex-end' }}>
                    {filterTags.map(tag => (
                      <Tag 
                        key={tag} 
                        size="md" 
                        borderRadius="full" 
                        variant={activeFilter === tag ? 'solid' : 'outline'}
                        bg={activeFilter === tag ? 'black' : 'transparent'}
                        color={activeFilter === tag ? 'white' : 'gray.700'}
                        borderColor={activeFilter === tag ? 'black' : 'gray.300'}
                        cursor="pointer"
                        onClick={() => setActiveFilter(tag)}
                        px={3}
                        py={1}
                        _hover={{
                          transform: 'translateY(-2px)',
                          shadow: 'sm',
                        }}
                        transition="all 0.2s"
                        whiteSpace="nowrap"
                      >
                        {tag}
                      </Tag>
                    ))}
                  </Flex>
                </Flex>
                
                <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
                  {filteredBounties.length > 0 ? (
                    filteredBounties.map(bounty => (
                      <BountyCard key={bounty.id} bounty={bounty} />
                    ))
                  ) : (
                    <Box 
                      gridColumn="1/-1" 
                      p={6} 
                      bg="white" 
                      borderRadius="lg" 
                      textAlign="center"
                      boxShadow="sm"
                    >
                      <Text mb={3}>No bounties found matching the current filter.</Text>
                      <Button 
                        onClick={() => setActiveFilter('All Bounties')}
                        size="sm"
                        colorScheme="gray"
                      >
                        Show All Bounties
                      </Button>
                    </Box>
                  )}
                </SimpleGrid>
              </Box>
            </TabPanel>
            
            {/* Hackathons Panel */}
            <TabPanel p={0}>
              {/* Featured Hackathons */}
              {featuredHackathons.length > 0 && (
                <Box 
                  mb={6} 
                  bg="white" 
                  borderRadius="xl" 
                  p={5} 
                  position="relative" 
                  overflow="hidden"
                  boxShadow="0 10px 30px -5px rgba(0, 0, 0, 0.1)"
                  borderWidth="1px"
                  borderColor="gray.100"
                >
                  {/* Decorative elements */}
                  <Box 
                    position="absolute" 
                    top="-30px" 
                    right="-30px" 
                    width="150px" 
                    height="150px" 
                    bgGradient="linear(to-br, accent.500, transparent)" 
                    opacity="0.03" 
                    borderRadius="full" 
                    transform="rotate(-45deg)"
                  />
                  <Box 
                    position="absolute" 
                    bottom="-40px" 
                    left="-20px" 
                    width="180px" 
                    height="180px" 
                    bgGradient="linear(to-tr, black, transparent)" 
                    opacity="0.04" 
                    borderRadius="full" 
                  />
                  <Box
                    position="absolute"
                    top="50%"
                    right="-10px"
                    width="20px"
                    height="60%"
                    bg="gray.50"
                    transform="translateY(-50%)"
                    borderLeftRadius="full"
                  />
                  
                  {/* Header */}
                  <Flex 
                    mb={4}
                    align="center"
                    justify="space-between"
                    position="relative"
                    zIndex={1}
                  >
                    <HStack 
                      spacing={3}
                      position="relative"
                    >
                      <Box
                        position="relative"
                        bg="accent.500"
                        w="32px"
                        h="32px"
                        borderRadius="md"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        boxShadow="0 2px 6px rgba(0,0,0,0.15)"
                      >
                        <Icon as={FiCalendar} color="white" boxSize={4} />
                      </Box>
                      <Heading 
                        size="md" 
                        fontWeight="700"
                        letterSpacing="-0.02em"
                        bgGradient="linear(to-r, accent.500, accent.700)"
                        bgClip="text"
                        position="relative"
                        _before={{
                          content: '""',
                          position: 'absolute',
                          bottom: '-4px',
                          left: 0,
                          width: '30px',
                          height: '2px',
                          bg: 'accent.500',
                          borderRadius: 'full'
                        }}
                      >
                        Featured Hackathons
                      </Heading>
                    </HStack>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      colorScheme="gray" 
                      fontWeight="600"
                      fontSize="sm"
                      px={3}
                      h="32px"
                      rightIcon={<FiExternalLink size={14} />}
                      as={RouterLink}
                      to="/hackathons"
                      _hover={{
                        bg: 'gray.50'
                      }}
                    >
                      View all
                    </Button>
                  </Flex>
                  
                  {/* Scrollable container */}
                  <Box 
                    overflowX="auto" 
                    css={{
                      '&::-webkit-scrollbar': {
                        height: '6px',
                      },
                      '&::-webkit-scrollbar-track': {
                        background: 'rgba(0,0,0,0.03)',
                        borderRadius: '4px',
                      },
                      '&::-webkit-scrollbar-thumb': {
                        background: 'rgba(0,0,0,0.12)',
                        borderRadius: '4px',
                      },
                      'scrollbarWidth': 'thin',
                      'scrollbarColor': 'rgba(0,0,0,0.12) rgba(0,0,0,0.03)',
                    }}
                    pb={1}
                    mx={-1}
                    px={1}
                  >
                    <Flex gap={4} pb={1}>
                      {featuredHackathons.map(hackathon => (
                        <Box 
                          key={hackathon.id} 
                          minW="320px" 
                          maxW="320px"
                          height="200px"
                          bg="white"
                          p={4}
                          borderRadius="xl"
                          boxShadow="rgba(0, 0, 0, 0.06) 0px 2px 4px, rgba(0, 0, 0, 0.05) 0px 0.5px 1px"
                          position="relative"
                          transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                          overflow="hidden"
                          display="flex"
                          flexDirection="column"
                          _hover={{
                            transform: 'translateY(-4px) scale(1.02)',
                            boxShadow: '0 12px 20px rgba(0,0,0,0.08)',
                            "& .card-shine": {
                              opacity: 1,
                            }
                          }}
                        >
                          {/* Decorative card elements */}
                          <Box
                            className="card-shine"
                            position="absolute"
                            top="-50%"
                            left="-50%"
                            width="200%"
                            height="200%"
                            bgGradient="linear(to-br, white, transparent)"
                            opacity={0}
                            transform="rotate(25deg)"
                            pointerEvents="none"
                            transition="opacity 0.5s"
                            zIndex={0}
                          />
                          <Box 
                            position="absolute" 
                            top={0} 
                            left={0} 
                            right={0} 
                            height="4px" 
                            bgGradient="linear(to-r, accent.500, accent.700)"
                            zIndex={1}
                          />
                          <Box 
                            position="absolute" 
                            top={2} 
                            right={2}
                            color="accent.500"
                            zIndex={1}
                          >
                            <Icon as={FiStar} boxSize={4} />
                          </Box>
                          
                          {/* Card content */}
                          <HStack mb={2} position="relative" zIndex={1} spacing={3}>
                            <Avatar 
                              size="sm" 
                              name={hackathon.organizer} 
                              src={hackathon.profiles?.avatar_url || hackathon.logo}
                              bg="gray.100"
                              border="1px solid"
                              borderColor="gray.100"
                              borderRadius="md"
                            />
                            <Box>
                              <Text fontWeight="600" fontSize="xs" fontFamily="Poppins">{hackathon.organizer}</Text>
                              <Badge 
                                colorScheme="purple" 
                                fontSize="2xs"
                                px={2}
                                py={0.5}
                                borderRadius="full"
                                textTransform="capitalize"
                                variant="subtle"
                                boxShadow="inset 0 0 0 1px rgba(0,0,0,0.05)"
                              >
                                {hackathon.location}
                              </Badge>
                            </Box>
                          </HStack>
                          
                          <Heading 
                            as="h3" 
                            size="sm" 
                            mb={2} 
                            lineHeight="1.3"
                            noOfLines={2}
                            fontWeight="700"
                            fontFamily="Poppins"
                            letterSpacing="-0.01em"
                            position="relative"
                            zIndex={1}
                          >
                            <Link 
                              as={RouterLink} 
                              to={`/hackathons/${hackathon.id}`} 
                              color="gray.800"
                              _hover={{ color: 'black', textDecoration: 'none' }}
                            >
                              {hackathon.title}
                            </Link>
                          </Heading>
                          
                          <Flex 
                            justify="space-between" 
                            mt="auto"
                            pt={2} 
                            borderTop="1px solid" 
                            borderColor="gray.100"
                            position="relative"
                            zIndex={1}
                          >
                            <Flex align="center" color="gray.700" fontSize="xs" fontWeight="600">
                              <Icon as={FiCalendar} mr={1} color="accent.500" />
                              <Text noOfLines={1}>{hackathon.startDate}</Text>
                            </Flex>
                            <Flex align="center" color="gray.700" fontSize="xs" fontWeight="600">
                              <Icon as={FiAward} mr={1} color="purple.500" />
                              <Text noOfLines={1}>{hackathon.prizes.split(' ')[0]}</Text>
                            </Flex>
                          </Flex>
                        </Box>
                      ))}
                    </Flex>
                  </Box>
                </Box>
              )}
              
              {/* All Hackathons */}
              <Box>
                <Flex 
                  mb={4}
                  direction={{ base: 'column', md: 'row' }}
                  justify="space-between"
                  align={{ base: 'flex-start', md: 'center' }}
                >
                  <HStack mb={{ base: 3, md: 0 }}>
                    <Icon as={FiCornerDownRight} color="accent.500" boxSize={5} />
                    <Heading 
                      size="md"
                      fontWeight="700"
                      letterSpacing="-0.01em"
                    >
                      All Hackathons
                    </Heading>
                  </HStack>
                  
                  {/* Filter by location or date range could go here */}
                </Flex>
                
                <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
                  {dbHackathons.map(hackathon => (
                    <Box
                      key={hackathon.id}
                      bg="white"
                      p={3}
                      borderRadius="lg"
                      boxShadow="sm"
                      border="1px solid"
                      borderColor="gray.100"
                      transition="all 0.2s"
                      position="relative"
                      overflow="hidden"
                      height="190px"
                      display="flex"
                      flexDirection="column"
                      _hover={{
                        transform: 'translateY(-3px)',
                        boxShadow: 'md',
                        borderColor: 'gray.200'
                      }}
                    >
                      <HStack mb={2} spacing={2}>
                        <Avatar 
                          size="sm" 
                          name={hackathon.organizer} 
                          src={hackathon.profiles?.avatar_url || hackathon.logo} 
                          borderRadius="md"
                          bg="gray.100"
                        />
                        <Box>
                          <Text fontWeight="600" fontSize="xs" fontFamily="Poppins">{hackathon.organizer}</Text>
                          <Badge colorScheme="purple" fontSize="2xs" py={0.5} px={1.5}>
                            {hackathon.location}
                          </Badge>
                        </Box>
                      </HStack>
                      
                      <Heading 
                        as="h3" 
                        size="sm" 
                        mb={1}
                        lineHeight="1.2"
                        noOfLines={2}
                        fontWeight="700"
                        fontFamily="Poppins"
                        letterSpacing="-0.01em"
                      >
                        <Link 
                          as={RouterLink} 
                          to={`/hackathons/${hackathon.id}`} 
                          color="gray.800"
                          _hover={{ color: 'black', textDecoration: 'none' }}
                        >
                          {hackathon.title}
                        </Link>
                      </Heading>
                      
                      <Text 
                        color="gray.600" 
                        fontSize="xs" 
                        mb={2} 
                        noOfLines={2}
                        fontWeight="400"
                        fontFamily="Poppins"
                        lineHeight="1.5"
                      >
                        {hackathon.description}
                      </Text>
                      
                      <Flex 
                        justify="space-between" 
                        mt="auto" 
                        pt={1.5} 
                        borderTop="1px solid" 
                        borderColor="gray.100"
                      >
                        <HStack color="gray.500" fontSize="xs" spacing={1}>
                          <FiCalendar size={12} />
                          <Text fontFamily="Poppins" fontWeight="500">{hackathon.startDate}</Text>
                        </HStack>
                        <HStack color="accent.500" fontSize="xs" spacing={1}>
                          <FiAward size={12} />
                          <Text fontFamily="Poppins" fontWeight="400">{typeof hackathon.prizes === 'string' ? hackathon.prizes.split(' ')[0] : hackathon.prizes}</Text>
                        </HStack>
                      </Flex>
                    </Box>
                  ))}
                </SimpleGrid>
              </Box>
            </TabPanel>
          </TabPanels>
        </Tabs>
        
        {/* Join as Developer or Project Section */}
        <Box 
          bg="transparent" 
          borderRadius="lg" 
          overflow="hidden"
          mb={6}
          maxW={{ base: "full", md: "800px" }}
          mx="auto"
        >
          <Flex 
            direction={{ base: 'column', md: 'row' }} 
            justify="center"
            align="stretch"
            gap={4}
          >
            <Flex 
              bg="white" 
              p={4}
              flex="1"
              direction="row"
              align="center"
              justify="center"
              borderRadius="lg"
              borderWidth="1px"
              borderColor="gray.100"
              boxShadow="sm"
              position="relative"
              transition="all 0.2s"
              overflow="hidden"
              _hover={{
                boxShadow: "md",
                transform: "translateY(-2px)",
                borderColor: "gray.200"
              }}
              _before={{
                content: '""',
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '3px',
                bg: 'black',
              }}
            >
              <Flex 
                w="30px" 
                h="30px" 
                bg="black" 
                color="white" 
                align="center" 
                justify="center" 
                borderRadius="md"
                mr={3}
                boxShadow="sm"
              >
                <Icon as={FiUsers} boxSize={4} />
              </Flex>
              <Box flex="1">
                <Heading size="sm" fontWeight="700" mb={0.5}>For Developers</Heading>
                <Text fontSize="xs" color="gray.600" mb={2}>
                  Find high-paying Cardano opportunities
                </Text>
                <Button 
                  as={RouterLink} 
                  to="/developer-signup" 
                  bg="black"
                  color="white"
                  _hover={{ 
                    bg: "gray.800",
                    transform: "translateY(-1px)"
                  }}
                  _active={{ bg: "gray.900" }}
                  size="xs"
                  h="28px"
                  px={3}
                  rightIcon={<FiExternalLink size={12} />}
                  boxShadow="sm"
                  transition="all 0.2s"
                >
                  Join as Developer
                </Button>
              </Box>
            </Flex>
            
            <Flex 
              bg="white" 
              p={4}
              flex="1"
              direction="row"
              align="center"
              justify="center"
              borderRadius="lg"
              borderWidth="1px"
              borderColor="gray.100"
              boxShadow="sm"
              position="relative"
              transition="all 0.2s"
              overflow="hidden"
              _hover={{
                boxShadow: "md",
                transform: "translateY(-2px)",
                borderColor: "gray.200"
              }}
              _before={{
                content: '""',
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '3px',
                bg: 'accent.500',
              }}
            >
              <Flex 
                w="30px" 
                h="30px" 
                bg="accent.500" 
                color="white" 
                align="center" 
                justify="center" 
                borderRadius="md"
                mr={3}
                boxShadow="sm"
              >
                <Icon as={FiHeadphones} boxSize={4} />
              </Flex>
              <Box flex="1">
                <Heading size="sm" fontWeight="700" mb={0.5}>For Projects</Heading>
                <Text fontSize="xs" color="gray.600" mb={2}>
                  Hire top Cardano developers
                </Text>
                <Button 
                  as={RouterLink} 
                  to="/post-job" 
                  bg="accent.500"
                  color="white"
                  _hover={{ 
                    bg: 'accent.600',
                    transform: "translateY(-1px)"
                  }}
                  _active={{ bg: "accent.700" }}
                  size="xs"
                  h="28px"
                  px={3}
                  rightIcon={<FiExternalLink size={12} />}
                  boxShadow="sm"
                  transition="all 0.2s"
                >
                  Post a Bounty
                </Button>
              </Box>
            </Flex>
          </Flex>
        </Box>
      </Container>
    </Box>
  );
};

// Bounty Card Component
interface BountyCardProps {
  bounty: Bounty;
  featured?: boolean;
}

const BountyCard = ({ bounty, featured = false }: BountyCardProps) => {
  // Safely determine display name and avatar with fallbacks
  const displayName = bounty.profiles && typeof bounty.profiles === 'object'
    ? (bounty.profiles.full_name || bounty.profiles.username || bounty.company)
    : bounty.company;
  
  const avatarUrl = bounty.profiles && typeof bounty.profiles === 'object'
    ? (bounty.profiles.avatar_url || bounty.logo)
    : bounty.logo;
    
  const isProfileAvatar = bounty.profiles && typeof bounty.profiles === 'object'
    ? !!bounty.profiles.avatar_url
    : false;
  
  return (
    <Box
      as={RouterLink}
      to={`/bounties/${bounty.id}`}
      bg="white"
      p={featured ? 5 : 3}
      borderRadius="lg"
      boxShadow={featured ? 
        '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' : 
        '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)'}
      border="1px solid"
      borderColor={featured ? 'black' : 'gray.100'}
      transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
      position="relative"
      overflow="hidden"
      height={featured ? "auto" : "190px"}
      display="flex"
      flexDirection="column"
      cursor="pointer"
      textDecoration="none"
      _hover={{
        transform: 'translateY(-4px)',
        boxShadow: featured ? 
          '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.1)' : 
          '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        borderColor: featured ? 'black' : 'gray.200',
        textDecoration: 'none'
      }}
      _focus={{
        outline: '2px solid',
        outlineColor: 'blue.500',
        outlineOffset: '2px'
      }}
    >
      {featured && (
        <Box
          position="absolute"
          top={0}
          right={0}
          bg="black"
          color="white"
          fontSize="xs"
          fontWeight="600"
          fontFamily="Poppins"
          px={2}
          py={1}
          borderBottomLeftRadius="md"
        >
          FEATURED
        </Box>
      )}
      
      <HStack mb={2} spacing={2}>
        <Avatar 
          size={featured ? "md" : "sm"} 
          name={displayName}
          src={avatarUrl}
          bg="gray.100"
          border="1px solid"
          borderColor="gray.100"
          borderRadius={isProfileAvatar ? "full" : "md"}
        />
        <Box>
          <Text fontWeight="600" fontSize="xs" fontFamily="Poppins">
            {displayName}
          </Text>
          <Badge 
            colorScheme={getBadgeColor(bounty.difficulty)} 
            fontSize="2xs"
            px={2}
            py={0.5}
            borderRadius="full"
            textTransform="capitalize"
            variant="subtle"
            boxShadow="inset 0 0 0 1px rgba(0,0,0,0.05)"
          >
            {bounty.difficulty}
          </Badge>
        </Box>
      </HStack>
      
      <Heading 
        as="h3" 
        size={featured ? "md" : "sm"} 
        mb={2}
        lineHeight="1.2"
        noOfLines={2}
        fontWeight="700"
        fontFamily="Poppins"
        letterSpacing="-0.01em"
          color="gray.800"
        >
          {bounty.title}
      </Heading>
      
      {featured ? (
        <Text 
          color="gray.600" 
          fontSize="sm" 
          mb={3} 
          noOfLines={2}
          fontWeight="400"
          fontFamily="Poppins"
          lineHeight="1.6"
        >
          {bounty.description}
        </Text>
      ) : (
        <Text 
          color="gray.600" 
          fontSize="xs" 
          mb={2} 
          noOfLines={2}
          fontWeight="400"
          fontFamily="Poppins"
          lineHeight="1.5"
        >
          {bounty.description}
        </Text>
      )}
      
      {featured && (
        <HStack mt={2} mb={3} flexWrap="wrap" spacing={1}>
          {bounty.tags.map((tag: string) => (
            <Badge 
              key={tag}
              bg="gray.100"
              color="gray.800"
              variant="subtle" 
              fontSize="xs"
              px={2}
              py={1}
              fontFamily="Poppins"
              fontWeight="500"
              borderRadius="full"
            >
              {tag}
            </Badge>
          ))}
        </HStack>
      )}
      
      <Flex 
        justify="space-between" 
        mt="auto" 
        pt={featured ? 2 : 1.5} 
        borderTop="1px solid" 
        borderColor="gray.100"
      >
        <HStack color="gray.500" fontSize={featured ? "sm" : "xs"} spacing={1}>
          <FiDollarSign size={featured ? 14 : 12} />
          {bounty.paymentAmount > 0 ? (
            <AdaPrice 
              amount={bounty.paymentAmount} 
              size={featured ? "sm" : "xs"}
              color="gray.500"
              fontWeight="500"
            />
          ) : (
            <Text fontFamily="Poppins" fontWeight="500">
              {featured ? bounty.payment : bounty.payment.split(' ')[0]}
            </Text>
          )}
        </HStack>
        <HStack color="gray.500" fontSize={featured ? "sm" : "xs"} spacing={1}>
          <FiClock size={featured ? 14 : 12} />
          <Text fontFamily="Poppins" fontWeight="400">{bounty.deadline}</Text>
        </HStack>
      </Flex>
    </Box>
  );
};

// Hackathon Card Component
interface HackathonCardProps {
  hackathon: Hackathon;
  featured?: boolean;
}

const HackathonCard = ({ hackathon, featured = false }: HackathonCardProps) => {
  return (
    <Box
      bg="white"
      p={6}
      borderRadius="xl"
      boxShadow={featured ? 
        '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' : 
        '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)'}
      border="1px solid"
      borderColor={featured ? 'accent.200' : 'gray.100'}
      transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
      position="relative"
      overflow="hidden"
      cursor="pointer"
      _hover={{
        transform: 'translateY(-7px)',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
      }}
    >
      {/* Clickable overlay that covers everything except the buttons */}
      <Box
        as={RouterLink}
        to={`/hackathons/${hackathon.id}`}
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom="60px" // Leave space for buttons
        zIndex={1}
        _hover={{ textDecoration: 'none' }}
        _focus={{
          outline: '2px solid',
          outlineColor: 'blue.500',
          outlineOffset: '2px'
        }}
      />
      
      {featured && (
        <Box
          position="absolute"
          top={0}
          right={0}
          bg="accent.500"
          color="white"
          fontSize="xs"
          fontWeight="bold"
          px={2}
          py={1}
          borderBottomLeftRadius="md"
          zIndex={2}
        >
          FEATURED
        </Box>
      )}
      
      <HStack spacing={4} mb={4}>
        <Avatar 
          size="lg" 
          name={hackathon.organizer} 
          src={hackathon.profiles?.avatar_url || hackathon.logo} 
          bg="gray.100" 
          p={1}
        />
        <Box>
          <Heading 
            as="h3" 
            size="md" 
            mb={1}
            noOfLines={2}
          >
            {hackathon.title}
          </Heading>
          <Text color="gray.600" fontWeight="medium" fontSize="sm">
            by {hackathon.profiles?.full_name || hackathon.organizer}
          </Text>
        </Box>
      </HStack>
      
      <Text color="gray.700" fontSize="md" mb={4}>
        {hackathon.description}
      </Text>
      
      <Grid templateColumns="1fr 1fr" gap={4} mb={4}>
        <Box>
          <Text fontSize="sm" color="gray.500">Date</Text>
          <HStack color="gray.700" fontSize="sm">
            <FiCalendar />
            <Text>{hackathon.startDate} - {hackathon.endDate}</Text>
          </HStack>
        </Box>
        
        <Box>
          <Text fontSize="sm" color="gray.500">Location</Text>
          <HStack color="gray.700" fontSize="sm">
            <FiMapPin />
            <Text>{hackathon.location}</Text>
          </HStack>
        </Box>
        
        <Box>
          <Text fontSize="sm" color="gray.500">Prizes</Text>
          <HStack color="accent.600" fontSize="sm" fontWeight="bold">
            <FiAward />
            <Text>{hackathon.prizes}</Text>
          </HStack>
        </Box>
        
        <Box>
          <Text fontSize="sm" color="gray.500">Participants</Text>
          <HStack color="gray.700" fontSize="sm">
            <FiUsers />
            <Text>{hackathon.participants}</Text>
          </HStack>
        </Box>
      </Grid>
      
      <HStack mt={2} mb={4} flexWrap="wrap">
        {hackathon.tags.map((tag: string) => (
          <Badge 
            key={tag}
            bg="gray.100" 
            color="gray.800"
            variant="subtle" 
            px={2}
            py={1}
            borderRadius="full"
          >
            {tag}
          </Badge>
        ))}
      </HStack>
      
      <Flex justify="space-between" mt="auto" pt={3} borderTop="1px solid" borderColor="gray.100" position="relative" zIndex={3}>
        <HStack>
          <Button 
            as="a" 
            href={hackathon.link} 
            target="_blank" 
            rel="noopener noreferrer"
            size="sm" 
            colorScheme="gray" 
            variant="outline"
            leftIcon={<FiExternalLink />}
          >
            Register
          </Button>
        </HStack>
        <HStack>
          <Button 
            as={RouterLink} 
            to={`/hackathons/${hackathon.id}`}
            size="sm" 
            variant="ghost" 
            colorScheme="gray"
          >
            View Details
          </Button>
        </HStack>
      </Flex>
    </Box>
  );
};

// Helper function for badge colors
const getBadgeColor = (difficulty: string): string => {
  switch (difficulty) {
    case 'Beginner':
      return 'green';
    case 'Intermediate':
      return 'blue';
    case 'Advanced':
      return 'purple';
    case 'Expert':
      return 'red';
    default:
      return 'gray';
  }
};

// Create the StatBox component
interface StatBoxProps {
  label: string;
  value: string;
  icon: React.ElementType;
  trend: string;
  color: string;
  borderColor: string;
}

const StatBox = ({ label, value, icon, trend, color, borderColor }: StatBoxProps) => (
  <Box 
    position="relative"
    borderLeft="3px solid"
    borderColor={borderColor}
    pl={4}
    py={1}
    _hover={{ transform: "translateY(-2px)" }}
    transition="transform 0.3s ease"
  >
    <HStack mb={1} spacing={2}>
      <Icon as={icon} color={color} boxSize={5} />
      <Text 
        fontSize="sm" 
        color="gray.500" 
        fontWeight="600"
        letterSpacing="0.3px"
      >
        {label}
      </Text>
    </HStack>
    
    <Flex align="baseline">
      <Heading 
        size="xl" 
        fontWeight="800" 
        color="gray.800" 
        lineHeight="1"
        mr={2}
        letterSpacing="-0.02em"
      >
        {value}
      </Heading>
      <Text 
        color="green.500" 
        fontSize="sm" 
        fontWeight="700" 
        bg={`${color}10`}
        px={2}
        py={0.5}
        borderRadius="full"
      >
        {trend}
      </Text>
    </Flex>
  </Box>
);

export default HomePage; 