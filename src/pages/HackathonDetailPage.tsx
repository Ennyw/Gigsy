import React, { useState, useEffect } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  Text,
  VStack,
  HStack,
  Avatar,
  Badge,
  Divider,
  Icon,
  Link,
  Tag,
  TagLabel,
  TagLeftIcon,
  SimpleGrid,
  useToast,
  Spinner,
  Center,
  SlideFade,
  Image,
} from '@chakra-ui/react';
import {
  FiMapPin,
  FiDollarSign,
  FiCalendar,
  FiArrowLeft,
  FiUsers,
  FiFlag,
  FiTag,
  FiLink,
  FiClock,
  FiAward,
  FiMail,
  FiGlobe,
  FiExternalLink,
  FiLayout,
  FiUser,
  FiInfo,
  FiActivity,
} from 'react-icons/fi';
import { getHackathonById, Hackathon } from '../supabase/content';

const HackathonDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [hackathon, setHackathon] = useState<Hackathon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    const fetchHackathon = async () => {
      if (!id) {
        setError('No hackathon ID provided');
        setLoading(false);
        return;
      }

      try {
        const hackathonData = await getHackathonById(id);
        if (hackathonData) {
          setHackathon(hackathonData);
        } else {
          setError('Hackathon not found');
        }
      } catch (err) {
        setError('Error loading hackathon details');
        toast({
          title: 'Error',
          description: 'Unable to load hackathon details. Please try again later.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        console.error('Error fetching hackathon:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHackathon();
  }, [id, toast]);

  if (loading) {
    return (
      <Center minHeight="70vh">
        <VStack spacing={6}>
          <Spinner 
            size="xl" 
            thickness="4px"
            speed="0.65s"
            color="black" 
            emptyColor="gray.200"
          />
          <Text fontSize="lg" color="black">Loading hackathon details...</Text>
        </VStack>
      </Center>
    );
  }

  if (error || !hackathon) {
    return (
      <Box py={12}>
        <Container maxW="container.xl">
          <SlideFade in={true} offsetY="20px">
            <Button
              as={RouterLink}
              to="/hackathons"
              variant="ghost"
              leftIcon={<FiArrowLeft color="black" />}
              mb={8}
              size="md"
              fontWeight="medium"
              color="black"
              _hover={{ transform: "translateX(-4px)", bg: "gray.200" }}
              transition="all 0.2s"
            >
              Back to Hackathons
            </Button>
            <Center minHeight="40vh">
              <VStack spacing={6}>
                <Icon as={FiFlag} boxSize={16} color="black" />
                <Heading size="xl" color="black">{error || 'Hackathon not found'}</Heading>
                <Text fontSize="lg" color="black" maxW="500px" textAlign="center">
                  The hackathon you're looking for couldn't be loaded or doesn't exist.
                </Text>
                <Button 
                  as={RouterLink} 
                  to="/hackathons" 
                  bg="black"
                  color="white"
                  size="lg"
                  shadow="md"
                  _hover={{ 
                    transform: "translateY(-2px)",
                    shadow: "lg",
                    bg: "gray.800"
                  }}
                  transition="all 0.2s"
                >
                  View All Hackathons
                </Button>
              </VStack>
            </Center>
          </SlideFade>
        </Container>
      </Box>
    );
  }

  // Format dates for better readability
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch (e) {
      return dateString;
    }
  };

  return (
    <Box py={10} bg="gray.50">
      <Container maxW="container.xl">
        <SlideFade in={true} offsetY="20px">
          <Button
            as={RouterLink}
            to="/hackathons"
            variant="ghost"
            leftIcon={<FiArrowLeft color="black" />}
            mb={8}
            size="md"
            fontWeight="medium"
            color="black"
            _hover={{ transform: "translateX(-4px)", bg: "gray.200" }}
            transition="all 0.2s"
          >
            Back to Hackathons
          </Button>

          <Flex direction={{ base: 'column', lg: 'row' }} gap={8}>
            {/* Main Content */}
            <Box flex="1">
              <Box 
                bg="white" 
                borderRadius="xl" 
                shadow="xl" 
                overflow="hidden"
                borderWidth="1px"
                borderColor="gray.200"
                transition="all 0.3s"
                _hover={{
                  shadow: "2xl",
                  borderColor: "gray.300"
                }}
              >
                {/* Cover Image Banner */}
                {hackathon.cover_image && (
                  <Box 
                    h="250px" 
                    overflow="hidden" 
                    position="relative"
                  >
                    <Image 
                      src={hackathon.cover_image} 
                      alt={hackathon.title} 
                      objectFit="cover"
                      w="100%"
                      h="100%"
                      transition="transform 0.3s"
                      _hover={{
                        transform: "scale(1.05)"
                      }}
                    />
                    <Box 
                      position="absolute" 
                      bottom={0} 
                      left={0} 
                      right={0} 
                      bgGradient="linear(to-t, rgba(0,0,0,0.8), transparent)"
                      p={6}
                      display="flex"
                      alignItems="flex-end"
                    >
                      {hackathon.featured && (
                        <Badge 
                          colorScheme="blue" 
                          variant="solid" 
                          mb={2}
                          fontSize="md"
                          px={3}
                          py={1}
                          borderRadius="full"
                          shadow="md"
                        >
                          FEATURED EVENT
                        </Badge>
                      )}
                    </Box>
                  </Box>
                )}

                {/* Header */}
                <Box 
                  p={8} 
                  bg={hackathon.cover_image ? 'white' : 'blue.50'} 
                  borderBottom="1px" 
                  borderColor="gray.200"
                  position="relative"
                >
                  {!hackathon.cover_image && (
                    <Box 
                      position="absolute" 
                      top={0} 
                      left={0} 
                      right={0} 
                      height="6px" 
                      bgGradient="linear(to-r, blue.400, blue.600)" 
                    />
                  )}
                  <Flex direction={{ base: 'column', md: 'row' }} align={{ base: 'flex-start', md: 'center' }} gap={6}>
                    <Avatar 
                      size="2xl" 
                      name={hackathon.organizer} 
                      src={hackathon.profiles?.avatar_url || hackathon.logo} 
                      mr={{ md: 6 }} 
                      borderRadius="md"
                      bg="white"
                      borderWidth="1px"
                      borderColor="gray.200"
                      shadow="md"
                    />
                    
                    <Box flex="1">
                      <Heading 
                        as="h1" 
                        size="xl" 
                        mb={3} 
                        color="black"
                        lineHeight="1.2"
                        fontWeight="800"
                        letterSpacing="-0.02em"
                      >
                        {hackathon.title}
                      </Heading>
                      
                      <HStack mb={4} spacing={4}>
                        <Text 
                          fontWeight="semibold" 
                          fontSize="lg" 
                          color="black"
                          display="flex"
                          alignItems="center"
                        >
                          <Icon as={FiUsers} mr={2} color="black" />
                          {hackathon.organizer}
                        </Text>
                        {hackathon.website && (
                          <Link 
                            href={hackathon.website} 
                            isExternal 
                            color="black" 
                            fontSize="md"
                            display="flex"
                            alignItems="center"
                            fontWeight="medium"
                            _hover={{
                              textDecoration: "none",
                              color: "black"
                            }}
                          >
                            <Icon as={FiLink} mr={1.5} color="black" />
                            Visit Website
                            <Icon as={FiExternalLink} ml={1} fontSize="sm" color="black" />
                          </Link>
                        )}
                      </HStack>
                      
                      <Flex wrap="wrap" gap={3}>
                        <Tag 
                          size="lg" 
                          colorScheme="blue"
                          borderRadius="full"
                          px={4}
                          py={2}
                          shadow="sm"
                        >
                          <TagLeftIcon as={FiLayout} boxSize="18px" color="black" />
                          <TagLabel fontWeight="medium">{hackathon.format}</TagLabel>
                        </Tag>
                        <Tag 
                          size="lg" 
                          colorScheme="blue"
                          borderRadius="full"
                          px={4}
                          py={2}
                          shadow="sm"
                          variant="subtle"
                        >
                          <TagLeftIcon as={FiCalendar} boxSize="18px" color="black" />
                          <TagLabel fontWeight="medium">
                            {formatDate(hackathon.start_date)} - {formatDate(hackathon.end_date)}
                          </TagLabel>
                        </Tag>
                        <Tag 
                          size="lg" 
                          variant="subtle"
                          borderRadius="full"
                          px={4}
                          py={2}
                          shadow="sm"
                        >
                          <TagLeftIcon as={FiMapPin} boxSize="18px" color="black" />
                          <TagLabel fontWeight="medium">{hackathon.location}</TagLabel>
                        </Tag>
                        {hackathon.prize && (
                          <Tag 
                            size="lg" 
                            variant="subtle" 
                            colorScheme="green"
                            borderRadius="full"
                            px={4}
                            py={2}
                            shadow="sm"
                          >
                            <TagLeftIcon as={FiAward} boxSize="18px" color="black" />
                            <TagLabel fontWeight="medium">{hackathon.prize}</TagLabel>
                          </Tag>
                        )}
                      </Flex>
                    </Box>
                    
                    <VStack spacing={3} align="stretch">
                      {hackathon.registration_url && (
                        <Button
                          colorScheme="blue"
                          size="lg"
                          as="a"
                          href={hackathon.registration_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          leftIcon={<FiExternalLink color="black" />}
                          shadow="md"
                          _hover={{ 
                            transform: "translateY(-2px)",
                            shadow: "lg"
                          }}
                          transition="all 0.2s"
                        >
                          Register Now
                        </Button>
                      )}
                      
                      {hackathon.participants && (
                        <Box
                          p={4}
                          bg="white"
                          borderRadius="lg"
                          border="1px"
                          borderColor="blue.200"
                          shadow="md"
                          transition="all 0.3s"
                          _hover={{
                            shadow: "lg",
                            borderColor: "blue.300",
                            transform: "translateY(-2px)"
                          }}
                        >
                          <Text fontSize="sm" color="black" mb={1} fontWeight="medium">
                            Participants
                          </Text>
                          <Flex align="center" color="black">
                            <Icon as={FiUsers} mr={2} color="black" boxSize={5} />
                            <Text fontWeight="bold" fontSize="lg">{hackathon.participants}+ expected</Text>
                          </Flex>
                        </Box>
                      )}
                    </VStack>
                  </Flex>
                </Box>

                {/* Hackathon Details */}
                <Box p={8}>
                  <VStack spacing={10} align="stretch">
                    {/* Description */}
                    <Box>
                      <Heading 
                        as="h2" 
                        size="lg" 
                        mb={5} 
                        color="black"
                        display="flex"
                        alignItems="center"
                        position="relative"
                        _after={{
                          content: '""',
                          position: 'absolute',
                          bottom: '-10px',
                          left: '0',
                          width: '60px',
                          height: '4px',
                          borderRadius: 'full',
                          bg: 'blue.500',
                        }}
                      >
                        <Icon as={FiInfo} mr={3} color="black" />
                        Description
                      </Heading>
                      <Text 
                        mb={4} 
                        color="black" 
                        whiteSpace="pre-wrap"
                        fontSize="lg"
                        lineHeight="tall"
                      >
                        {hackathon.description}
                      </Text>
                    </Box>

                    {/* Tracks */}
                    {hackathon.tracks && hackathon.tracks.length > 0 && (
                      <>
                        <Divider borderColor="gray.300" />
                        <Box>
                          <Heading 
                            as="h2" 
                            size="lg" 
                            mb={5} 
                            color="black"
                            display="flex"
                            alignItems="center"
                            position="relative"
                            _after={{
                              content: '""',
                              position: 'absolute',
                              bottom: '-10px',
                              left: '0',
                              width: '60px',
                              height: '4px',
                              borderRadius: 'full',
                              bg: 'blue.500',
                            }}
                          >
                            <Icon as={FiActivity} mr={3} color="black" />
                            Competition Tracks
                          </Heading>
                          <Flex wrap="wrap" gap={3} mt={2}>
                            {hackathon.tracks.map((track, index) => (
                              <Tag 
                                key={index} 
                                size="lg" 
                                colorScheme="blue" 
                                variant="subtle"
                                borderRadius="full"
                                py={2}
                                px={4}
                                fontWeight="medium"
                                shadow="sm"
                                _hover={{
                                  transform: "translateY(-2px)",
                                  shadow: "md"
                                }}
                                transition="all 0.2s"
                              >
                                {track}
                              </Tag>
                            ))}
                          </Flex>
                        </Box>
                      </>
                    )}

                    {/* Key Dates */}
                    <Divider borderColor="gray.300" />
                    <Box>
                      <Heading 
                        as="h2" 
                        size="lg" 
                        mb={5} 
                        color="black"
                        display="flex"
                        alignItems="center"
                        position="relative"
                        _after={{
                          content: '""',
                          position: 'absolute',
                          bottom: '-10px',
                          left: '0',
                          width: '60px',
                          height: '4px',
                          borderRadius: 'full',
                          bg: 'blue.500',
                        }}
                      >
                        <Icon as={FiCalendar} mr={3} color="black" />
                        Key Dates
                      </Heading>
                      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mt={2}>
                        <Box 
                          p={5} 
                          borderRadius="lg" 
                          bg="blue.50"
                          border="1px"
                          borderColor="blue.100"
                          shadow="md"
                          transition="all 0.2s"
                          _hover={{
                            transform: "translateY(-3px)",
                            shadow: "lg",
                            borderColor: "blue.200"
                          }}
                        >
                          <Text fontWeight="bold" color="black" mb={2} fontSize="lg">Registration Deadline</Text>
                          <Flex align="center">
                            <Icon as={FiClock} color="black" mr={2} />
                            <Text color="black" fontWeight="medium">
                              {hackathon.registration_deadline 
                                ? formatDate(hackathon.registration_deadline) 
                                : 'Check website for details'}
                            </Text>
                          </Flex>
                        </Box>
                        <Box 
                          p={5} 
                          borderRadius="lg" 
                          bg="blue.50"
                          border="1px"
                          borderColor="blue.100"
                          shadow="md"
                          transition="all 0.2s"
                          _hover={{
                            transform: "translateY(-3px)",
                            shadow: "lg",
                            borderColor: "blue.200"
                          }}
                        >
                          <Text fontWeight="bold" color="black" mb={2} fontSize="lg">Start Date</Text>
                          <Flex align="center">
                            <Icon as={FiCalendar} color="black" mr={2} />
                            <Text color="black" fontWeight="medium">{formatDate(hackathon.start_date)}</Text>
                          </Flex>
                        </Box>
                        <Box 
                          p={5} 
                          borderRadius="lg" 
                          bg="blue.50"
                          border="1px"
                          borderColor="blue.100"
                          shadow="md"
                          transition="all 0.2s"
                          _hover={{
                            transform: "translateY(-3px)",
                            shadow: "lg",
                            borderColor: "blue.200"
                          }}
                        >
                          <Text fontWeight="bold" color="black" mb={2} fontSize="lg">End Date</Text>
                          <Flex align="center">
                            <Icon as={FiCalendar} color="black" mr={2} />
                            <Text color="black" fontWeight="medium">{formatDate(hackathon.end_date)}</Text>
                          </Flex>
                        </Box>
                      </SimpleGrid>
                    </Box>
                  </VStack>
                </Box>
              </Box>
            </Box>

            {/* Sidebar */}
            <Box w={{ base: '100%', lg: '380px' }}>
              <VStack spacing={6} align="stretch" position={{ lg: 'sticky' }} top="100px">
                {/* Registration Card */}
                {hackathon.registration_url && (
                  <Box 
                    bg="white" 
                    p={6} 
                    borderRadius="xl" 
                    shadow="lg"
                    borderWidth="1px"
                    borderColor="gray.200"
                    transition="all 0.3s"
                    _hover={{
                      shadow: "xl",
                      borderColor: "gray.300"
                    }}
                  >
                    <Heading 
                      as="h3" 
                      size="md" 
                      mb={5} 
                      color="black"
                      display="flex"
                      alignItems="center"
                    >
                      <Icon as={FiCalendar} mr={3} color="black" />
                      Join this Hackathon
                    </Heading>
                    <VStack spacing={4} align="stretch">
                      <Button
                        colorScheme="blue"
                        size="lg"
                        as="a"
                        href={hackathon.registration_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        leftIcon={<FiExternalLink color="black" />}
                        shadow="md"
                        _hover={{ 
                          transform: "translateY(-2px)",
                          shadow: "lg"
                        }}
                        transition="all 0.2s"
                      >
                        Register Now
                      </Button>
                      <Text fontSize="sm" textAlign="center" color="black">
                        Registration {hackathon.registration_deadline 
                          ? `closes on ${formatDate(hackathon.registration_deadline)}` 
                          : 'is open now'}
                      </Text>
                    </VStack>
                  </Box>
                )}

                {/* Hackathon Info Card */}
                <Box 
                  bg="white" 
                  p={6} 
                  borderRadius="xl" 
                  shadow="lg"
                  borderWidth="1px"
                  borderColor="gray.200"
                  transition="all 0.3s"
                  _hover={{
                    shadow: "xl",
                    borderColor: "gray.300"
                  }}
                >
                  <Heading 
                    as="h3" 
                    size="md" 
                    mb={5} 
                    color="black"
                    display="flex"
                    alignItems="center"
                  >
                    <Icon as={FiInfo} mr={3} color="black" />
                    Event Details
                  </Heading>
                  <SimpleGrid columns={1} spacing={5}>
                    <HStack spacing={4}>
                      <Icon as={FiCalendar} color="black" boxSize={6} />
                      <Box>
                        <Text fontSize="sm" color="black" fontWeight="medium">
                          Duration
                        </Text>
                        <Text fontWeight="semibold" fontSize="md" color="black">
                          {formatDate(hackathon.start_date)} - {formatDate(hackathon.end_date)}
                        </Text>
                      </Box>
                    </HStack>
                    
                    <HStack spacing={4}>
                      <Icon as={FiMapPin} color="black" boxSize={6} />
                      <Box>
                        <Text fontSize="sm" color="black" fontWeight="medium">
                          Location
                        </Text>
                        <Text fontWeight="semibold" fontSize="md" color="black">{hackathon.location}</Text>
                      </Box>
                    </HStack>
                    
                    <HStack spacing={4}>
                      <Icon as={FiLayout} color="black" boxSize={6} />
                      <Box>
                        <Text fontSize="sm" color="black" fontWeight="medium">
                          Format
                        </Text>
                        <Text fontWeight="semibold" fontSize="md" color="black">{hackathon.format}</Text>
                      </Box>
                    </HStack>
                    
                    {hackathon.prize && (
                      <HStack spacing={4}>
                        <Icon as={FiAward} color="green" boxSize={6} />
                        <Box>
                          <Text fontSize="sm" color="black" fontWeight="medium">
                            Prize Pool
                          </Text>
                          <Text fontWeight="semibold" fontSize="md" color="black">{hackathon.prize}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    {hackathon.participants && (
                      <HStack spacing={4}>
                        <Icon as={FiUsers} color="black" boxSize={6} />
                        <Box>
                          <Text fontSize="sm" color="black" fontWeight="medium">
                            Expected Participants
                          </Text>
                          <Text fontWeight="semibold" fontSize="md" color="black">{hackathon.participants}+</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    <HStack spacing={4}>
                      <Icon as={FiUser} color="black" boxSize={6} />
                      <Box>
                        <Text fontSize="sm" color="black" fontWeight="medium">
                          Organizer
                        </Text>
                        <Text fontWeight="semibold" fontSize="md" color="black">{hackathon.organizer}</Text>
                      </Box>
                    </HStack>
                  </SimpleGrid>
                </Box>

                {/* Contact Card */}
                <Box 
                  bg="white" 
                  p={6} 
                  borderRadius="xl" 
                  shadow="lg"
                  borderWidth="1px"
                  borderColor="gray.200"
                  transition="all 0.3s"
                  _hover={{
                    shadow: "xl",
                    borderColor: "gray.300"
                  }}
                >
                  <Heading 
                    as="h3" 
                    size="md" 
                    mb={5} 
                    color="black"
                    display="flex"
                    alignItems="center"
                  >
                    <Icon as={FiMail} mr={3} color="black" />
                    Contact Information
                  </Heading>
                  <VStack spacing={5} align="stretch">
                    <HStack spacing={4}>
                      <Icon as={FiMail} color="black" boxSize={6} />
                      <Box>
                        <Text fontSize="sm" color="black" fontWeight="medium">
                          Email
                        </Text>
                        <Link 
                          href={`mailto:${hackathon.contact_email}`} 
                          color="black"
                          fontWeight="semibold"
                          fontSize="md"
                          _hover={{ color: "black" }}
                        >
                          {hackathon.contact_email}
                        </Link>
                      </Box>
                    </HStack>
                    
                    {hackathon.website && (
                      <HStack spacing={4}>
                        <Icon as={FiGlobe} color="black" boxSize={6} />
                        <Box>
                          <Text fontSize="sm" color="black" fontWeight="medium">
                            Website
                          </Text>
                          <Link 
                            href={hackathon.website} 
                            isExternal 
                            color="black"
                            fontWeight="semibold"
                            fontSize="md"
                            display="flex"
                            alignItems="center"
                            _hover={{ color: "black" }}
                          >
                            Visit website
                            <Icon as={FiExternalLink} ml={1} fontSize="sm" color="black" />
                          </Link>
                        </Box>
                      </HStack>
                    )}
                  </VStack>
                </Box>

                {/* Report Card */}
                <Box 
                  bg="white" 
                  p={6} 
                  borderRadius="xl" 
                  shadow="md"
                  borderWidth="1px"
                  borderColor="gray.200"
                >
                  <VStack spacing={4} align="stretch">
                    <Button
                      variant="outline"
                      leftIcon={<FiFlag color="black" />}
                      size="md"
                      fontWeight="medium"
                      color="black"
                      borderColor="black"
                      _hover={{
                        bg: "gray.50",
                        color: "black",
                        borderColor: "black"
                      }}
                    >
                      Report this Hackathon
                    </Button>
                  </VStack>
                </Box>
              </VStack>
            </Box>
          </Flex>
        </SlideFade>
      </Container>
    </Box>
  );
};

export default HackathonDetailPage; 