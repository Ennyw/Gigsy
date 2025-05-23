import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Flex,
  Grid,
  GridItem,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Stack,
  Text,
  VStack,
  HStack,
  Badge,
  Avatar,
  Divider,
  Link,
  Icon,
  Checkbox,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
} from '@chakra-ui/react';
import { FiSearch, FiFilter, FiMapPin, FiDollarSign, FiClock, FiTag } from 'react-icons/fi';
import { Link as RouterLink } from 'react-router-dom';

// Sample data
const jobs = [
  {
    id: '1',
    title: 'Smart Contract Developer',
    company: 'BlockchainLabs',
    logo: 'https://bit.ly/3fZnrLt',
    location: 'Remote',
    type: 'Bounty',
    category: 'Development',
    payment: '$2,000 - $5,000',
    postedDate: '2 days ago',
    description: 'Implement a custom smart contract solution for our DeFi platform. Must have experience with Solidity and ERC20 standards. The contract should handle staking, rewards distribution, and governance functionality.',
  },
  {
    id: '2',
    title: 'Frontend React Developer',
    company: 'CryptoStartup',
    logo: 'https://bit.ly/3ymutcT',
    location: 'Remote',
    type: 'Project',
    category: 'Development',
    payment: '$3,000 - $8,000',
    postedDate: '1 day ago',
    description: 'Build a responsive dashboard for our blockchain analytics platform using React. The dashboard should include real-time data visualization, interactive charts, and user account management features.',
  },
  {
    id: '3',
    title: 'Technical Writer',
    company: 'Cardano Foundation',
    logo: 'https://bit.ly/3C2k9tT',
    location: 'Remote',
    type: 'Bounty',
    category: 'Documentation',
    payment: '$1,000 - $2,500',
    postedDate: '3 days ago',
    description: 'Create technical documentation for our latest blockchain protocol. Includes API documentation, developer guides, and tutorials. Strong technical writing skills and blockchain knowledge required.',
  },
  {
    id: '4',
    title: 'Blockchain Security Analyst',
    company: 'SecurityDAO',
    logo: 'https://bit.ly/3C4guth',
    location: 'Remote',
    type: 'Bounty',
    category: 'Security',
    payment: '$5,000 - $10,000',
    postedDate: '5 days ago',
    description: 'Conduct a comprehensive security audit of our DeFi protocol. You will need to identify vulnerabilities, suggest improvements, and provide a detailed report on security measures.',
  },
  {
    id: '5',
    title: 'UI/UX Designer for NFT Marketplace',
    company: 'NFT Collective',
    logo: 'https://bit.ly/3y89Utr',
    location: 'Remote',
    type: 'Project',
    category: 'Design',
    payment: '$4,000 - $7,000',
    postedDate: '4 days ago',
    description: 'Design a beautiful and intuitive user interface for our NFT marketplace. The design should be modern, user-friendly, and optimized for both desktop and mobile devices.',
  },
  {
    id: '6',
    title: 'Tokenomics Advisor',
    company: 'BlockVentures',
    logo: 'https://bit.ly/3fZnrLt',
    location: 'Remote',
    type: 'Consultation',
    category: 'Economics',
    payment: '$1,500 - $3,000',
    postedDate: '1 week ago',
    description: 'Provide expert advice on our token economics model. The advisor will help design a sustainable token model with appropriate incentives, distribution, and utility mechanisms.',
  },
];

const categories = [
  'All Categories',
  'Development',
  'Design',
  'Marketing',
  'Documentation',
  'Security',
  'Economics',
];

const jobTypes = ['All Types', 'Bounty', 'Project', 'Consultation', 'Full-time'];
const locations = ['All Locations', 'Remote', 'On-site', 'Hybrid'];

const JobsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedType, setSelectedType] = useState('All Types');
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [priceRange, setPriceRange] = useState([0, 10000]);

  // Filter functionality would be implemented in a real app
  const filteredJobs = jobs;

  return (
    <Box py={8}>
      <Container maxW="container.xl">
        <Box mb={10}>
          <Heading as="h1" size="xl" mb={2}>
            Find Your Next Bounty
          </Heading>
          <Text fontSize="lg" color="gray.600">
            Browse through hundreds of blockchain jobs and bounties
          </Text>
        </Box>

        {/* Search Bar */}
        <Box mb={8} bg="white" p={6} borderRadius="lg" shadow="md">
          <InputGroup size="lg">
            <InputLeftElement pointerEvents="none">
              <Icon as={FiSearch} color="gray.400" boxSize={5} ml={2} />
            </InputLeftElement>
            <Input
              placeholder="Search for bounties, skills, or keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="lg"
              pl={12}
              borderRadius="lg"
            />
            <Button
              ml={4}
              colorScheme="brand"
              size="lg"
              px={8}
              leftIcon={<FiFilter />}
            >
              Search
            </Button>
          </InputGroup>
        </Box>

        <Grid templateColumns={{ base: '1fr', md: '250px 1fr' }} gap={8}>
          {/* Filters */}
          <GridItem>
            <Box
              bg="white"
              p={6}
              borderRadius="lg"
              shadow="sm"
              position={{ base: 'static', md: 'sticky' }}
              top="100px"
            >
              <VStack align="stretch" spacing={6}>
                <Box>
                  <Heading as="h3" size="md" mb={4}>
                    Categories
                  </Heading>
                  <Stack spacing={2}>
                    {categories.map((category) => (
                      <Checkbox
                        key={category}
                        isChecked={selectedCategory === category}
                        onChange={() => setSelectedCategory(category)}
                      >
                        {category}
                      </Checkbox>
                    ))}
                  </Stack>
                </Box>

                <Divider />

                <Box>
                  <Heading as="h3" size="md" mb={4}>
                    Job Type
                  </Heading>
                  <Stack spacing={2}>
                    {jobTypes.map((type) => (
                      <Checkbox
                        key={type}
                        isChecked={selectedType === type}
                        onChange={() => setSelectedType(type)}
                      >
                        {type}
                      </Checkbox>
                    ))}
                  </Stack>
                </Box>

                <Divider />

                <Box>
                  <Heading as="h3" size="md" mb={4}>
                    Location
                  </Heading>
                  <Stack spacing={2}>
                    {locations.map((location) => (
                      <Checkbox
                        key={location}
                        isChecked={selectedLocation === location}
                        onChange={() => setSelectedLocation(location)}
                      >
                        {location}
                      </Checkbox>
                    ))}
                  </Stack>
                </Box>

                <Divider />

                <Box>
                  <Heading as="h3" size="md" mb={4}>
                    Price Range
                  </Heading>
                  <RangeSlider
                    defaultValue={[0, 10000]}
                    min={0}
                    max={10000}
                    step={500}
                    onChange={(val) => setPriceRange(val)}
                    mb={4}
                  >
                    <RangeSliderTrack bg="gray.200">
                      <RangeSliderFilledTrack bg="brand.500" />
                    </RangeSliderTrack>
                    <RangeSliderThumb index={0} />
                    <RangeSliderThumb index={1} />
                  </RangeSlider>
                  <Flex justify="space-between">
                    <Text>${priceRange[0]}</Text>
                    <Text>${priceRange[1]}+</Text>
                  </Flex>
                </Box>

                <Button colorScheme="brand" leftIcon={<FiFilter />}>
                  Apply Filters
                </Button>
              </VStack>
            </Box>
          </GridItem>

          {/* Job Listings */}
          <GridItem>
            <VStack spacing={6} align="stretch">
              {filteredJobs.map((job) => (
                <Box
                  key={job.id}
                  bg="white"
                  p={6}
                  borderRadius="lg"
                  shadow="sm"
                  _hover={{ shadow: 'md', transform: 'translateY(-2px)' }}
                  transition="all 0.3s"
                >
                  <Flex direction={{ base: 'column', sm: 'row' }} gap={4}>
                    <Avatar src={job.logo} size="lg" name={job.company} />

                    <Box flex="1">
                      <Flex
                        justify="space-between"
                        align="flex-start"
                        direction={{ base: 'column', sm: 'row' }}
                        mb={2}
                      >
                        <Box>
                          <Heading as="h3" size="md" mb={1}>
                            <Link
                              as={RouterLink}
                              to={`/jobs/${job.id}`}
                              _hover={{ color: 'brand.500' }}
                            >
                              {job.title}
                            </Link>
                          </Heading>
                          <Text fontSize="sm" fontWeight="medium" mb={1}>
                            {job.company}
                          </Text>
                        </Box>
                        <Box mt={{ base: 2, sm: 0 }}>
                          <Badge
                            colorScheme={
                              job.type === 'Bounty'
                                ? 'green'
                                : job.type === 'Project'
                                ? 'purple'
                                : 'blue'
                            }
                            fontSize="xs"
                            mr={2}
                          >
                            {job.type}
                          </Badge>
                          <Badge colorScheme="gray" fontSize="xs">
                            {job.category}
                          </Badge>
                        </Box>
                      </Flex>

                      <Text color="gray.600" mb={4} noOfLines={2}>
                        {job.description}
                      </Text>

                      <Divider mb={4} />

                      <Flex
                        wrap="wrap"
                        justify="space-between"
                        align={{ base: 'flex-start', sm: 'center' }}
                        direction={{ base: 'column', sm: 'row' }}
                        gap={2}
                      >
                        <HStack spacing={4}>
                          <HStack>
                            <Icon as={FiMapPin} color="gray.500" />
                            <Text fontSize="sm" color="gray.500">
                              {job.location}
                            </Text>
                          </HStack>

                          <HStack>
                            <Icon as={FiDollarSign} color="gray.500" />
                            <Text fontSize="sm" color="gray.500">
                              {job.payment}
                            </Text>
                          </HStack>
                        </HStack>

                        <HStack>
                          <Icon as={FiClock} color="gray.500" />
                          <Text fontSize="sm" color="gray.500">
                            {job.postedDate}
                          </Text>
                        </HStack>
                      </Flex>
                    </Box>
                  </Flex>
                </Box>
              ))}
            </VStack>

            {/* Pagination (simplified) */}
            <Flex justify="center" mt={10}>
              <HStack spacing={2}>
                {[1, 2, 3, 4, 5].map((page) => (
                  <Button
                    key={page}
                    variant={page === 1 ? 'solid' : 'outline'}
                    colorScheme={page === 1 ? 'brand' : 'gray'}
                    size="sm"
                  >
                    {page}
                  </Button>
                ))}
                <Button variant="outline" colorScheme="gray" size="sm">
                  Next ›
                </Button>
              </HStack>
            </Flex>
          </GridItem>
        </Grid>
      </Container>
    </Box>
  );
};

export default JobsPage; 