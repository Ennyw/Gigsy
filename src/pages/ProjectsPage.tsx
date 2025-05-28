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
  useColorModeValue,
  VStack,
  Divider,
  Spinner,
  useToast,
} from '@chakra-ui/react';
import { 
  FiSearch, 
  FiFilter, 
  FiMapPin, 
  FiClock, 
  FiDollarSign, 
  FiUsers, 
  FiBriefcase,
  FiCalendar,
  FiLayers,
  FiArrowLeft,
  FiRefreshCw
} from 'react-icons/fi';
import { Link as RouterLink } from 'react-router-dom';
import { IconType } from 'react-icons';
import { getProjects, Project } from '../supabase/content';
import { useAuth } from '../contexts/AuthContext';

// Define props interface for ProjectCard component
interface ProjectCardProps {
  project: Project;
  featured?: boolean;
}

// Define props interface for StatBox component
interface StatBoxProps {
  label: string;
  value: string;
  icon: IconType;
  trend?: string;
  color: string;
  borderColor: string;
}

// Component for project card
const ProjectCard: React.FC<ProjectCardProps> = ({ project, featured = false }) => {
  return (
    <Box
      as={RouterLink}
      to={`/projects/${project.id}`}
      bg="white"
      p={featured ? 5 : 4}
      borderRadius="lg"
      boxShadow={featured ? 'md' : 'sm'}
      border="1px solid"
      borderColor={featured ? 'purple.500' : 'gray.100'}
      transition="all 0.2s"
      position="relative"
      overflow="hidden"
      height="100%"
      display="flex"
      flexDirection="column"
      cursor="pointer"
      textDecoration="none"
      _hover={{
        transform: 'translateY(-3px)',
        boxShadow: 'md',
        borderColor: featured ? 'purple.500' : 'purple.200',
        textDecoration: 'none'
      }}
      _focus={{
        outline: '2px solid',
        outlineColor: 'blue.500',
        outlineOffset: '2px'
      }}
      _before={featured ? {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '4px',
        bg: 'purple.500',
        zIndex: 1
      } : {}}
    >
      {featured && (
        <Box
          position="absolute"
          top={4}
          right={4}
          bg="purple.500"
          color="white"
          fontSize="xs"
          fontWeight="600"
          px={2}
          py={1}
          borderRadius="md"
          zIndex={2}
        >
          FEATURED
        </Box>
      )}
      
      <HStack mb={3} spacing={2}>
        <Avatar 
          size={featured ? "md" : "sm"} 
          name={project.company}
          src={project.profiles?.avatar_url || project.logo || undefined}
          bg="gray.100"
          borderRadius="md"
        />
        <Box>
          <Text fontWeight="600" fontSize="sm" fontFamily="Poppins" color="black">
            {project.profiles?.username || project.company}
          </Text>
          <Badge colorScheme="purple" fontSize="xs" py={0.5} px={1.5}>
            {project.type}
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
        color="black"
        >
          {project.title}
      </Heading>
      
      <Text fontSize="sm" color="black" mb={3} flex="1" noOfLines={3}>
        {project.description}
      </Text>
      
      <HStack mb={2} flexWrap="wrap">
        {project.skills && project.skills.slice(0, 3).map((skill: string, index: number) => (
          <Tag key={index} size="sm" colorScheme="gray" mt={1}>
            <TagLabel fontSize="xs" color="black">{skill}</TagLabel>
          </Tag>
        ))}
        {project.skills && project.skills.length > 3 && (
          <Tag size="sm" colorScheme="gray" mt={1}>
            <TagLabel fontSize="xs" color="black">+{project.skills.length - 3}</TagLabel>
          </Tag>
        )}
      </HStack>
      
      <Divider my={2} />
      
      <Flex justify="space-between" mt="auto">
        <Flex align="center" color="black" fontSize="xs" fontWeight="600">
          <Icon as={FiMapPin} mr={1} color="gray.500" />
          {project.location || "Remote"}
        </Flex>
        <Flex align="center" color="black" fontSize="xs" fontWeight="600">
          <Icon as={FiDollarSign} mr={1} color="purple.500" />
          {project.payment || "Not specified"}
        </Flex>
      </Flex>
    </Box>
  );
};

// Stats box component
const StatBox: React.FC<StatBoxProps> = ({ label, value, icon, trend, color, borderColor }) => {
  return (
    <Box 
      bg="white" 
      p={4} 
      borderRadius="lg" 
      shadow="sm"
      borderLeft="3px solid"
      borderColor={borderColor}
      position="relative"
      overflow="hidden"
    >
      <Flex justify="space-between" align="center">
        <Box>
          <Text fontSize="sm" color="gray.500" mb={1}>
            {label}
          </Text>
          <Text fontSize="2xl" fontWeight="bold" lineHeight="1">
            {value}
          </Text>
          {trend && (
            <Text fontSize="xs" color="green.500" fontWeight="medium">
              {trend}
            </Text>
          )}
        </Box>
        <Box 
          p={2} 
          borderRadius="full" 
          bg={`${color}10`} 
          color={color}
        >
          <Icon as={icon} boxSize={5} />
        </Box>
      </Flex>
    </Box>
  );
};

const ProjectsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Load real projects from Supabase
  const loadProjects = async () => {
    setLoading(true);
    try {
      const projectsData = await getProjects({ status: 'active' });
      console.log('Loaded projects:', projectsData);
      setProjects(projectsData);
    } catch (error) {
      console.error('Error loading projects:', error);
      toast({
        title: 'Error loading projects',
        description: 'Could not load projects. Please try again later.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };
  
  // Load projects when component mounts
  useEffect(() => {
    loadProjects();
  }, []);
  
  const filteredProjects = projects.filter(project => {
    return (
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (categoryFilter === '' || project.category === categoryFilter) &&
      (locationFilter === '' || (project.location && project.location.includes(locationFilter)))
    );
  });

  // Select only projects that are actually marked as featured
  const featuredProjects = projects.filter(project => project.featured === true);

  return (
    <Box minH="calc(100vh - 80px)" bg="gray.50">
      <Container maxW="container.xl" py={8}>
        {/* Hero and Stats Section */}
        <Flex 
          direction={{ base: 'column', lg: 'row' }}
          mb={8}
          gap={{ base: 6, lg: 8 }}
        >
          {/* Hero Section */}
          <Box
            flex={{ lg: '1.5' }}
            borderRadius="xl"
            height={{ base: "240px", md: "280px" }}
            minH={{ base: "240px", md: "280px" }}
            maxH={{ base: "240px", md: "280px" }}
            position="relative"
            overflow="hidden"
            boxShadow="0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
            transform="translateZ(0)"
          >
            {/* Hero Background */}
            <Box
              position="absolute"
              top={0}
              left={0}
              right={0}
              bottom={0}
              bgImage="url('https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-1.2.1&auto=format&fit=crop&w=1567&q=80')"
              bgSize="cover"
              bgPosition="center"
              zIndex={1}
            />
            
            {/* Overlay elements */}
            <Box
              position="absolute"
              top={0}
              left={0}
              right={0}
              bottom={0}
              bgGradient="linear(to-r, rgba(128,90,213,0.5), rgba(80,50,150,0.4))"
              zIndex={2}
            />
            <Box
              position="absolute"
              bottom={0}
              left={0}
              right={0}
              height="70%"
              bgGradient="linear(to-t, rgba(0,0,0,0.4), transparent)"
              zIndex={2}
            />
            
            {/* Content */}
            <Box
              position="relative"
              zIndex={3}
              height="100%"
              width="100%"
              p={6}
              display="flex"
              flexDirection="column"
              justifyContent="center"
              alignItems="center"
              textAlign="center"
            >
              <Heading 
                size={{ base: "md", md: "lg" }}
                mb={2}
                fontWeight="800"
                lineHeight="1.1"
                color="white"
                textShadow="0 2px 4px rgba(0,0,0,0.3)"
              >
                Long-Term Blockchain Careers
              </Heading>
              <Text
                fontSize={{ base: "sm", md: "md" }}
                mb={4}
                maxW="550px"
                fontWeight="400"
                lineHeight="1.6"
                color="white"
                textShadow="0 1px 3px rgba(0,0,0,0.3)"
              >
                Find permanent positions and long-term opportunities with leading blockchain companies and projects.
              </Text>
              
              <HStack spacing={4}>
                <Button
                  colorScheme="white"
                  size="md"
                  fontWeight="600"
                  _hover={{ bg: "white", transform: "translateY(-2px)" }}
                  transition="all 0.2s"
                  boxShadow="0 4px 6px rgba(0,0,0,0.1)"
                >
                  Browse Projects
                </Button>
                <Button
                  as={RouterLink}
                  to="/post-project"
                  colorScheme="purple"
                  variant="solid"
                  size="md"
                  fontWeight="600"
                  _hover={{ transform: "translateY(-2px)" }}
                  transition="all 0.2s"
                  boxShadow="0 4px 6px rgba(0,0,0,0.1)"
                  bg="white"
                  color="purple.600"
                >
                  Post a Project
                </Button>
              </HStack>
            </Box>
          </Box>
          
          {/* Stats Section */}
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
                  label="Active Projects" 
                  value="187" 
                  icon={FiBriefcase} 
                  trend="+12%" 
                  color="purple.500"
                  borderColor="purple.500"
                />
                <StatBox 
                  label="Avg. Salary" 
                  value="$105k" 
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
                  label="Companies" 
                  value="230" 
                  icon={FiLayers} 
                  trend="+5%" 
                  color="black"
                  borderColor="black"
                />
              </SimpleGrid>
            </Flex>
          </Box>
        </Flex>
        
        {/* Controls section */}
        <Flex 
          direction={{ base: 'column', md: 'row' }} 
          mb={6} 
          gap={{ base: 4, md: 0 }}
          justify="space-between"
          align={{ base: 'stretch', md: 'center' }}
          bg="white"
          p={4}
          borderRadius="lg"
          shadow="sm"
        >
          <InputGroup size="md" maxW={{ md: '360px' }}>
            <InputLeftElement pointerEvents="none" children={<FiSearch color="gray.400" />} />
            <Input 
              placeholder="Search projects..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              borderRadius="md"
              borderColor="gray.200"
              _placeholder={{ color: 'gray.400' }}
              bg="gray.50"
            />
          </InputGroup>
          
          <HStack spacing={3}>
            <Select 
              placeholder="All Categories" 
              size="md" 
              maxW="180px"
              borderRadius="md"
              borderColor="gray.200"
              _placeholder={{ color: 'gray.400' }}
              bg="gray.50"
              onChange={(e) => setCategoryFilter(e.target.value)}
              value={categoryFilter}
            >
              <option value="Development">Development</option>
              <option value="Design">Design</option>
              <option value="Marketing">Marketing</option>
              <option value="Documentation">Documentation</option>
              <option value="Security">Security</option>
              <option value="Economics">Economics</option>
              <option value="Other">Other</option>
            </Select>
            
            <Select 
              placeholder="All Locations" 
              size="md" 
              maxW="180px"
              borderRadius="md"
              borderColor="gray.200"
              _placeholder={{ color: 'gray.400' }}
              bg="gray.50"
              onChange={(e) => setLocationFilter(e.target.value)}
              value={locationFilter}
            >
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </Select>
            
            <Button
              leftIcon={<FiRefreshCw />}
              colorScheme="purple"
              variant="ghost"
              size="md"
              onClick={loadProjects}
              isLoading={loading}
            >
              Refresh
            </Button>
          </HStack>
        </Flex>
        
        {/* Featured Projects Section - Updated to match HomePage style */}
        <Box mb={10}>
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
                bg="purple.500"
                w="32px"
                h="32px"
                borderRadius="md"
                display="flex"
                alignItems="center"
                justifyContent="center"
                boxShadow="0 2px 6px rgba(0,0,0,0.15)"
              >
                <Icon as={FiBriefcase} color="white" boxSize={4} />
              </Box>
              <Heading 
                size="md" 
                fontWeight="700"
                letterSpacing="-0.02em"
                bgGradient="linear(to-r, purple.600, purple.400)"
                bgClip="text"
                position="relative"
                _before={{
                  content: '""',
                  position: 'absolute',
                  bottom: '-4px',
                  left: 0,
                  width: '30px',
                  height: '2px',
                  bg: 'purple.500',
                  borderRadius: 'full'
                }}
              >
                Featured Projects
              </Heading>
            </HStack>
            <Link
              as={RouterLink}
              to="/projects/featured"
              color="purple.500"
              fontWeight="600"
              fontSize="sm"
              display="flex"
              alignItems="center"
            >
              View All
              <Icon as={FiArrowLeft} style={{ transform: 'rotate(180deg)' }} ml={1} boxSize={3} />
            </Link>
          </Flex>
          
          <Box 
            position="relative"
            mb={4}
            pb={2}
          >
            {/* Decorative Elements */}
            <Box
              position="absolute"
              top="10%"
              right="5%"
              width="200px"
              height="200px"
              bg="purple.50"
              borderRadius="full"
              filter="blur(60px)"
              opacity={0.6}
              zIndex={0}
            />
            
            <SimpleGrid 
              columns={{ base: 1, md: 3 }} 
              spacing={6}
              position="relative"
              zIndex={1}
            >
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} featured={true} />
              ))}
            </SimpleGrid>
          </Box>
          
          {/* View All Button - Mobile Only */}
          <Flex justify="center" display={{ base: 'flex', md: 'none' }} mt={4}>
            <Button
              as={RouterLink}
              to="/projects/featured"
              variant="outline"
              colorScheme="purple"
              size="sm"
              rightIcon={<Icon as={FiArrowLeft} style={{ transform: 'rotate(180deg)' }} />}
            >
              View All Featured Projects
            </Button>
          </Flex>
        </Box>
        
        {/* Main content */}
        <Box mt={8}>
          <Flex 
            justify="space-between" 
            align="center" 
            mb={4} 
            borderBottom="1px" 
            borderColor="gray.200"
            pb={2}
          >
            <Heading as="h2" size="md" color="black">All Projects</Heading>
            {loading ? (
              <Flex align="center">
                <Spinner size="sm" color="purple.500" mr={2} />
                <Text color="gray.600" fontSize="sm">Loading projects...</Text>
              </Flex>
            ) : (
              <Text color="gray.600" fontSize="sm">Showing {filteredProjects.length} projects</Text>
            )}
          </Flex>
          
          {loading ? (
            <Flex justify="center" align="center" py={12} direction="column">
              <Spinner size="xl" color="purple.500" mb={4} />
              <Text color="gray.600">Loading projects...</Text>
            </Flex>
          ) : filteredProjects.length > 0 ? (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              {filteredProjects.map(project => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </SimpleGrid>
          ) : (
            <Box 
              textAlign="center" 
              py={12} 
              px={4}
              borderRadius="lg"
              bg="white"
              shadow="sm"
            >
              <Icon as={FiLayers} boxSize={10} color="gray.400" mb={4} />
              <Heading as="h3" size="md" mb={2} color="gray.600">No Projects Found</Heading>
              <Text color="gray.500" mb={6}>
                We couldn't find any projects matching your criteria.
              </Text>
              <Button
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('');
                  setLocationFilter('');
                }}
                leftIcon={<FiArrowLeft />}
                colorScheme="purple"
                variant="outline"
              >
                Clear Filters
              </Button>
            </Box>
          )}
        </Box>
        
        {/* Join the Community Section */}
        <Box 
          mt={12}
          p={8} 
          bg="purple.50" 
          borderRadius="lg" 
          shadow="sm"
          borderWidth="1px"
          borderColor="purple.100"
          textAlign="center"
        >
          <Heading size="lg" mb={3} color="purple.700">
            Looking to hire blockchain talent?
          </Heading>
          <Text fontSize="lg" color="gray.600" mb={5} maxW="600px" mx="auto">
            Post your project and connect with top blockchain developers, designers, and experts for your team.
          </Text>
          <Button
            as={RouterLink}
            to="/post-project"
            size="lg"
            colorScheme="purple"
            px={8}
            _hover={{ transform: "translateY(-2px)", boxShadow: "lg" }}
            transition="all 0.2s"
          >
            Post a Project
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default ProjectsPage; 