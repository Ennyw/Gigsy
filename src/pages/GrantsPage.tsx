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
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Spinner,
  useToast,
} from '@chakra-ui/react';
import { 
  FiSearch, 
  FiFilter, 
  FiMapPin, 
  FiDollarSign, 
  FiUsers, 
  FiBriefcase,
  FiCalendar,
  FiLayers,
  FiArrowLeft,
  FiGlobe,
  FiTarget,
  FiCheckCircle,
  FiClock,
  FiRefreshCw
} from 'react-icons/fi';
import { Link as RouterLink } from 'react-router-dom';
import { IconType } from 'react-icons';
import { getGrants, Grant } from '../supabase/content';
import { useAuth } from '../contexts/AuthContext';

// Define props interface for GrantCard component
interface GrantCardProps {
  grant: Grant;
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

// Component for grant card
const GrantCard: React.FC<GrantCardProps> = ({ grant, featured = false }) => {
  return (
    <Box
      as={RouterLink}
      to={`/grants/${grant.id}`}
      bg="white"
      p={featured ? 5 : 4}
      borderRadius="lg"
      boxShadow={featured ? 'md' : 'sm'}
      border="1px solid"
      borderColor={featured ? 'green.500' : 'gray.100'}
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
        borderColor: featured ? 'green.500' : 'green.200',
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
        bg: 'green.500',
        zIndex: 1
      } : {}}
    >
      {featured && (
        <Box
          position="absolute"
          top={4}
          right={4}
          bg="green.500"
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
          name={grant.organization}
          src={grant.profiles?.avatar_url || grant.logo || undefined}
          bg="gray.100"
          borderRadius="md"
        />
        <Box>
          <Text fontWeight="600" fontSize="sm" fontFamily="Poppins" color="black">
            {grant.profiles?.username || grant.organization}
          </Text>
          <Badge colorScheme="green" fontSize="xs" py={0.5} px={1.5}>
            {grant.category}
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
          {grant.title}
      </Heading>
      
      <Text fontSize="sm" color="black" mb={3} flex="1" noOfLines={3}>
        {grant.description}
      </Text>
      
      <HStack mb={2} flexWrap="wrap">
        {grant.tags && grant.tags.slice(0, 3).map((tag: string, index: number) => (
          <Tag key={index} size="sm" colorScheme="gray" mt={1}>
            <TagLabel fontSize="xs" color="black">{tag}</TagLabel>
          </Tag>
        ))}
        {grant.tags && grant.tags.length > 3 && (
          <Tag size="sm" colorScheme="gray" mt={1}>
            <TagLabel fontSize="xs" color="black">+{grant.tags.length - 3}</TagLabel>
          </Tag>
        )}
      </HStack>
      
      <Divider my={2} />
      
      <Flex justify="space-between" mt="auto">
        <Flex align="center" color="black" fontSize="xs" fontWeight="600">
          <Icon as={FiClock} mr={1} color="gray.500" />
          {grant.deadline || "No deadline"}
        </Flex>
        <Flex align="center" color="black" fontSize="xs" fontWeight="600">
          <Icon as={FiDollarSign} mr={1} color="green.500" />
          {grant.funding_amount || "Not specified"}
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

const GrantsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [grants, setGrants] = useState<Grant[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Load real grants from Supabase
  const loadGrants = async () => {
    setLoading(true);
    try {
      const grantsData = await getGrants({ status: 'open' });
      console.log('Loaded grants:', grantsData);
      setGrants(grantsData);
    } catch (error) {
      console.error('Error loading grants:', error);
      toast({
        title: 'Error loading grants',
        description: 'Could not load grants. Please try again later.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      setGrants([]);
    } finally {
      setLoading(false);
    }
  };
  
  // Load grants when component mounts
  useEffect(() => {
    loadGrants();
  }, []);
  
  // Helper function to categorize grants by funding amount
  const categorizeGrantByFunding = (fundingAmount: string): string => {
    if (!fundingAmount) return 'Unknown';
    
    const amountStr = fundingAmount.toLowerCase();
    
    if (amountStr.includes('k') && parseInt(amountStr) < 50) {
      return 'Small';
    } else if (
      (amountStr.includes('k') && parseInt(amountStr) >= 50 && parseInt(amountStr) < 200) ||
      (amountStr.includes('$') && parseInt(amountStr.replace(/[^0-9]/g, '')) >= 50000 && parseInt(amountStr.replace(/[^0-9]/g, '')) < 200000)
    ) {
      return 'Medium';
    } else if (
      (amountStr.includes('k') && parseInt(amountStr) >= 200) ||
      (amountStr.includes('m')) ||
      (amountStr.includes('$') && parseInt(amountStr.replace(/[^0-9]/g, '')) >= 200000)
    ) {
      return 'Large';
    }
    
    return 'Unknown';
  };
  
  const filteredGrants = grants.filter(grant => {
    const fundingCategory = categorizeGrantByFunding(grant.funding_amount);
    
    return (
      grant.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (categoryFilter === '' || grant.category === categoryFilter) &&
      (statusFilter === '' || statusFilter === fundingCategory)
    );
  });

  // Select featured grants from real data
  const featuredGrants = grants.filter(grant => grant.featured).slice(0, 3);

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
              bgImage="url('https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-1.2.1&auto=format&fit=crop&w=1567&q=80')"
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
              bgGradient="linear(to-r, rgba(49,151,149,0.5), rgba(20,90,50,0.4))"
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
                Blockchain Grants & Funding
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
                Discover grants, accelerators, and investment opportunities to help bootstrap your blockchain project.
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
                  Explore Funding
                </Button>
                <Button
                  as={RouterLink}
                  to="/post-grant"
                  colorScheme="teal"
                  variant="solid"
                  size="md"
                  fontWeight="600"
                  _hover={{ transform: "translateY(-2px)" }}
                  transition="all 0.2s"
                  boxShadow="0 4px 6px rgba(0,0,0,0.1)"
                  bg="white"
                  color="teal.600"
                >
                  Post a Grant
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
                  label="Total Funding" 
                  value="$89M" 
                  icon={FiDollarSign} 
                  trend="+12%" 
                  color="teal.500"
                  borderColor="teal.500"
                />
                <StatBox 
                  label="Active Grants" 
                  value="127" 
                  icon={FiBriefcase} 
                  trend="+8%" 
                  color="green.500"
                  borderColor="green.500"
                />
                <StatBox 
                  label="Funded Projects" 
                  value="350+" 
                  icon={FiCheckCircle} 
                  trend="+15%" 
                  color="blue.500"
                  borderColor="blue.500"
                />
                <StatBox 
                  label="Organizations" 
                  value="42" 
                  icon={FiLayers} 
                  trend="+5%" 
                  color="black"
                  borderColor="black"
                />
              </SimpleGrid>
            </Flex>
          </Box>
        </Flex>
        
        {/* Search and Filter Section */}
        <Box 
          mb={8} 
          p={5} 
          bg="white" 
          borderRadius="lg" 
          shadow="sm"
          borderWidth="1px"
          borderColor="gray.100"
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
                placeholder="Search grants..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                bg="white"
                borderColor="gray.200"
                _focus={{ borderColor: "teal.500", boxShadow: "0 0 0 1px teal.500" }}
              />
            </InputGroup>
            <Select 
              placeholder="Category" 
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              width={{ base: 'full', md: '200px' }}
              bg="white"
              borderColor="gray.200"
              _focus={{ borderColor: "teal.500", boxShadow: "0 0 0 1px teal.500" }}
            >
              <option value="Ecosystem Fund">Ecosystem Fund</option>
              <option value="Protocol Development">Protocol Development</option>
              <option value="Social Impact">Social Impact</option>
              <option value="Infrastructure">Infrastructure</option>
              <option value="Privacy Tech">Privacy Tech</option>
              <option value="Governance">Governance</option>
              <option value="Gaming & Metaverse">Gaming & Metaverse</option>
              <option value="Enterprise Solutions">Enterprise Solutions</option>
            </Select>
            <Select 
              placeholder="Funding Size" 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              width={{ base: 'full', md: '200px' }}
              bg="white"
              borderColor="gray.200"
              _focus={{ borderColor: "teal.500", boxShadow: "0 0 0 1px teal.500" }}
            >
              <option value="Small">Small (&lt; "$50k")</option>
              <option value="Medium">Medium ("$50k-$200k")</option>
              <option value="Large">Large ("$200k+")</option>
            </Select>
            <Button 
              leftIcon={<FiRefreshCw />}
              colorScheme="teal"
              variant="outline"
              onClick={loadGrants}
              isLoading={loading}
            >
              Refresh
            </Button>
          </Flex>
        </Box>
        
        {/* Featured Grants Section */}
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
                bg="teal.500"
                w="32px"
                h="32px"
                borderRadius="md"
                display="flex"
                alignItems="center"
                justifyContent="center"
                boxShadow="0 2px 6px rgba(0,0,0,0.15)"
              >
                <Icon as={FiTarget} color="white" boxSize={4} />
              </Box>
              <Heading 
                size="md" 
                fontWeight="700"
                letterSpacing="-0.02em"
                bgGradient="linear(to-r, teal.600, teal.400)"
                bgClip="text"
                position="relative"
                _before={{
                  content: '""',
                  position: 'absolute',
                  bottom: '-4px',
                  left: 0,
                  width: '30px',
                  height: '2px',
                  bg: 'teal.500',
                  borderRadius: 'full'
                }}
              >
                Featured Grants
              </Heading>
            </HStack>
            <Link
              as={RouterLink}
              to="/grants/featured"
              color="teal.500"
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
              bg="teal.50"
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
              {featuredGrants.map((grant) => (
                <GrantCard key={grant.id} grant={grant} featured={true} />
              ))}
            </SimpleGrid>
          </Box>
          
          {/* View All Button - Mobile Only */}
          <Flex justify="center" display={{ base: 'flex', md: 'none' }} mt={4}>
            <Button
              as={RouterLink}
              to="/grants/featured"
              variant="outline"
              colorScheme="teal"
              size="sm"
              rightIcon={<Icon as={FiArrowLeft} style={{ transform: 'rotate(180deg)' }} />}
            >
              View All Featured Grants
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
            <Heading as="h2" size="md" color="black">All Grants</Heading>
            {loading ? (
              <Flex align="center">
                <Spinner size="sm" color="green.500" mr={2} />
                <Text color="gray.600" fontSize="sm">Loading grants...</Text>
              </Flex>
            ) : (
              <Text color="gray.600" fontSize="sm">Showing {filteredGrants.length} grants</Text>
            )}
          </Flex>
          
          {loading ? (
            <Flex justify="center" align="center" py={12} direction="column">
              <Spinner size="xl" color="green.500" mb={4} />
              <Text color="gray.600">Loading grants...</Text>
            </Flex>
          ) : filteredGrants.length > 0 ? (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              {filteredGrants.map(grant => (
                <GrantCard key={grant.id} grant={grant} />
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
              <Heading as="h3" size="md" mb={2} color="gray.600">No Grants Found</Heading>
              <Text color="gray.500" mb={6}>
                We couldn't find any grants matching your criteria.
              </Text>
              <Button
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('');
                  setStatusFilter('');
                }}
                leftIcon={<FiArrowLeft />}
                colorScheme="green"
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
          bg="teal.50" 
          borderRadius="lg" 
          shadow="sm"
          borderWidth="1px"
          borderColor="teal.100"
          textAlign="center"
        >
          <Heading size="lg" mb={3} color="teal.700">
            Looking for funding for your project?
          </Heading>
          <Text fontSize="lg" color="gray.600" mb={5} maxW="600px" mx="auto">
            Submit your project details to our network of VCs and grant programs to find the perfect funding match.
          </Text>
          <Button
            as={RouterLink}
            to="/submit-project"
            size="lg"
            colorScheme="teal"
            px={8}
            _hover={{ transform: "translateY(-2px)", boxShadow: "lg" }}
            transition="all 0.2s"
          >
            Apply For Funding
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default GrantsPage; 