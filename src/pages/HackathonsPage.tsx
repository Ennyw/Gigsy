import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  Flex,
  SimpleGrid,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Button,
  Tag,
  TagLabel,
  Icon,
  Avatar,
  Badge,
  Link,
  HStack,
  VStack,
  Divider,
  Image,
  Stack,
  useColorModeValue,
  Grid,
  GridItem,
  Spinner,
  useToast,
  AspectRatio,
} from '@chakra-ui/react';
import { 
  FiSearch, 
  FiFilter, 
  FiCalendar, 
  FiDollarSign, 
  FiUsers, 
  FiClock,
  FiMap,
  FiArrowLeft,
  FiAward,
  FiGlobe,
  FiBookmark,
  FiFlag,
  FiTrendingUp,
  FiRefreshCw
} from 'react-icons/fi';
import { Link as RouterLink } from 'react-router-dom';
import { IconType } from 'react-icons';
import { getHackathons, Hackathon as DBHackathon } from '../supabase/content';
import { useAuth } from '../contexts/AuthContext';

// Define interface for hackathon data
interface Hackathon {
  id: string;
  title: string;
  organizer: string;
  logo: string;
  coverImage?: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  format: string;
  prize: string;
  tracks?: string[];
  registrationUrl?: string;
  registrationDeadline?: string;
  participants?: number;
  featured?: boolean;
  status: 'upcoming' | 'active' | 'past';
  videoUrl?: string;
  livestreamUrl?: string;
  hasVideo?: boolean;
  profiles?: {
    avatar_url?: string;
    username?: string;
    full_name?: string;
  };
}

// Define props interface for HackathonCard component
interface HackathonCardProps {
  hackathon: Hackathon;
  featured?: boolean;
}

// Helper function to format YouTube URLs for embedding
const formatYouTubeUrl = (url: string, isLivestream = false): string => {
  if (!url) return '';
  
  // Handle already formatted embed URLs
  if (url.includes('youtube.com/embed/') || url.includes('youtube-nocookie.com/embed/')) {
    // Replace with nocookie domain if needed
    return url.replace('youtube.com/embed/', 'youtube-nocookie.com/embed/');
  }
  
  // Extract video ID from various YouTube URL formats
  let videoId = '';
  
  // Match YouTube video ID from various URL formats
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
  const match = url.match(regex);
  
  if (match && match[1]) {
    videoId = match[1];
  } else if (url.includes('channel/')) {
    // Extract channel ID for livestreams
    const channelMatch = url.match(/channel\/([^\/\s?&"]+)/i);
    if (channelMatch && channelMatch[1]) {
      return isLivestream 
        ? `https://www.youtube-nocookie.com/embed/live_stream?channel=${channelMatch[1]}&autoplay=1&mute=1` 
        : `https://www.youtube-nocookie.com/embed?channel=${channelMatch[1]}&autoplay=1&mute=1`;
    }
  }
  
  // If we have a video ID, return properly formatted embed URL with autoplay, mute, and loop
  if (videoId) {
    const loopParams = isLivestream ? '' : `&loop=1&playlist=${videoId}`; // Add loop and playlist for non-livestreams
    return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1${loopParams}`;
  }
  
  // If all extraction attempts fail, return the original URL with autoplay and mute parameters if possible
  if (url.includes('youtube') || url.includes('youtu.be')) {
    // Attempt to extract video ID for playlist parameter if it wasn't found earlier
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
    const match = url.match(regex);
    const fallbackVideoId = match && match[1] ? match[1] : '';
    
    const loopParams = isLivestream ? '' : (fallbackVideoId ? `&loop=1&playlist=${fallbackVideoId}` : '');
    
    return url + (url.includes('?') ? '&' : '?') + `autoplay=1&mute=1${loopParams}`;
  }
  
  return url;
};

// Component for regular hackathon card
const HackathonCard: React.FC<HackathonCardProps> = ({ hackathon }) => {
  // Handle image fallback for coverImage
  const coverImage = hackathon.coverImage || "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=1567&q=80";
  
  // Get display name with fallback
  const displayName = hackathon.profiles?.username || hackathon.profiles?.full_name || hackathon.organizer;
  
  // Get avatar with fallback
  const avatarUrl = hackathon.profiles?.avatar_url || hackathon.logo;

  return (
    <Box
      bg="white"
      p={5}
      borderRadius="lg"
      boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)"
      border="1px solid"
      borderColor="gray.100"
      transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
      position="relative"
      overflow="hidden"
      height="100%"
      display="flex"
      flexDirection="column"
      cursor="pointer"
      _hover={{
        transform: 'translateY(-5px)',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        borderColor: 'orange.200'
      }}
    >
      {/* Clickable overlay that covers everything except the button */}
      <Box
        as={RouterLink}
        to={`/hackathons/${hackathon.id}`}
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom="50px" // Leave space for button
        zIndex={1}
        _hover={{ textDecoration: 'none' }}
        _focus={{
          outline: '2px solid',
          outlineColor: 'blue.500',
          outlineOffset: '2px'
        }}
      />
      <Box 
        height="140px" 
        mb={4} 
        borderRadius="md" 
        overflow="hidden"
        position="relative"
      >
        <Image 
          src={coverImage} 
          alt={hackathon.title}
          objectFit="cover"
          width="100%"
          height="100%"
          fallbackSrc="https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=1567&q=80"
          transition="transform 0.3s ease"
          _hover={{
            transform: "scale(1.05)"
          }}
        />
        <Box
          position="absolute"
          bottom={0}
          left={0}
          right={0}
          bg="linear-gradient(transparent, rgba(0,0,0,0.4))"
          height="50%"
        />
        <Flex
          position="absolute"
          bottom={2}
          left={2}
          alignItems="center"
        >
          <Badge 
            colorScheme={
              hackathon.status === 'upcoming' ? 'orange' : 
              hackathon.status === 'active' ? 'green' : 
              'gray'
            } 
            fontSize="xs"
            py={0.5}
            px={2}
            boxShadow="0 1px 2px rgba(0,0,0,0.2)"
          >
            {hackathon.status.toUpperCase()}
          </Badge>
        </Flex>
        
        <Avatar 
          size="sm" 
          name={displayName} 
          src={avatarUrl}
          bg="white"
          position="absolute"
          top={2}
          right={2}
          borderWidth={2}
          borderColor="white"
          boxShadow="0 2px 4px rgba(0,0,0,0.2)"
        />
      </Box>
      
      <Box mb={2}>
        <Text fontWeight="600" fontSize="sm" fontFamily="Poppins" color="black">{displayName}</Text>
        <Heading 
          as="h3" 
          size="md" 
          lineHeight="1.2"
          noOfLines={2}
          fontWeight="700"
          fontFamily="Poppins"
          letterSpacing="-0.01em"
          color="black"
          mb={2}
          >
            {hackathon.title}
        </Heading>
      </Box>
      
      <Text fontSize="sm" color="black" mb={3} flex="1" noOfLines={2}>
        {hackathon.description}
      </Text>
      
      <HStack mb={3} spacing={4}>
        <Flex align="center" color="black" fontSize="xs" fontWeight="600">
          <Icon as={FiCalendar} mr={1} color="orange.500" />
          {hackathon.startDate}
        </Flex>
        <Flex align="center" color="black" fontSize="xs" fontWeight="600">
          <Icon as={FiDollarSign} mr={1} color="orange.500" />
          {hackathon.prize}
        </Flex>
      </HStack>
      
      <Divider my={2} />
      
      <HStack mt={2} flexWrap="wrap" mb={3}>
        {hackathon.tracks && hackathon.tracks.slice(0, 3).map((track, index) => (
          <Tag key={index} size="sm" colorScheme="gray" mt={1}>
            <TagLabel fontSize="xs" color="black">{track}</TagLabel>
          </Tag>
        ))}
        {hackathon.tracks && hackathon.tracks.length > 3 && (
          <Tag size="sm" colorScheme="gray" mt={1}>
            <TagLabel fontSize="xs" color="black">+{hackathon.tracks.length - 3}</TagLabel>
          </Tag>
        )}
      </HStack>
      
      <Button 
        as={RouterLink}
        to={hackathon.registrationUrl || `/hackathons/${hackathon.id}`}
        mt="auto"
        size="sm"
        colorScheme="orange"
        width="full"
        fontWeight="600"
        position="relative"
        zIndex={2}
      >
        Register Now
      </Button>
    </Box>
  );
};

// Add animation keyframes
const fadeInUp = `
  @keyframes fadeInUp {
    0% {
      opacity: 0;
      transform: translateY(20px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const pulse = `
  @keyframes pulse {
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.03);
    }
    100% {
      transform: scale(1);
    }
  }
`; // Slightly increased pulse scale

// Inject keyframes into a style tag (alternative for styled components/separate CSS)
const styleSheet = document.createElement("style")
styleSheet.type = "text/css"
styleSheet.innerText = `${fadeInUp}${pulse}`;
document.head.appendChild(styleSheet)

const HackathonsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const toast = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [trackFilter, setTrackFilter] = useState('');
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Load real hackathons from Supabase
  const loadHackathons = async () => {
    setLoading(true);
    try {
      const fetchedHackathons = await getHackathons();
      console.log('Fetched hackathons:', fetchedHackathons);
      
      if (fetchedHackathons && fetchedHackathons.length > 0) {
        // Convert Supabase hackathon data to UI format
        const formattedHackathons = fetchedHackathons.map(hackathon => ({
          id: hackathon.id,
          title: hackathon.title,
          organizer: hackathon.organizer,
          logo: hackathon.logo || 'https://placehold.co/40x40',
          coverImage: hackathon.cover_image,
          description: hackathon.description,
          startDate: hackathon.start_date,
          endDate: hackathon.end_date,
          location: hackathon.location,
          format: hackathon.format,
          prize: hackathon.prize,
          tracks: hackathon.tracks || [],
          registrationUrl: hackathon.registration_url,
          registrationDeadline: hackathon.registration_deadline,
          participants: hackathon.participants || 0,
          featured: hackathon.featured,
          status: hackathon.status as 'upcoming' | 'active' | 'past',
          videoUrl: hackathon.video_url,
          livestreamUrl: hackathon.livestream_url,
          hasVideo: hackathon.has_video,
          profiles: hackathon.profiles
        }));
        
        setHackathons(formattedHackathons);
      } else {
        // If no hackathons found, show a message
        setHackathons([]);
        toast({
          title: 'No hackathons found',
          description: 'Currently there are no hackathons available.',
          status: 'info',
          duration: 5000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error('Error loading hackathons:', error);
      setHackathons([]);
      toast({
        title: 'Error loading hackathons',
        description: 'Could not load hackathons. Please try again later.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Load hackathons when component mounts
  useEffect(() => {
    loadHackathons();
  }, []);
  
  // Get featured hackathon from the list
  const featuredHackathon = hackathons.find(hackathon => hackathon.featured);

  const filteredHackathons = hackathons.filter(
    hackathon => {
      if (featuredHackathon && hackathon.id === featuredHackathon.id) return false; // Filter out the featured hackathon
      
      return (
        hackathon.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (trackFilter === '' || (hackathon.tracks && hackathon.tracks.includes(trackFilter)))
      );
    }
  );

  // Get all unique tracks
  const allTracks = Array.from(
    new Set(hackathons.flatMap(hackathon => hackathon.tracks || []))
  ).sort();

  return (
    <Box minH="calc(100vh - 80px)" bg="gray.50">
      <Container maxW="container.xl" py={8}>
        {/* Main Featured Hackathon */}
        {loading ? (
          <Flex justify="center" align="center" py={12} direction="column">
            <Spinner size="xl" color="orange.500" mb={4} />
            <Text color="gray.600">Loading hackathons...</Text>
          </Flex>
        ) : featuredHackathon ? (
            <Box 
            mb={8} 
              position="relative"
            isolation="isolate"
            borderRadius="2xl"
              overflow="hidden"
            bg="gray.50"
            py={{ base: 4, md: 6 }} 
            px={{ base: 4, md: 6 }} 
            maxW="container.xl"
            mx="auto"
            boxShadow="md"
            opacity={0} // Start with opacity 0
            transform="translateY(20px)" // Start slightly below final position
            animation="fadeInUp 0.8s ease-out forwards" // Apply animation
            _hover={{ boxShadow: "lg" }} // Add a subtle hover shadow to the main container
          >
            {/* Background decoration shapes */}
            <Box 
              position="absolute" 
              top={{ base: "-15px", md: "-30px" }} 
              right={{ base: "-15px", md: "-30px" }} 
              width={{ base: "70px", md: "130px" }} 
              height={{ base: "70px", md: "130px" }} 
              bg="orange.100"
              borderRadius="full"
              opacity={0.4} 
              zIndex={-1}
              animation="pulse 3s infinite ease-in-out" // Add subtle pulse animation
            />
              <Box
                position="absolute"
              bottom={{ base: "-10px", md: "-20px" }} 
              left={{ base: "-10px", md: "-20px" }} 
              width={{ base: "50px", md: "100px" }} 
              height={{ base: "50px", md: "100px" }} 
              bg="orange.50"
              borderRadius="full"
              opacity={0.6} 
              zIndex={-1}
            />

            <Grid 
              templateColumns={{ base: "1fr", lg: "1fr 1fr" }}
              gap={{ base: 4, lg: 6 }} 
              alignItems="center"
              zIndex={1}
            >
              {/* Left Column: Title, Description, Details, CTA */}
              <GridItem>
                <VStack align="center" spacing={{ base: 1.5, md: 2.5 }}>
              {/* Featured Badge */}
              <Badge
                bg="orange.500"
                color="white"
                    px={2}
                    py={0.5}
                borderRadius="full"
                fontWeight="600"
                    boxShadow="sm"
                    fontSize="xs"
                    letterSpacing="0.5px"
                    mb={1} 
              >
                    FEATUREED EVENT
              </Badge>
              
                  {/* Title */}
                    <Heading 
                    size={{ base: "lg", md: "xl" }} 
                    fontWeight="900" 
                    lineHeight="1.1" 
                    color="black" 
                    mb={1} 
                    textAlign="center"
                    >
                      {featuredHackathon.title}
                    </Heading>
                    
                  {/* Description */}
                  <Text fontSize={{ base: "sm", md: "md" }} color="gray.700" noOfLines={3} textAlign="center">
                      {featuredHackathon.description}
                    </Text>
                    
                   {/* Key Details - Condensed */}
                   <VStack align="center" spacing={0.5} mt={2}>
                      <HStack alignItems="center" spacing={1}>
                          <Icon as={FiCalendar} color="orange.500" boxSize={4} />
                          <Text fontWeight="600" color="black" fontSize="sm">{featuredHackathon.startDate} - {featuredHackathon.endDate}</Text>
                      </HStack>
                       <HStack alignItems="center" spacing={1}>
                          <Icon as={FiMap} color="orange.500" boxSize={4} />
                          <Text fontWeight="600" color="black" fontSize="sm">{featuredHackathon.location}</Text>
                    </HStack>
                       <HStack alignItems="center" spacing={1}>
                          <Icon as={FiDollarSign} color="orange.500" boxSize={4} />
                          <Text fontWeight="600" color="black" fontSize="sm">{featuredHackathon.prize}</Text>
                      </HStack>
                   </VStack>
                    
                  {/* Call to Action Button */}
                    <Button
                      as={RouterLink}
                      to={featuredHackathon.registrationUrl || `/hackathons/${featuredHackathon.id}`}
                      colorScheme="orange"
                      size="md"
                      px={6}
                      py={5}
                      mt={4} 
                      rightIcon={<FiArrowLeft style={{ transform: 'rotate(180deg)' }} />}
                      _hover={{ 
                        transform: "translateY(-2px) scale(1.01)",
                        boxShadow: "lg",
                        bg: "orange.600"
                      }}
                      transition="all 0.3s ease-in-out"
                      fontWeight="bold"
                    >
                      Register Now
                    </Button>
                    {featuredHackathon.registrationDeadline && (
                        <Text fontSize="xs" mt={1} color="gray.600" textAlign="center">
                        Registration closes {featuredHackathon.registrationDeadline}
                      </Text>
                    )}

                  </VStack>
              </GridItem>

              {/* Right Column: Video/Image */}
              <GridItem>
                <Box
                  borderRadius="xl"
                  overflow="hidden"
                  boxShadow="md" 
                  bg="white"
                  width="100%"
                  position="relative"
                  transition="all 0.3s ease-in-out" 
                  _hover={{ transform: { lg: "scale(1.02)" }, boxShadow: "lg", borderColor: "orange.500" }} 
                   borderWidth="2px" 
                   borderColor="white" 
                >
                  {/* Uploader Profile Image in corner */}
                  {featuredHackathon.profiles && (
                    <Avatar 
                      size="sm" 
                      name={featuredHackathon.profiles.username || featuredHackathon.profiles.full_name || featuredHackathon.organizer} 
                      src={featuredHackathon.profiles.avatar_url || featuredHackathon.logo} // Use profile avatar or hackathon logo as fallback
                      bg="orange.100"
                      color="orange.800"
                      borderWidth={2} // Increased border width for visibility
                      borderColor="white" // White border
                      position="absolute" // Absolute positioning
                      top={3} // Position from top
                      right={3} // Position from right
                      zIndex={2} // Ensure it's above the video/image
                      boxShadow="md" // Add a subtle shadow
                    />
                  )}
                  {featuredHackathon.hasVideo && featuredHackathon.livestreamUrl ? (
                    <AspectRatio ratio={16/9} width="100%">
                      <iframe
                        src={formatYouTubeUrl(featuredHackathon.livestreamUrl, true)}
                        title={`${featuredHackathon.title} livestream`}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </AspectRatio>
                  ) : featuredHackathon.hasVideo && featuredHackathon.videoUrl ? (
                    <AspectRatio ratio={16/9} width="100%">
                      <iframe
                        src={formatYouTubeUrl(featuredHackathon.videoUrl)}
                        title={`${featuredHackathon.title} video`}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </AspectRatio>
                  ) : (
                    <Image
                      src={featuredHackathon.coverImage || "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=1567&q=80"}
                      alt={featuredHackathon.title}
                      objectFit="cover"
                      objectPosition="center"
                      width="100%"
                      height="100%"
                      fallbackSrc="https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=1567&q=80"
                    />
                  )}
              </Box>
              </GridItem>
            </Grid>
            
            {/* Stats Container Below - Restyled */}
            <SimpleGrid 
              columns={{ base: 2, sm: 4 }}
              spacing={{ base: 4, md: 6 }} 
              mt={{ base: 5, md: 6 }} 
              pt={{ base: 4, md: 5 }} 
              borderTop="1px solid"
              borderColor="gray.200"
            >
              <VStack 
                textAlign="center"
                spacing={0}
                transition="transform 0.2s ease-in-out, boxShadow 0.2s ease-in-out" 
                _hover={{ transform: "translateY(-2px)", boxShadow: "sm" }} 
                p={2} 
                borderRadius="md" 
              > 
                <Text fontWeight="bold" fontSize={{ base: "lg", md: "xl" }} color="black">{(featuredHackathon.participants || 0).toLocaleString()}+</Text>
                <Text fontSize="xs" color="gray.600">PARTICIPANTS</Text>
              </VStack>
              
              <VStack 
                textAlign="center"
                spacing={0}
                 transition="transform 0.2s ease-in-out, boxShadow 0.2s ease-in-out" 
                _hover={{ transform: "translateY(-2px)", boxShadow: "sm" }} 
                p={2} 
                borderRadius="md" 
              >
                <Text fontWeight="bold" fontSize={{ base: "lg", md: "xl" }} color="black">{featuredHackathon.tracks?.length || 0}</Text>
                <Text fontSize="xs" color="gray.600">TRACKS</Text>
              </VStack>
              
              <VStack 
                textAlign="center"
                spacing={0}
                 transition="transform 0.2s ease-in-out, boxShadow 0.2s ease-in-out" 
                _hover={{ transform: "translateY(-2px)", boxShadow: "sm" }} 
                p={2} 
                borderRadius="md" 
              >
                <Text fontWeight="bold" fontSize={{ base: "lg", md: "xl" }} color="black">30</Text>
                <Text fontSize="xs" color="gray.600">DAYS</Text>
              </VStack>
              
              <VStack 
                textAlign="center"
                spacing={0}
                 transition="transform 0.2s ease-in-out, boxShadow 0.2s ease-in-out" 
                _hover={{ transform: "translateY(-2px)", boxShadow: "sm" }} 
                p={2} 
                borderRadius="md" 
              >
                <Text fontWeight="bold" fontSize={{ base: "lg", md: "xl" }} color="black">100+</Text>
                <Text fontSize="xs" color="gray.600">PROJECTS</Text>
              </VStack>
            </SimpleGrid>
          </Box>
        ) : null}
        
        {/* Search and Filter Section */}
        <Box 
          mb={8} 
          p={5} 
          bg="white" 
          borderRadius="lg" 
          shadow="0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)"
          borderWidth="1px"
          borderColor="gray.100"
          transition="all 0.3s ease"
          _hover={{
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
            borderColor: "orange.100"
          }}
        >
          <Flex 
            direction={{ base: 'column', md: 'row' }} 
            gap={4}
            align={{ base: 'stretch', md: 'center' }}
          >
            <InputGroup flex="1">
              <InputLeftElement pointerEvents="none">
                <Icon as={FiSearch} color="gray.400" />
              </InputLeftElement>
              <Input 
                placeholder="Search hackathons..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                bg="white"
                borderColor="gray.200"
                _focus={{ borderColor: "orange.500", boxShadow: "0 0 0 1px orange.500" }}
                transition="all 0.2s ease"
                _hover={{ borderColor: "orange.300" }}
              />
            </InputGroup>
            <Select 
              placeholder="Filter by track" 
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              width={{ base: 'full', md: '220px' }}
              bg="white"
              borderColor="gray.200"
              _focus={{ borderColor: "orange.500", boxShadow: "0 0 0 1px orange.500" }}
              transition="all 0.2s ease"
              _hover={{ borderColor: "orange.300" }}
            >
              {allTracks.map(track => (
                <option key={track} value={track}>{track}</option>
              ))}
            </Select>
            <Button 
              leftIcon={<FiRefreshCw />} 
              width={{ base: 'full', md: 'auto' }}
              colorScheme="orange" 
              variant="outline"
              onClick={loadHackathons}
              isLoading={loading}
              transition="all 0.2s ease"
              _hover={{ 
                transform: "translateY(-1px)",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)"
              }}
            >
              Refresh
            </Button>
          </Flex>
        </Box>
        
        {/* Upcoming Hackathons */}
        <Box mb={12}>
          <Flex 
            mb={6}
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
                bg="orange.500"
                w="32px"
                h="32px"
                borderRadius="md"
                display="flex"
                alignItems="center"
                justifyContent="center"
                boxShadow="0 4px 6px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)"
              >
                <Icon as={FiCalendar} color="white" boxSize={4} />
              </Box>
              <Heading 
                size="md" 
                fontWeight="700"
                letterSpacing="-0.02em"
                bgGradient="linear(to-r, orange.600, orange.400)"
                bgClip="text"
                position="relative"
                _before={{
                  content: '""',
                  position: 'absolute',
                  bottom: '-4px',
                  left: 0,
                  width: '40px',
                  height: '3px',
                  bg: 'orange.500',
                  borderRadius: 'full'
                }}
              >
                Upcoming Hackathons
              </Heading>
            </HStack>
            
            <Text color="gray.500" fontSize="sm">
              {loading ? (
                <Spinner size="sm" color="orange.500" mr={2} />
              ) : (
                `Showing ${filteredHackathons.length} hackathons`
              )}
            </Text>
          </Flex>
          
          {loading ? (
            <Flex justify="center" align="center" py={12} direction="column">
              <Spinner size="xl" color="orange.500" mb={4} />
              <Text color="gray.600">Loading hackathons...</Text>
            </Flex>
          ) : filteredHackathons.length > 0 ? (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              {filteredHackathons.map((hackathon) => (
                <HackathonCard key={hackathon.id} hackathon={hackathon} />
              ))}
            </SimpleGrid>
          ) : (
            <Box textAlign="center" py={10}>
              <Heading size="md" mb={2} color="gray.700">No hackathons found</Heading>
              <Text color="gray.500" mb={4}>Try adjusting your search filters or check back later</Text>
              <Button
                onClick={() => {
                  setSearchTerm('');
                  setTrackFilter('');
                }}
                leftIcon={<FiFilter />}
                colorScheme="orange"
                variant="outline"
              >
                Clear Filters
              </Button>
            </Box>
          )}
        </Box>
        
        {/* Call to Action Section */}
        <Box 
          mt={12}
          p={8} 
          bg="orange.50" 
          borderRadius="lg" 
          shadow="sm"
          borderWidth="1px"
          borderColor="orange.100"
          textAlign="center"
        >
          <Heading size="lg" mb={3} color="orange.700">
            Want to host your own hackathon?
          </Heading>
          <Text fontSize="lg" color="gray.600" mb={5} maxW="600px" mx="auto">
            Partner with us to organize and promote your blockchain hackathon to our community of developers.
          </Text>
          <Button
            as={RouterLink}
            to="/post-hackathon"
            size="lg"
            colorScheme="orange"
            px={8}
            _hover={{ transform: "translateY(-2px)", boxShadow: "lg" }}
            transition="all 0.2s"
          >
            Become a Partner
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default HackathonsPage; 