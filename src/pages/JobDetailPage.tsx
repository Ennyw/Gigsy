import React from 'react';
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
} from '@chakra-ui/react';
import {
  FiMapPin,
  FiClock,
  FiDollarSign,
  FiCalendar,
  FiArrowLeft,
  FiCheckCircle,
  FiUsers,
  FiFlag,
  FiTag,
  FiInfo,
  FiLink,
  FiFileText,
  FiCpu,
} from 'react-icons/fi';

// Mock job data (in a real app, this would come from an API call)
const jobData = {
  id: '1',
  title: 'Smart Contract Developer for DeFi Protocol',
  company: 'BlockchainLabs',
  logo: 'https://bit.ly/3fZnrLt',
  website: 'https://blockchainlabs.example.com',
  location: 'Remote',
  type: 'Bounty',
  category: 'Development',
  payment: '$2,000 - $5,000',
  postedDate: '2 days ago',
  deadline: '2 weeks from now',
  description:
    'We are seeking an experienced Smart Contract Developer to implement a custom solution for our DeFi platform. The ideal candidate will have strong experience with Solidity and ERC20 standards.',
  longDescription: `
    <p style="color: black;">BlockchainLabs is building the next generation of decentralized finance solutions, and we need your expertise to help us create robust, secure, and efficient smart contracts.</p>
    
    <p style="color: black;">The smart contract you develop will be a critical component of our platform, handling staking, rewards distribution, and governance functionality. This is an opportunity to work on cutting-edge blockchain technology that will be used by thousands of users worldwide.</p>
    
    <p style="color: black;">The contract should be well-tested, gas-efficient, and follow best security practices. You'll be working with our core team of blockchain engineers to ensure the contract integrates well with our existing infrastructure.</p>
  `,
  requirements: [
    'Minimum 2 years of experience with Solidity development',
    'Deep understanding of ERC20 and ERC721 standards',
    'Experience with smart contract security and auditing',
    'Familiarity with DeFi protocols and concepts',
    'Knowledge of testing frameworks like Hardhat or Truffle',
    'Ability to write clean, well-documented code',
  ],
  responsibilities: [
    'Design and implement smart contracts for our DeFi platform',
    'Ensure contracts are secure, efficient, and well-tested',
    'Collaborate with our blockchain engineering team',
    'Document contract functionality and interfaces',
    'Assist with contract deployment and upgrades',
  ],
  skills: [
    'Solidity',
    'Smart Contracts',
    'DeFi',
    'ERC20',
    'Ethereum',
    'Blockchain',
    'Security',
    'Gas Optimization',
  ],
  contactEmail: 'jobs@blockchainlabs.example.com',
  applicationLink: 'https://blockchainlabs.example.com/careers/1234',
};

const JobDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  
  // In a real app, you'd fetch the job data based on the ID
  // const [job, setJob] = useState(null);
  // useEffect(() => { fetchJob(id).then(data => setJob(data)) }, [id]);
  
  const job = jobData; // For demo purposes, we're using the mock data

  return (
    <Box py={8} bg="gray.50">
      <Container maxW="container.xl">
        <Button
          as={RouterLink}
          to="/jobs"
          variant="ghost"
          leftIcon={<FiArrowLeft color="black" />}
          mb={8}
          size="sm"
          color="black"
          _hover={{ bg: "gray.200" }}
        >
          Back to Jobs
        </Button>

        <Flex direction={{ base: 'column', lg: 'row' }} gap={8}>
          {/* Main Content */}
          <Box flex="1">
            <Box bg="white" borderRadius="lg" shadow="md" overflow="hidden" borderWidth="1px" borderColor="gray.200">
              {/* Header */}
              <Box p={6} bg="white" borderBottom="1px" borderColor="gray.200" position="relative">
                <Box position="absolute" top={0} left={0} right={0} height="4px" bg="black" />
                <Flex direction={{ base: 'column', md: 'row' }} align={{ md: 'center' }} gap={4}>
                  <Avatar 
                    size="xl" 
                    name={job.company} 
                    src={job.logo} 
                    mr={{ md: 6 }} 
                    borderWidth="1px"
                    borderColor="gray.200"
                  />
                  
                  <Box flex="1">
                    <Heading as="h1" size="lg" mb={2} color="black" fontWeight="bold">
                      {job.title}
                    </Heading>
                    
                    <HStack mb={3}>
                      <Text fontWeight="medium" fontSize="md" color="black">
                        <Icon as={FiUsers} mr={1} color="black" />
                        {job.company}
                      </Text>
                      {job.website && (
                        <Link href={job.website} isExternal color="black" fontSize="sm" fontWeight="medium">
                          <Icon as={FiLink} mr={1} color="black" />
                          Visit Website
                        </Link>
                      )}
                    </HStack>
                    
                    <Flex wrap="wrap" gap={3}>
                      <Tag size="md" bg="gray.200" color="black">
                        <TagLeftIcon as={FiTag} color="black" />
                        <Text as="span" fontWeight="medium">{job.type}</Text>
                      </Tag>
                      <Tag size="md" bg="gray.200" color="black">
                        <TagLeftIcon as={FiCpu} color="black" />
                        <Text as="span" fontWeight="medium">{job.category}</Text>
                      </Tag>
                      <Tag size="md" bg="gray.200" color="black">
                        <TagLeftIcon as={FiMapPin} color="black" />
                        <Text as="span" fontWeight="medium">{job.location}</Text>
                      </Tag>
                      <Tag size="md" bg="gray.200" color="black">
                        <TagLeftIcon as={FiDollarSign} color="black" />
                        <Text as="span" fontWeight="medium">{job.payment}</Text>
                      </Tag>
                    </Flex>
                  </Box>
                  
                  <VStack spacing={3} align="stretch">
                    <Button
                      bg="black"
                      color="white"
                      size="lg"
                      as="a"
                      href={job.applicationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      w={{ base: 'full', md: 'auto' }}
                      _hover={{ bg: "gray.800" }}
                    >
                      Apply Now
                    </Button>
                    <Text fontSize="sm" color="black" textAlign={{ base: 'center', md: 'right' }} fontWeight="medium">
                      <Icon as={FiClock} mr={1} color="black" />
                      Posted {job.postedDate}
                    </Text>
                  </VStack>
                </Flex>
              </Box>

              {/* Job Details */}
              <Box p={6}>
                <VStack spacing={8} align="stretch">
                  {/* Description */}
                  <Box>
                    <Heading as="h2" size="md" mb={4} color="black" borderBottom="2px" borderColor="gray.200" pb={2}>
                      Description
                    </Heading>
                    <Text mb={4} color="black">{job.description}</Text>
                    <Box dangerouslySetInnerHTML={{ __html: job.longDescription }} sx={{ 'p': { color: 'black' } }} />
                  </Box>

                  <Divider borderColor="gray.300" />

                  {/* Requirements */}
                  <Box>
                    <Heading as="h2" size="md" mb={4} color="black" borderBottom="2px" borderColor="gray.200" pb={2} display="flex" alignItems="center">
                      <Icon as={FiFileText} mr={2} color="black" />
                      Requirements
                    </Heading>
                    <List spacing={3}>
                      {job.requirements.map((req, index) => (
                        <ListItem key={index} display="flex">
                          <ListIcon as={FiCheckCircle} color="black" mt={1} />
                          <Text color="black">{req}</Text>
                        </ListItem>
                      ))}
                    </List>
                  </Box>

                  <Divider borderColor="gray.300" />

                  {/* Responsibilities */}
                  <Box>
                    <Heading as="h2" size="md" mb={4} color="black" borderBottom="2px" borderColor="gray.200" pb={2} display="flex" alignItems="center">
                      <Icon as={FiInfo} mr={2} color="black" />
                      Responsibilities
                    </Heading>
                    <List spacing={3}>
                      {job.responsibilities.map((resp, index) => (
                        <ListItem key={index} display="flex">
                          <ListIcon as={FiCheckCircle} color="black" mt={1} />
                          <Text color="black">{resp}</Text>
                        </ListItem>
                      ))}
                    </List>
                  </Box>

                  <Divider borderColor="gray.300" />

                  {/* Skills */}
                  <Box>
                    <Heading as="h2" size="md" mb={4} color="black" borderBottom="2px" borderColor="gray.200" pb={2} display="flex" alignItems="center">
                      <Icon as={FiCpu} mr={2} color="black" />
                      Required Skills
                    </Heading>
                    <Flex wrap="wrap" gap={2}>
                      {job.skills.map((skill, index) => (
                        <Tag key={index} size="md" bg="gray.200" color="black" fontWeight="medium" py={1.5} px={3}>
                          {skill}
                        </Tag>
                      ))}
                    </Flex>
                  </Box>
                </VStack>
              </Box>
            </Box>
          </Box>

          {/* Sidebar */}
          <Box w={{ base: '100%', lg: '350px' }}>
            <VStack spacing={6} align="stretch" position={{ lg: 'sticky' }} top="100px">
              {/* Apply Card */}
              <Box bg="white" p={6} borderRadius="lg" shadow="md" borderWidth="1px" borderColor="gray.200">
                <Heading as="h3" size="md" mb={4} color="black" borderBottom="1px" borderColor="gray.200" pb={2} display="flex" alignItems="center">
                  <Icon as={FiFileText} mr={2} color="black" />
                  Apply for this Bounty
                </Heading>
                <VStack spacing={4} align="stretch">
                  <Button
                    bg="black"
                    color="white"
                    size="lg"
                    as="a"
                    href={job.applicationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    _hover={{ bg: "gray.800" }}
                  >
                    Apply Now
                  </Button>
                  <Text fontSize="sm" textAlign="center" color="black">
                    or contact directly at{' '}
                    <Link href={`mailto:${job.contactEmail}`} color="black" fontWeight="bold" textDecoration="underline">
                      {job.contactEmail}
                    </Link>
                  </Text>
                </VStack>
              </Box>

              {/* Job Info Card */}
              <Box bg="white" p={6} borderRadius="lg" shadow="md" borderWidth="1px" borderColor="gray.200">
                <Heading as="h3" size="md" mb={4} color="black" borderBottom="1px" borderColor="gray.200" pb={2} display="flex" alignItems="center">
                  <Icon as={FiInfo} mr={2} color="black" />
                  Bounty Details
                </Heading>
                <SimpleGrid columns={1} spacing={4}>
                  <HStack>
                    <Icon as={FiDollarSign} color="black" boxSize={5} />
                    <Box>
                      <Text fontSize="sm" color="black" fontWeight="medium">
                        Price
                      </Text>
                      <Text fontWeight="bold" color="black">{job.payment}</Text>
                    </Box>
                  </HStack>
                  {job.deadline && (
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
                        <Text fontWeight="medium" fontSize="xs">{job.deadline}</Text>
                      </Flex>
                    </Box>
                  )}
                  <HStack>
                    <Icon as={FiMapPin} color="black" boxSize={5} />
                    <Box>
                      <Text fontSize="sm" color="black" fontWeight="medium">
                        Location
                      </Text>
                      <Text fontWeight="bold" color="black">{job.location}</Text>
                    </Box>
                  </HStack>
                  <HStack>
                    <Icon as={FiUsers} color="black" boxSize={5} />
                    <Box>
                      <Text fontSize="sm" color="black" fontWeight="medium">
                        Company
                      </Text>
                      <Text fontWeight="bold" color="black">{job.company}</Text>
                    </Box>
                  </HStack>
                </SimpleGrid>
              </Box>

              {/* Share/Flag Card */}
              <Box bg="white" p={6} borderRadius="lg" shadow="md" borderWidth="1px" borderColor="gray.200">
                <VStack spacing={4} align="stretch">
                  <Button
                    variant="outline"
                    leftIcon={<FiFlag color="black" />}
                    size="sm"
                    color="black"
                    borderColor="black"
                    _hover={{ bg: "gray.100" }}
                  >
                    Report this Bounty
                  </Button>
                </VStack>
              </Box>
            </VStack>
          </Box>
        </Flex>

        {/* Related Jobs Section (simplified) */}
        <Box mt={12}>
          <Heading as="h2" size="lg" mb={6} color="black">
            Similar Bounties
          </Heading>
          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
            {/* This would be dynamically populated in a real app */}
            {[1, 2, 3].map((i) => (
              <Box
                key={i}
                bg="white"
                p={5}
                borderRadius="lg"
                shadow="sm"
                _hover={{ shadow: 'md', transform: 'translateY(-2px)' }}
                transition="all 0.3s"
                borderWidth="1px"
                borderColor="gray.200"
              >
                <Heading as="h3" size="md" mb={2} noOfLines={1} color="black">
                  <Link as={RouterLink} to={`/jobs/${i + 10}`} _hover={{ textDecoration: "underline" }} color="black">
                    {i === 1
                      ? 'DeFi Protocol Engineer'
                      : i === 2
                      ? 'Solidity Contract Auditor'
                      : 'Blockchain Frontend Developer'}
                  </Link>
                </Heading>
                <Text color="black" fontSize="sm" mb={3} noOfLines={2}>
                  {i === 1
                    ? 'Design and build a secure, efficient DeFi protocol with advanced yield optimization.'
                    : i === 2
                    ? 'Conduct thorough security audits of our smart contract system.'
                    : 'Create an intuitive user interface for our blockchain platform.'}
                </Text>
                <HStack mt={3}>
                  <Badge bg="gray.200" color="black" px={2} py={1} fontWeight="medium">Bounty</Badge>
                  <Text fontSize="sm" color="black" fontWeight="medium">
                    $2,000 - $6,000
                  </Text>
                </HStack>
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      </Container>
    </Box>
  );
};

export default JobDetailPage; 