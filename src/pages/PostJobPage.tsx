import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Flex,
  FormControl,
  FormLabel,
  FormHelperText,
  Heading,
  Input,
  Select,
  Textarea,
  VStack,
  HStack,
  SimpleGrid,
  Checkbox,
  RadioGroup,
  Radio,
  Text,
  useToast,
  InputGroup,
  InputLeftAddon,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Icon,
} from '@chakra-ui/react';
import { FiDollarSign, FiCheckCircle, FiAlertTriangle } from 'react-icons/fi';
import AdaPrice from '../components/AdaPrice';

const categories = [
  'Development',
  'Design',
  'Marketing',
  'Documentation',
  'Security',
  'Economics',
  'Other',
];

const jobTypes = ['Bounty', 'Project', 'Consultation', 'Full-time'];
const locationTypes = ['Remote', 'On-site', 'Hybrid'];

const PostJobPage = () => {
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    website: '',
    email: '',
    category: '',
    type: 'Bounty',
    location: 'Remote',
    paymentAmount: '',
    deadline: '',
    description: '',
    requirements: '',
    responsibilities: '',
    skills: '',
    applicationUrl: '',
    termsAgreed: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleRadioChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation would go here
    if (!formData.title || !formData.company || !formData.email || !formData.description) {
      toast({
        title: 'Missing information',
        description: 'Please fill in all required fields',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return;
    }
    
    if (!formData.termsAgreed) {
      toast({
        title: 'Terms agreement required',
        description: 'You must agree to the terms and conditions',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
      return;
    }
    
    setIsSubmitting(true);
    
    // This would normally be an API call
    setTimeout(() => {
      toast({
        title: 'Bounty posted successfully!',
        description: 'Your bounty has been published and is now visible to all users',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      
      // Reset form
      setFormData({
        title: '',
        company: '',
        website: '',
        email: '',
        category: '',
        type: 'Bounty',
        location: 'Remote',
        paymentAmount: '',
        deadline: '',
        description: '',
        requirements: '',
        responsibilities: '',
        skills: '',
        applicationUrl: '',
        termsAgreed: false,
      });
      
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <Box py={8}>
      <Container maxW="container.xl">
        <Box mb={8} textAlign="center">
          <Heading as="h1" size="xl" mb={2}>
            Post a New Bounty
          </Heading>
          <Text fontSize="lg" color="gray.600">
            Find the perfect talent for your blockchain project
          </Text>
        </Box>

        <Box bg="white" p={8} borderRadius="lg" shadow="md">
          <form onSubmit={handleSubmit}>
            <VStack spacing={8} align="stretch">
              {/* Basic Information */}
              <Box>
                <Heading as="h2" size="md" mb={6}>
                  Basic Information
                </Heading>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <FormControl isRequired>
                    <FormLabel>Job Title</FormLabel>
                    <Input
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="e.g. Smart Contract Developer"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Company Name</FormLabel>
                    <Input
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      placeholder="e.g. Blockchain Labs"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Company Website</FormLabel>
                    <Input
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      placeholder="https://"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Contact Email</FormLabel>
                    <Input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@company.com"
                    />
                    <FormHelperText>This will not be publicly displayed</FormHelperText>
                  </FormControl>
                </SimpleGrid>
              </Box>

              {/* Job Details */}
              <Box>
                <Heading as="h2" size="md" mb={6}>
                  Bounty Details
                </Heading>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <FormControl isRequired>
                    <FormLabel>Category</FormLabel>
                    <Select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      placeholder="Select category"
                    >
                      {categories.map(category => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Type</FormLabel>
                    <RadioGroup
                      value={formData.type}
                      onChange={value => handleRadioChange('type', value)}
                    >
                      <HStack spacing={4}>
                        {jobTypes.map(type => (
                          <Radio key={type} value={type}>
                            {type}
                          </Radio>
                        ))}
                      </HStack>
                    </RadioGroup>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Location</FormLabel>
                    <RadioGroup
                      value={formData.location}
                      onChange={value => handleRadioChange('location', value)}
                    >
                      <HStack spacing={4}>
                        {locationTypes.map(locationType => (
                          <Radio key={locationType} value={locationType}>
                            {locationType}
                          </Radio>
                        ))}
                      </HStack>
                    </RadioGroup>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Payment Amount (ADA)</FormLabel>
                      <InputGroup>
                      <InputLeftAddon children="₳" />
                        <Input
                        name="paymentAmount"
                          type="number"
                        value={formData.paymentAmount}
                          onChange={handleChange}
                        placeholder="Amount to be locked in contract"
                        />
                      </InputGroup>
                    
                    {/* Show USD conversion */}
                    {formData.paymentAmount && parseFloat(formData.paymentAmount) > 0 && (
                      <Box mt={2} p={2} bg="blue.50" borderRadius="8px" border="1px solid" borderColor="blue.200">
                        <HStack spacing={2}>
                          <FiDollarSign color="blue.500" />
                          <Text fontSize="sm" color="blue.700" fontWeight="500">
                            USD Equivalent:
                          </Text>
                          <AdaPrice 
                            amount={parseFloat(formData.paymentAmount)} 
                            showUsdOnly={true}
                            size="sm"
                            color="blue.700"
                            fontWeight="600"
                        />
                        </HStack>
                      </Box>
                    )}
                    
                    <FormHelperText>
                      This ADA amount will be locked in the smart contract and released upon completion
                    </FormHelperText>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Deadline</FormLabel>
                    <Input
                      name="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={handleChange}
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Application URL (Optional)</FormLabel>
                    <Input
                      name="applicationUrl"
                      value={formData.applicationUrl}
                      onChange={handleChange}
                      placeholder="https://yourcompany.com/apply"
                    />
                    <FormHelperText>
                      External application form or job URL
                    </FormHelperText>
                  </FormControl>
                </SimpleGrid>
              </Box>

              {/* Description */}
              <Box>
                <Heading as="h2" size="md" mb={6}>
                  Description
                </Heading>
                <VStack spacing={6} align="stretch">
                  <FormControl isRequired>
                    <FormLabel>Description</FormLabel>
                    <Textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe the job in detail..."
                      minH="150px"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Requirements</FormLabel>
                    <Textarea
                      name="requirements"
                      value={formData.requirements}
                      onChange={handleChange}
                      placeholder="List the requirements for this position, one per line..."
                      minH="120px"
                    />
                    <FormHelperText>Enter each requirement on a new line</FormHelperText>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Responsibilities</FormLabel>
                    <Textarea
                      name="responsibilities"
                      value={formData.responsibilities}
                      onChange={handleChange}
                      placeholder="List the responsibilities, one per line..."
                      minH="120px"
                    />
                    <FormHelperText>Enter each responsibility on a new line</FormHelperText>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Skills</FormLabel>
                    <Textarea
                      name="skills"
                      value={formData.skills}
                      onChange={handleChange}
                      placeholder="Required skills (e.g. Solidity, React, Smart Contracts)"
                      minH="80px"
                    />
                    <FormHelperText>Separate skills with commas</FormHelperText>
                  </FormControl>
                </VStack>
              </Box>

              {/* Terms */}
              <Box>
                <Alert
                  status="info"
                  variant="subtle"
                  flexDirection="column"
                  alignItems="flex-start"
                  p={5}
                  borderRadius="md"
                >
                  <Flex>
                    <AlertIcon boxSize={5} mr={2} />
                    <AlertTitle mb={1} fontSize="md">
                      Before submitting your bounty
                    </AlertTitle>
                  </Flex>
                  <AlertDescription>
                    <Text mb={4}>
                      Make sure your bounty provides clear details about the work required, 
                      timeline, and compensation. Bounties with detailed information receive 
                      more high-quality responses.
                    </Text>
                    <FormControl isRequired>
                      <Checkbox
                        name="termsAgreed"
                        isChecked={formData.termsAgreed}
                        onChange={handleCheckboxChange}
                        colorScheme="brand"
                        size="md"
                      >
                        I agree to the{' '}
                        <Text as="span" color="brand.500" fontWeight="medium">
                          terms and conditions
                        </Text>
                      </Checkbox>
                    </FormControl>
                  </AlertDescription>
                </Alert>
              </Box>

              {/* Submit */}
              <Flex justifyContent="flex-end">
                <Button
                  type="submit"
                  colorScheme="brand"
                  size="lg"
                  px={10}
                  isLoading={isSubmitting}
                  loadingText="Submitting"
                >
                  Post Bounty
                </Button>
              </Flex>
            </VStack>
          </form>
        </Box>
      </Container>
    </Box>
  );
};

export default PostJobPage; 