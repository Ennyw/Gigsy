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
  useDisclosure,
  Collapse,
  SlideFade,
  Image,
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
  FiLayers,
  FiMail,
  FiGlobe,
  FiExternalLink,
  FiChevronDown,
  FiChevronUp,
} from 'react-icons/fi';
import { getProjectById, Project } from '../supabase/content';

const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isOpen: isContactOpen, onToggle: onContactToggle } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) {
        setError('No project ID provided');
        setLoading(false);
        return;
      }

      try {
        const projectData = await getProjectById(id);
        if (projectData) {
          setProject(projectData);
        } else {
          setError('Project not found');
        }
      } catch (err) {
        setError('Error loading project details');
        toast({
          title: 'Error',
          description: 'Unable to load project details. Please try again later.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        console.error('Error fetching project:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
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
          <Text fontSize="lg" color="black">Loading project details...</Text>
        </VStack>
      </Center>
    );
  }

  if (error || !project) {
    return (
      <Box py={12}>
        <Container maxW="container.xl">
          <SlideFade in={true} offsetY="20px">
            <Button
              as={RouterLink}
              to="/projects"
              variant="ghost"
              leftIcon={<FiArrowLeft color="black" />}
              mb={8}
              size="md"
              fontWeight="medium"
              color="black"
              _hover={{ transform: "translateX(-4px)", bg: "gray.200" }}
              transition="all 0.2s"
            >
              Back to Projects
            </Button>
            <Center minHeight="40vh">
              <VStack spacing={6}>
                <Icon as={FiFlag} boxSize={16} color="black" />
                <Heading size="xl" color="black">{error || 'Project not found'}</Heading>
                <Text fontSize="lg" color="black" maxW="500px" textAlign="center">
                  The project you're looking for couldn't be loaded or doesn't exist.
                </Text>
                <Button 
                  as={RouterLink} 
                  to="/projects" 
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
                  View All Projects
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
            to="/projects"
            variant="ghost"
            leftIcon={<FiArrowLeft color="black" />}
            mb={8}
            size="md"
            fontWeight="medium"
            color="black"
            _hover={{ transform: "translateX(-4px)", bg: "gray.200" }}
            transition="all 0.2s"
          >
            Back to Projects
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
                  
                  <Flex 
                    direction={{ base: 'column', md: 'row' }} 
                    align={{ base: 'flex-start', md: 'center' }} 
                    gap={5}
                  >
                    <Avatar 
                      size="xl" 
                      name={project.company} 
                      src={project.profiles?.avatar_url || project.logo} 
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
                        {project.title}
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
                          {project.company}
                        </Text>
                        {project.website && (
                          <Link 
                            href={project.website} 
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
                          <TagLeftIcon as={FiTag} color="black" boxSize="14px" />
                          <TagLabel fontWeight="medium">{project.type}</TagLabel>
                        </Tag>
                        <Tag 
                          size="md" 
                          bg="gray.200"
                          color="black"
                          borderRadius="full"
                          px={3}
                          py={1}
                        >
                          <TagLeftIcon as={FiLayers} color="black" boxSize="14px" />
                          <TagLabel fontWeight="medium">{project.category}</TagLabel>
                        </Tag>
                        {project.location && (
                          <Tag 
                            size="md" 
                            bg="gray.200"
                            color="black"
                            borderRadius="full"
                            px={3}
                            py={1}
                          >
                            <TagLeftIcon as={FiMapPin} color="black" boxSize="14px" />
                            <TagLabel fontWeight="medium">{project.location}</TagLabel>
                          </Tag>
                        )}
                        {project.payment && (
                          <Tag 
                            size="md" 
                            bg="gray.200" 
                            color="black"
                            borderRadius="full"
                            px={3}
                            py={1}
                          >
                            <TagLeftIcon as={FiDollarSign} color="black" boxSize="14px" />
                            <TagLabel fontWeight="medium">{project.payment}</TagLabel>
                          </Tag>
                        )}
                      </Flex>
                    </Box>
                    
                    {project.deadline && (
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
                          <Text fontWeight="medium" fontSize="xs">{project.deadline}</Text>
                        </Flex>
                      </Box>
                    )}
                  </Flex>
                </Box>

                {/* Project Details */}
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
                        {project.description}
                      </Text>
                    </Box>

                    {project.skills && project.skills.length > 0 && (
                      <>
                        <Divider borderColor="gray.300" />
                        {/* Skills */}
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
                            Skills & Technologies
                          </Heading>
                          <Flex wrap="wrap" gap={2} mt={2}>
                            {project.skills.map((skill, index) => (
                              <Tag 
                                key={index} 
                                size="md" 
                                bg="gray.200" 
                                color="black" 
                                variant="subtle"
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
                          href={`mailto:${project.contact_email}`} 
                          color="black"
                          fontWeight="medium"
                          fontSize="sm"
                          _hover={{ color: "black", textDecoration: "underline" }}
                        >
                          {project.contact_email}
                        </Link>
                      </Box>
                    </HStack>
                    
                    {project.website && (
                      <HStack spacing={3}>
                        <Icon as={FiGlobe} color="black" boxSize={5} />
                        <Box>
                          <Text fontSize="xs" color="black" fontWeight="medium">
                            Website
                          </Text>
                          <Link 
                            href={project.website} 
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

                {/* Project Info Card */}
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
                    <Icon as={FiLayers} mr={2} color="black" />
                    Project Details
                  </Heading>
                  <SimpleGrid columns={1} spacing={4}>
                    {project.payment && (
                      <HStack spacing={3}>
                        <Icon as={FiDollarSign} color="black" boxSize={5} />
                        <Box>
                          <Text fontSize="xs" color="black" fontWeight="medium">
                            Payment
                          </Text>
                          <Text fontWeight="bold" fontSize="sm" color="black">{project.payment}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    {project.deadline && (
                      <HStack spacing={3}>
                        <Icon as={FiCalendar} color="black" boxSize={5} />
                        <Box>
                          <Text fontSize="xs" color="black" fontWeight="medium">
                            Deadline
                          </Text>
                          <Text fontWeight="bold" fontSize="sm" color="black">{project.deadline}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    {project.location && (
                      <HStack spacing={3}>
                        <Icon as={FiMapPin} color="black" boxSize={5} />
                        <Box>
                          <Text fontSize="xs" color="black" fontWeight="medium">
                            Location
                          </Text>
                          <Text fontWeight="bold" fontSize="sm" color="black">{project.location}</Text>
                        </Box>
                      </HStack>
                    )}
                    
                    <HStack spacing={3}>
                      <Icon as={FiUsers} color="black" boxSize={5} />
                      <Box>
                        <Text fontSize="xs" color="black" fontWeight="medium">
                          Company/Organization
                        </Text>
                        <Text fontWeight="bold" fontSize="sm" color="black">{project.company}</Text>
                      </Box>
                    </HStack>
                  </SimpleGrid>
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
                      Report this Project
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

export default ProjectDetailPage; 