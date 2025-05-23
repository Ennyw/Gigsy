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
} from '@chakra-ui/react';
import {
  FiMapPin,
  FiDollarSign,
  FiCalendar,
  FiArrowLeft,
  FiCheckCircle,
  FiUsers,
  FiFlag,
  FiTag,
  FiLink,
  FiClock,
  FiGift,
  FiMail,
  FiGlobe,
  FiFileText,
  FiExternalLink,
  FiArchive,
} from 'react-icons/fi';
import { getGrantById, Grant } from '../supabase/content';

const GrantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [grant, setGrant] = useState<Grant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    const fetchGrant = async () => {
      if (!id) {
        setError('No grant ID provided');
        setLoading(false);
        return;
      }

      try {
        const grantData = await getGrantById(id);
        if (grantData) {
          setGrant(grantData);
        } else {
          setError('Grant not found');
        }
      } catch (err) {
        setError('Error loading grant details');
        toast({
          title: 'Error',
          description: 'Unable to load grant details. Please try again later.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        console.error('Error fetching grant:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchGrant();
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
          <Text fontSize="lg" color="black">Loading grant details...</Text>
        </VStack>
      </Center>
    );
  }

  if (error || !grant) {
    return (
      <Box py={12}>
        <Container maxW="container.xl">
          <SlideFade in={true} offsetY="20px">
            <Button
              as={RouterLink}
              to="/grants"
              variant="ghost"
              leftIcon={<FiArrowLeft color="black" />}
              mb={8}
              size="md"
              fontWeight="medium"
              color="black"
              _hover={{ transform: "translateX(-4px)", bg: "gray.200" }}
              transition="all 0.2s"
            >
              Back to Grants
            </Button>
            <Center minHeight="40vh">
              <VStack spacing={6}>
                <Icon as={FiFlag} boxSize={16} color="black" />
                <Heading size="xl" color="black">{error || 'Grant not found'}</Heading>
                <Text fontSize="lg" color="black" maxW="500px" textAlign="center">
                  The grant you're looking for couldn't be loaded or doesn't exist.
                </Text>
                <Button 
                  as={RouterLink} 
                  to="/grants" 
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
                  View All Grants
                </Button>
              </VStack>
            </Center>
          </SlideFade>
        </Container>
      </Box>
    );
  }

  return (
    <Box py={10} bg="gray.50">
      <Container maxW="container.xl">
        <SlideFade in={true} offsetY="20px">
          <Button
            as={RouterLink}
            to="/grants"
            variant="ghost"
            leftIcon={<FiArrowLeft color="black" />}
            mb={8}
            size="md"
            fontWeight="medium"
            color="black"
            _hover={{ transform: "translateX(-4px)", bg: "gray.200" }}
            transition="all 0.2s"
          >
            Back to Grants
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
                borderColor="gray.100"
                transition="all 0.3s"
                _hover={{
                  shadow: "2xl",
                  borderColor: "teal.100"
                }}
              >
                {/* Header */}
                <Box p={8} bg="teal.50" borderBottom="1px" borderColor="gray.200" position="relative">
                  <Box 
                    position="absolute" 
                    top={0} 
                    left={0} 
                    right={0} 
                    height="6px" 
                    bgGradient="linear(to-r, teal.400, teal.600)" 
                  />
                  <Flex direction={{ base: 'column', md: 'row' }} align={{ base: 'flex-start', md: 'center' }} gap={6}>
                    <Avatar 
                      size="2xl" 
                      name={grant.organization} 
                      src={grant.profiles?.avatar_url || grant.logo} 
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
                        {grant.title}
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
                          {grant.organization}
                        </Text>
                        {grant.website && (
                          <Link 
                            href={grant.website} 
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
                          colorScheme="teal"
                          borderRadius="full"
                          px={4}
                          py={2}
                          shadow="sm"
                        >
                          <TagLeftIcon as={FiGift} boxSize="18px" color="black" />
                          <TagLabel fontWeight="medium" color="black">Grant</TagLabel>
                        </Tag>
                        <Tag 
                          size="lg" 
                          colorScheme="blue"
                          borderRadius="full"
                          px={4}
                          py={2}
                          shadow="sm"
                        >
                          <TagLeftIcon as={FiTag} boxSize="18px" color="black" />
                          <TagLabel fontWeight="medium" color="black">{grant.category}</TagLabel>
                        </Tag>
                        {grant.funding_amount && (
                          <Tag 
                            size="lg" 
                            variant="subtle" 
                            colorScheme="green"
                            borderRadius="full"
                            px={4}
                            py={2}
                            shadow="sm"
                          >
                            <TagLeftIcon as={FiDollarSign} boxSize="18px" color="black" />
                            <TagLabel fontWeight="medium" color="black">{grant.funding_amount}</TagLabel>
                          </Tag>
                        )}
                      </Flex>
                    </Box>
                    
                    <VStack spacing={3} align="stretch">
                      {grant.website && (
                        <Button
                          colorScheme="teal"
                          size="lg"
                          as="a"
                          href={grant.website}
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
                          Apply for Grant
                        </Button>
                      )}
                      
                      {grant.deadline && (
                        <Box
                          py={1.5} 
                          px={2.5}
                          bg="white"
                          borderRadius="md"
                          border="1px"
                          borderColor="gray.200"
                          shadow="sm"
                          alignSelf={{ base: 'flex-start', md: 'center' }}
                          maxW="180px"
                        >
                          <Text fontSize="xs" color="black" mb={0.5} fontWeight="medium">
                            Deadline
                          </Text>
                          <Flex align="center" color="black">
                            <Icon as={FiCalendar} mr={1} color="black" boxSize={3.5} />
                            <Text fontWeight="medium" fontSize="xs">{grant.deadline}</Text>
                          </Flex>
                        </Box>
                      )}
                    </VStack>
                  </Flex>
                </Box>

                {/* Grant Details */}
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
                          bg: 'teal.500',
                        }}
                      >
                        <Icon as={FiFileText} mr={3} color="black" />
                        Description
                      </Heading>
                      <Text 
                        mb={4} 
                        color="black" 
                        whiteSpace="pre-wrap"
                        fontSize="lg"
                        lineHeight="tall"
                      >
                        {grant.description}
                      </Text>
                    </Box>

                    {/* Tags */}
                    {grant.tags && grant.tags.length > 0 && (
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
                              bg: 'teal.500',
                            }}
                          >
                            <Icon as={FiTag} mr={3} color="black" />
                            Focus Areas
                          </Heading>
                          <Flex wrap="wrap" gap={3} mt={2}>
                            {grant.tags.map((tag, index) => (
                              <Tag 
                                key={index} 
                                size="lg" 
                                colorScheme="teal" 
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
                                {tag}
                              </Tag>
                            ))}
                          </Flex>
                        </Box>
                      </>
                    )}

                    {/* Application Process */}
                    {grant.application_type && (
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
                              bg: 'teal.500',
                            }}
                          >
                            <Icon as={FiArchive} mr={3} color="black" />
                            Application Process
                          </Heading>
                          <Box 
                            p={5} 
                            borderRadius="lg" 
                            bg="teal.50" 
                            mt={4}
                            borderLeft="4px solid"
                            borderColor="teal.400"
                          >
                            <HStack mb={3}>
                              <Text fontWeight="bold" color="black">Application Type:</Text>
                              <Badge 
                                colorScheme="teal" 
                                fontSize="md" 
                                py={1} 
                                px={3}
                                borderRadius="full"
                              >
                                {grant.application_type}
                              </Badge>
                            </HStack>
                            <Text 
                              color="black"
                              fontSize="md"
                              lineHeight="tall"
                            >
                              For detailed application instructions, please visit the organization's website
                              or contact them directly using the information provided.
                            </Text>
                          </Box>
                        </Box>
                      </>
                    )}
                  </VStack>
                </Box>
              </Box>
            </Box>

            {/* Sidebar */}
            <Box w={{ base: '100%', lg: '380px' }}>
              <VStack spacing={6} align="stretch" position={{ lg: 'sticky' }} top="100px">
                {/* Apply Card */}
                {grant.website && (
                  <Box 
                    bg="white" 
                    p={6} 
                    borderRadius="xl" 
                    shadow="lg"
                    borderWidth="1px"
                    borderColor="gray.100"
                    transition="all 0.3s"
                    _hover={{
                      shadow: "xl",
                      borderColor: "teal.100"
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
                      <Icon as={FiGift} mr={3} color="black" />
                      Apply for this Grant
                    </Heading>
                    <VStack spacing={4} align="stretch">
                      <Button
                        colorScheme="teal"
                        size="lg"
                        as="a"
                        href={grant.website}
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
                        Visit Application Page
                      </Button>
                      <Text fontSize="sm" textAlign="center" color="black">
                        or contact directly at{' '}
                        <Link 
                          href={`mailto:${grant.contact_email}`} 
                          color="black"
                          fontWeight="semibold"
                          _hover={{ color: "black" }}
                        >
                          {grant.contact_email}
                        </Link>
                      </Text>
                    </VStack>
                  </Box>
                )}

                {/* Grant Info Card */}
                <Box 
                  bg="white" 
                  p={6} 
                  borderRadius="xl" 
                  shadow="lg"
                  borderWidth="1px"
                  borderColor="gray.100"
                  transition="all 0.3s"
                  _hover={{
                    shadow: "xl",
                    borderColor: "teal.100"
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
                    <Icon as={FiGift} mr={3} color="black" />
                    Grant Details
                  </Heading>
                  <SimpleGrid columns={1} spacing={5}>
                    {grant.funding_amount && (
                      <HStack spacing={4}>
                        <Icon as={FiDollarSign} color="black" boxSize={6} />
                        <Box>
                          <Text fontSize="sm" color="black" fontWeight="medium">
                            Funding Amount
                          </Text>
                          <Text fontWeight="semibold" fontSize="md" color="black">{grant.funding_amount}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    {grant.deadline && (
                      <HStack spacing={4}>
                        <Icon as={FiCalendar} color="black" boxSize={6} />
                        <Box>
                          <Text fontSize="sm" color="black" fontWeight="medium">
                            Application Deadline
                          </Text>
                          <Text fontWeight="semibold" fontSize="md" color="black">{grant.deadline}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    {grant.application_type && (
                      <HStack spacing={4}>
                        <Icon as={FiFileText} color="black" boxSize={6} />
                        <Box>
                          <Text fontSize="sm" color="black" fontWeight="medium">
                            Application Type
                          </Text>
                          <Text fontWeight="semibold" fontSize="md" color="black">{grant.application_type}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    <HStack spacing={4}>
                      <Icon as={FiUsers} color="black" boxSize={6} />
                      <Box>
                        <Text fontSize="sm" color="black" fontWeight="medium">
                          Organization
                        </Text>
                        <Text fontWeight="semibold" fontSize="md" color="black">{grant.organization}</Text>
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
                  borderColor="gray.100"
                  transition="all 0.3s"
                  _hover={{
                    shadow: "xl",
                    borderColor: "teal.100"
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
                          href={`mailto:${grant.contact_email}`} 
                          color="black"
                          fontWeight="semibold"
                          fontSize="md"
                          _hover={{ color: "black" }}
                        >
                          {grant.contact_email}
                        </Link>
                      </Box>
                    </HStack>
                    
                    {grant.website && (
                      <HStack spacing={4}>
                        <Icon as={FiGlobe} color="black" boxSize={6} />
                        <Box>
                          <Text fontSize="sm" color="black" fontWeight="medium">
                            Website
                          </Text>
                          <Link 
                            href={grant.website} 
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
                  borderColor="gray.100"
                >
                  <VStack spacing={4} align="stretch">
                    <Button
                      variant="outline"
                      leftIcon={<FiFlag color="black" />}
                      size="md"
                      fontWeight="medium"
                      color="black"
                      _hover={{
                        bg: "red.50",
                        color: "red.500",
                        borderColor: "red.500"
                      }}
                    >
                      Report this Grant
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

export default GrantDetailPage; 