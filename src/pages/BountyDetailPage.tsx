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
  List,
  ListItem,
  ListIcon,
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
  FiBriefcase,
  FiMail,
  FiGlobe,
  FiList,
  FiFileText,
  FiExternalLink,
  FiTarget,
} from 'react-icons/fi';
import { getBountyById, Bounty } from '../supabase/content';

const BountyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [bounty, setBounty] = useState<Bounty | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    const fetchBounty = async () => {
      if (!id) {
        setError('No bounty ID provided');
        setLoading(false);
        return;
      }

      try {
        const bountyData = await getBountyById(id);
        if (bountyData) {
          setBounty(bountyData);
        } else {
          setError('Bounty not found');
        }
      } catch (err) {
        setError('Error loading bounty details');
        toast({
          title: 'Error',
          description: 'Unable to load bounty details. Please try again later.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        console.error('Error fetching bounty:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBounty();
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
          <Text fontSize="lg" color="black">Loading bounty details...</Text>
        </VStack>
      </Center>
    );
  }

  if (error || !bounty) {
    return (
      <Box py={12}>
        <Container maxW="container.xl">
          <SlideFade in={true} offsetY="20px">
            <Button
              as={RouterLink}
              to="/bounties"
              variant="ghost"
              leftIcon={<FiArrowLeft color="black" />}
              mb={8}
              size="md"
              fontWeight="medium"
              color="black"
              _hover={{ transform: "translateX(-4px)", bg: "gray.200" }}
              transition="all 0.2s"
            >
              Back to Bounties
            </Button>
            <Center minHeight="40vh">
              <VStack spacing={6}>
                <Icon as={FiFlag} boxSize={16} color="black" />
                <Heading size="xl" color="black">{error || 'Bounty not found'}</Heading>
                <Text fontSize="lg" color="black" maxW="500px" textAlign="center">
                  The bounty you're looking for couldn't be loaded or doesn't exist.
                </Text>
                <Button 
                  as={RouterLink} 
                  to="/bounties" 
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
                  View All Bounties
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
            to="/bounties"
            variant="ghost"
            leftIcon={<FiArrowLeft color="black" />}
            mb={8}
            size="md"
            fontWeight="medium"
            color="black"
            _hover={{ transform: "translateX(-4px)", bg: "gray.200" }}
            transition="all 0.2s"
          >
            Back to Bounties
          </Button>

          <Flex direction={{ base: 'column', lg: 'row' }} gap={8}>
            {/* Main Content */}
            <Box flex="1">
              <Box 
                bg="white" 
                borderRadius="lg" 
                shadow="md"
                overflow="hidden"
                borderWidth="1px"
                borderColor="gray.200"
                transition="all 0.3s"
                _hover={{
                  shadow: "lg",
                  borderColor: "gray.300"
                }}
              >
                {/* Header */}
                <Box p={6} bg="white" borderBottom="1px" borderColor="gray.200" position="relative">
                  <Box 
                    position="absolute" 
                    top={0} 
                    left={0} 
                    right={0} 
                    height="4px" 
                    bg="black" 
                  />
                  <Flex direction={{ base: 'column', md: 'row' }} align={{ base: 'flex-start', md: 'center' }} gap={5}>
                    <Avatar 
                      size="xl" 
                      name={bounty.company} 
                      src={bounty.profiles?.avatar_url || bounty.logo} 
                      mr={{ md: 5 }} 
                      borderRadius="md"
                      bg="white"
                      borderWidth="1px"
                      borderColor="gray.200"
                      shadow="sm"
                    />
                    
                    <Box flex="1">
                      <Heading 
                        as="h1" 
                        size="lg" 
                        mb={2} 
                        color="black"
                        lineHeight="1.2"
                        fontWeight="700"
                      >
                        {bounty.title}
                      </Heading>
                      
                      <HStack mb={3} spacing={3}>
                        <Text 
                          fontWeight="medium" 
                          fontSize="md" 
                          color="black"
                          display="flex"
                          alignItems="center"
                        >
                          <Icon as={FiUsers} mr={1.5} color="black" />
                          {bounty.company}
                        </Text>
                        {bounty.website && (
                          <Link 
                            href={bounty.website} 
                            isExternal 
                            color="black" 
                            fontSize="sm"
                            display="flex"
                            alignItems="center"
                            fontWeight="medium"
                            _hover={{
                              textDecoration: "none",
                              color: "black"
                            }}
                          >
                            <Icon as={FiLink} mr={1} color="black" />
                            Visit Website
                            <Icon as={FiExternalLink} ml={0.5} fontSize="xs" color="black" />
                          </Link>
                        )}
                      </HStack>
                      
                      <Flex wrap="wrap" gap={2} mt={1}>
                        <Tag 
                          size="md" 
                          bg="gray.200"
                          color="black"
                          borderRadius="full"
                          px={3}
                          py={1}
                        >
                          <TagLeftIcon as={FiBriefcase} color="black" boxSize="14px" />
                          <TagLabel fontWeight="medium">{bounty.type}</TagLabel>
                        </Tag>
                        <Tag 
                          size="md" 
                          bg="gray.200"
                          color="black"
                          borderRadius="full"
                          px={3}
                          py={1}
                        >
                          <TagLeftIcon as={FiTag} color="black" boxSize="14px" />
                          <TagLabel fontWeight="medium">{bounty.category}</TagLabel>
                        </Tag>
                        {bounty.location && (
                          <Tag 
                            size="md" 
                            bg="gray.200"
                            color="black"
                            borderRadius="full"
                            px={3}
                            py={1}
                          >
                            <TagLeftIcon as={FiMapPin} color="black" boxSize="14px" />
                            <TagLabel fontWeight="medium">{bounty.location}</TagLabel>
                          </Tag>
                        )}
                        {bounty.payment && (
                          <Tag 
                            size="md" 
                            bg="gray.200" 
                            color="black"
                            borderRadius="full"
                            px={3}
                            py={1}
                          >
                            <TagLeftIcon as={FiDollarSign} color="black" boxSize="14px" />
                            <TagLabel fontWeight="medium">{bounty.payment}</TagLabel>
                          </Tag>
                        )}
                      </Flex>
                    </Box>
                    
                    <VStack spacing={3} align="stretch">
                      {bounty.application_url && (
                        <Button
                          bg="black"
                          color="white"
                          size="md"
                          as="a"
                          href={bounty.application_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          leftIcon={<FiExternalLink color="white" />}
                          shadow="sm"
                          _hover={{ 
                            transform: "translateY(-2px)",
                            shadow: "md",
                            bg: "gray.800"
                          }}
                          transition="all 0.2s"
                        >
                          Apply Now
                        </Button>
                      )}
                      
                      {bounty.deadline && (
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
                            <Text fontWeight="medium" fontSize="xs">{bounty.deadline}</Text>
                          </Flex>
                        </Box>
                      )}
                    </VStack>
                  </Flex>
                </Box>

                {/* Bounty Details */}
                <Box p={6}>
                  <VStack spacing={8} align="stretch">
                    {/* Description */}
                    <Box>
                      <Heading 
                        as="h2" 
                        size="md" 
                        mb={4} 
                        color="black"
                        display="flex"
                        alignItems="center"
                        borderBottom="2px"
                        borderColor="gray.200"
                        pb={2}
                      >
                        Description
                      </Heading>
                      <Text 
                        mb={4} 
                        color="black" 
                        whiteSpace="pre-wrap"
                        fontSize="md"
                        lineHeight="tall"
                      >
                        {bounty.description}
                      </Text>
                    </Box>

                    {/* Requirements */}
                    {bounty.requirements && (
                      <>
                        <Divider borderColor="gray.300" />
                        <Box>
                          <Heading 
                            as="h2" 
                            size="md" 
                            mb={4} 
                            color="black"
                            display="flex"
                            alignItems="center"
                            borderBottom="2px"
                            borderColor="gray.200"
                            pb={2}
                          >
                            <Icon as={FiTarget} mr={2} color="black" />
                            Requirements
                          </Heading>
                          <Text 
                            mb={4} 
                            color="black" 
                            whiteSpace="pre-wrap"
                            fontSize="md"
                            lineHeight="tall"
                          >
                            {bounty.requirements}
                          </Text>
                        </Box>
                      </>
                    )}

                    {/* Responsibilities */}
                    {bounty.responsibilities && (
                      <>
                        <Divider borderColor="gray.300" />
                        <Box>
                          <Heading 
                            as="h2" 
                            size="md" 
                            mb={4} 
                            color="black"
                            display="flex"
                            alignItems="center"
                            borderBottom="2px"
                            borderColor="gray.200"
                            pb={2}
                          >
                            <Icon as={FiList} mr={2} color="black" />
                            Responsibilities
                          </Heading>
                          <Text 
                            mb={4} 
                            color="black" 
                            whiteSpace="pre-wrap"
                            fontSize="md"
                            lineHeight="tall"
                          >
                            {bounty.responsibilities}
                          </Text>
                        </Box>
                      </>
                    )}

                    {/* Skills */}
                    {bounty.skills && bounty.skills.length > 0 && (
                      <>
                        <Divider borderColor="gray.300" />
                        <Box>
                          <Heading 
                            as="h2" 
                            size="md" 
                            mb={4} 
                            color="black"
                            display="flex"
                            alignItems="center"
                            borderBottom="2px"
                            borderColor="gray.200"
                            pb={2}
                          >
                            <Icon as={FiCheckCircle} mr={2} color="black" />
                            Required Skills
                          </Heading>
                          <Flex wrap="wrap" gap={2} mt={2}>
                            {bounty.skills.map((skill, index) => (
                              <Tag 
                                key={index} 
                                size="md" 
                                bg="gray.200" 
                                color="black" 
                                borderRadius="full"
                                py={1.5}
                                px={3}
                                fontWeight="medium"
                                _hover={{
                                  bg: "gray.100"
                                }}
                                transition="all 0.2s"
                              >
                                {skill}
                              </Tag>
                            ))}
                          </Flex>
                        </Box>
                      </>
                    )}
                  </VStack>
                </Box>
              </Box>
            </Box>

            {/* Sidebar */}
            <Box w={{ base: '100%', lg: '350px' }}>
              <VStack spacing={5} align="stretch" position={{ lg: 'sticky' }} top="100px">
                {/* Apply Card */}
                {bounty.application_url && (
                  <Box 
                    bg="white" 
                    p={5} 
                    borderRadius="md" 
                    shadow="sm"
                    borderWidth="1px"
                    borderColor="gray.200"
                    transition="all 0.3s"
                    _hover={{
                      shadow: "md",
                      borderColor: "gray.300"
                    }}
                  >
                    <Heading 
                      as="h3" 
                      size="sm" 
                      mb={4} 
                      color="black"
                      display="flex"
                      alignItems="center"
                      pb={2}
                      borderBottom="1px"
                      borderColor="gray.200"
                    >
                      <Icon as={FiBriefcase} mr={2} color="black" />
                      Apply for this Bounty
                    </Heading>
                    <VStack spacing={4} align="stretch">
                      <Button
                        bg="black"
                        color="white"
                        size="md"
                        as="a"
                        href={bounty.application_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        shadow="sm"
                        leftIcon={<FiExternalLink color="white" />}
                        _hover={{ 
                          transform: "translateY(-2px)",
                          shadow: "md",
                          bg: "gray.800"
                        }}
                        transition="all 0.2s"
                      >
                        Apply Now
                      </Button>
                      <Text fontSize="sm" textAlign="center" color="black">
                        or contact directly at{' '}
                        <Link 
                          href={`mailto:${bounty.contact_email}`} 
                          color="black"
                          fontWeight="bold"
                          textDecoration="underline"
                          _hover={{ color: "black" }}
                        >
                          {bounty.contact_email}
                        </Link>
                      </Text>
                    </VStack>
                  </Box>
                )}

                {/* Bounty Info Card */}
                <Box 
                  bg="white" 
                  p={5} 
                  borderRadius="md" 
                  shadow="sm"
                  borderWidth="1px"
                  borderColor="gray.200"
                  transition="all 0.3s"
                  _hover={{
                    shadow: "md",
                    borderColor: "gray.300"
                  }}
                >
                  <Heading 
                    as="h3" 
                    size="sm" 
                    mb={4} 
                    color="black"
                    display="flex"
                    alignItems="center"
                    pb={2}
                    borderBottom="1px"
                    borderColor="gray.200"
                  >
                    <Icon as={FiBriefcase} mr={2} color="black" />
                    Bounty Details
                  </Heading>
                  <SimpleGrid columns={1} spacing={4}>
                    {bounty.payment && (
                      <HStack spacing={3}>
                        <Icon as={FiDollarSign} color="black" boxSize={5} />
                        <Box>
                          <Text fontSize="xs" color="black" fontWeight="medium">
                            Payment
                          </Text>
                          <Text fontWeight="bold" fontSize="sm" color="black">{bounty.payment}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    {bounty.deadline && (
                      <HStack spacing={3}>
                        <Icon as={FiCalendar} color="black" boxSize={5} />
                        <Box>
                          <Text fontSize="xs" color="black" fontWeight="medium">
                            Deadline
                          </Text>
                          <Text fontWeight="bold" fontSize="sm" color="black">{bounty.deadline}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    {bounty.location && (
                      <HStack spacing={3}>
                        <Icon as={FiMapPin} color="black" boxSize={5} />
                        <Box>
                          <Text fontSize="xs" color="black" fontWeight="medium">
                            Location
                          </Text>
                          <Text fontWeight="bold" fontSize="sm" color="black">{bounty.location}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    <HStack spacing={3}>
                      <Icon as={FiUsers} color="black" boxSize={5} />
                      <Box>
                        <Text fontSize="xs" color="black" fontWeight="medium">
                          Company
                        </Text>
                        <Text fontWeight="bold" fontSize="sm" color="black">{bounty.company}</Text>
                      </Box>
                    </HStack>
                  </SimpleGrid>
                </Box>

                {/* Contact Card */}
                <Box 
                  bg="white" 
                  p={5} 
                  borderRadius="md" 
                  shadow="sm"
                  borderWidth="1px"
                  borderColor="gray.200"
                  transition="all 0.3s"
                  _hover={{
                    shadow: "md",
                    borderColor: "gray.300"
                  }}
                >
                  <Heading 
                    as="h3" 
                    size="sm" 
                    mb={4} 
                    color="black"
                    display="flex"
                    alignItems="center"
                    pb={2}
                    borderBottom="1px"
                    borderColor="gray.200"
                  >
                    <Icon as={FiMail} mr={2} color="black" />
                    Contact Information
                  </Heading>
                  <VStack spacing={4} align="stretch">
                    <HStack spacing={3}>
                      <Icon as={FiMail} color="black" boxSize={5} />
                      <Box>
                        <Text fontSize="xs" color="black" fontWeight="medium">
                          Email
                        </Text>
                        <Link 
                          href={`mailto:${bounty.contact_email}`} 
                          color="black"
                          fontWeight="medium"
                          fontSize="sm"
                          _hover={{ color: "black", textDecoration: "underline" }}
                        >
                          {bounty.contact_email}
                        </Link>
                      </Box>
                    </HStack>
                    
                    {bounty.website && (
                      <HStack spacing={3}>
                        <Icon as={FiGlobe} color="black" boxSize={5} />
                        <Box>
                          <Text fontSize="xs" color="black" fontWeight="medium">
                            Website
                          </Text>
                          <Link 
                            href={bounty.website} 
                            isExternal 
                            color="black"
                            fontWeight="medium"
                            fontSize="sm"
                            display="flex"
                            alignItems="center"
                            _hover={{ color: "black", textDecoration: "underline" }}
                          >
                            Visit website
                            <Icon as={FiExternalLink} ml={1} fontSize="xs" color="black" />
                          </Link>
                        </Box>
                      </HStack>
                    )}
                  </VStack>
                </Box>

                {/* Report Card */}
                <Box 
                  bg="white" 
                  p={5} 
                  borderRadius="md" 
                  shadow="sm"
                  borderWidth="1px"
                  borderColor="gray.200"
                >
                  <VStack spacing={4} align="stretch">
                    <Button
                      variant="outline"
                      leftIcon={<FiFlag color="black" />}
                      size="sm"
                      fontWeight="medium"
                      color="black"
                      borderColor="black"
                      _hover={{
                        bg: "gray.50",
                        color: "black",
                        borderColor: "black"
                      }}
                    >
                      Report this Bounty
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

export default BountyDetailPage; 