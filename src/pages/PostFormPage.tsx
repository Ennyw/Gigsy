import React, { useState, useEffect, MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  VStack,
  HStack,
  Heading,
  Text,
  SimpleGrid,
  useToast,
  InputGroup,
  InputLeftElement,
  Icon,
  Tag,
  TagLabel,
  TagCloseButton,
  Checkbox,
  Stack,
  Switch,
  FormHelperText,
  useColorModeValue,
  IconButton,
  Tooltip,
  InputRightElement,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverBody,
  PopoverArrow,
  PopoverCloseButton,
} from '@chakra-ui/react';
import {
  FiMapPin,
  FiDollarSign,
  FiCalendar,
  FiPlus,
  FiMail,
  FiLink,
  FiTag,
  FiBriefcase,
  FiUsers,
  FiGift,
  FiGlobe,
  FiInfo,
  FiSend,
  FiCheck,
  FiX,
  FiTrash2,
  FiClock,
} from 'react-icons/fi';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

// Types
type PostType = 'job' | 'project' | 'bounty' | 'grant';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  company?: string;
  website?: string;
  avatar_url?: string;
}

interface FormData {
  title: string;
  company: string;
  website: string;
  contactEmail: string;
  location: string;
  type: string;
  category: string;
  payment: string;
  deadline: string;
  description: string;
  requirements: string;
  responsibilities: string;
  skills: string[];
  applicationUrl?: string;
  tags?: string[];
  fundingAmount?: string;
  applicationType?: string;
}

// Mock user profile (in a real app, this would come from your auth context)
const mockUserProfile: UserProfile = {
  id: '123',
  name: 'Jane Smith',
  email: 'jane@example.com',
  company: 'BlockchainLabs',
  website: 'https://blockchainlabs.example.com',
  avatar_url: 'https://bit.ly/3fZnrLt',
};

// Form Categories
const categories = {
  job: ['Development', 'Design', 'Marketing', 'Management', 'Research', 'Finance', 'Support', 'Other'],
  project: ['DeFi', 'NFT', 'DAO', 'Gaming', 'Wallet', 'Infrastructure', 'Analytics', 'Education', 'Other'],
  bounty: ['Bug Fix', 'Feature Development', 'Design', 'Content', 'Research', 'Audit', 'Translation', 'Other'],
  grant: ['Research', 'Development', 'Community', 'Education', 'Infrastructure', 'Protocol', 'Other'],
};

// Types based on post type
const types = {
  job: ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'],
  project: ['Open Source', 'Private', 'Collaborative', 'Research'],
  bounty: ['One-time', 'Ongoing', 'Competition', 'Hackathon'],
  grant: ['Research', 'Development', 'Community', 'Initiative', 'Program'],
};

const PostFormPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [postType, setPostType] = useState<PostType>('job');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentSkill, setCurrentSkill] = useState('');
  const [currentTag, setCurrentTag] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form data with prefilled user information
  const [formData, setFormData] = useState<FormData>({
    title: '',
    company: '',
    website: '',
    contactEmail: '',
    location: 'Remote',
    type: '',
    category: '',
    payment: '',
    deadline: '',
    description: '',
    requirements: '',
    responsibilities: '',
    skills: [],
    applicationUrl: '',
    tags: [],
    fundingAmount: '',
    applicationType: '',
  });

  // Load user profile on component mount
  useEffect(() => {
    // In a real app, you would fetch this from your auth context or API
    setUserProfile(mockUserProfile);

    // Prefill form with user profile data
    if (mockUserProfile) {
      setFormData(prevData => ({
        ...prevData,
        company: mockUserProfile.company || '',
        contactEmail: mockUserProfile.email || '',
        website: mockUserProfile.website || '',
      }));
    }
  }, []);

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle date selection
  const handleDateChange = (value: any, event?: MouseEvent<HTMLButtonElement>) => {
    if (!value) return;
    
    let date: Date;
    
    if (Array.isArray(value)) {
      date = value[0];
    } else if (value instanceof Date) {
      date = value;
    } else {
      return; // Unhandled value type
    }
    
    const formattedDate = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    
    setFormData(prevData => ({
      ...prevData,
      deadline: formattedDate,
    }));
    setShowCalendar(false);
  };

  // Add skill to the list
  const addSkill = () => {
    if (currentSkill.trim() && !formData.skills.includes(currentSkill.trim())) {
      setFormData(prevData => ({
        ...prevData,
        skills: [...prevData.skills, currentSkill.trim()],
      }));
      setCurrentSkill('');
    }
  };

  // Remove skill from the list
  const removeSkill = (skillToRemove: string) => {
    setFormData(prevData => ({
      ...prevData,
      skills: prevData.skills.filter(skill => skill !== skillToRemove),
    }));
  };

  // Add tag to the list (for grants)
  const addTag = () => {
    if (currentTag.trim() && formData.tags && !formData.tags.includes(currentTag.trim())) {
      setFormData(prevData => ({
        ...prevData,
        tags: [...(prevData.tags || []), currentTag.trim()],
      }));
      setCurrentTag('');
    }
  };

  // Remove tag from the list
  const removeTag = (tagToRemove: string) => {
    setFormData(prevData => ({
      ...prevData,
      tags: prevData.tags?.filter(tag => tag !== tagToRemove) || [],
    }));
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validate form
    if (!formData.title || !formData.company || !formData.description) {
      toast({
        title: 'Missing required fields',
        description: 'Please fill in all required fields.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      setIsSubmitting(false);
      return;
    }

    // In a real app, you would submit the data to your API
    setTimeout(() => {
      toast({
        title: 'Success!',
        description: `Your ${postType} has been posted.`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      setIsSubmitting(false);
      
      // Navigate to the appropriate page
      navigate(`/${postType}s`);
    }, 1500);
  };

  return (
    <Box py={8} bg="gray.50" minH="100vh">
      <Container maxW="container.lg">
        <VStack spacing={8} align="stretch">
          <Box bg="white" p={6} borderRadius="lg" shadow="md" borderWidth="1px" borderColor="gray.200">
            <Heading size="lg" mb={6} color="black" textAlign="center">
              Create a New {postType.charAt(0).toUpperCase() + postType.slice(1)}
            </Heading>

            {/* Post Type Selection */}
            <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4} mb={8}>
              {(['job', 'project', 'bounty', 'grant'] as PostType[]).map((type) => (
                <Button
                  key={type}
                  onClick={() => setPostType(type)}
                  colorScheme={postType === type ? 'blue' : 'gray'}
                  variant={postType === type ? 'solid' : 'outline'}
                  size="lg"
                  h="60px"
                  w="100%"
                  borderRadius="md"
                  leftIcon={
                    type === 'job' ? <FiBriefcase /> :
                    type === 'project' ? <FiUsers /> :
                    type === 'bounty' ? <FiDollarSign /> :
                    <FiGift />
                  }
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Button>
              ))}
            </SimpleGrid>

            <form onSubmit={handleSubmit}>
              <VStack spacing={6} align="stretch">
                {/* Title */}
                <FormControl isRequired>
                  <FormLabel color="black" fontWeight="medium">Title</FormLabel>
                  <Input
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder={`Enter ${postType} title`}
                    size="lg"
                    borderColor="gray.300"
                    _hover={{ borderColor: 'gray.400' }}
                    bg="white"
                  />
                </FormControl>

                {/* Company/Organization */}
                <FormControl isRequired>
                  <FormLabel color="black" fontWeight="medium">
                    {postType === 'grant' ? 'Organization' : 'Company'} Name
                  </FormLabel>
                  <InputGroup>
                    <InputLeftElement pointerEvents="none">
                      <Icon as={FiUsers} color="gray.500" />
                    </InputLeftElement>
                    <Input
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      placeholder={postType === 'grant' ? 'Enter organization name' : 'Enter company name'}
                      size="lg"
                      borderColor="gray.300"
                      _hover={{ borderColor: 'gray.400' }}
                      bg="white"
                    />
                  </InputGroup>
                </FormControl>

                {/* Contact Information */}
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <FormControl isRequired>
                    <FormLabel color="black" fontWeight="medium">Contact Email</FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <Icon as={FiMail} color="gray.500" />
                      </InputLeftElement>
                      <Input
                        name="contactEmail"
                        value={formData.contactEmail}
                        onChange={handleInputChange}
                        placeholder="Enter contact email"
                        size="lg"
                        borderColor="gray.300"
                        _hover={{ borderColor: 'gray.400' }}
                        bg="white"
                        type="email"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl>
                    <FormLabel color="black" fontWeight="medium">Website</FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <Icon as={FiGlobe} color="gray.500" />
                      </InputLeftElement>
                      <Input
                        name="website"
                        value={formData.website}
                        onChange={handleInputChange}
                        placeholder="Enter website URL"
                        size="lg"
                        borderColor="gray.300"
                        _hover={{ borderColor: 'gray.400' }}
                        bg="white"
                      />
                    </InputGroup>
                  </FormControl>
                </SimpleGrid>

                {/* Location, Type, and Category */}
                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
                  <FormControl>
                    <FormLabel color="black" fontWeight="medium">Location</FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <Icon as={FiMapPin} color="gray.500" />
                      </InputLeftElement>
                      <Input
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="Enter location (or Remote)"
                        size="lg"
                        borderColor="gray.300"
                        _hover={{ borderColor: 'gray.400' }}
                        bg="white"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel color="black" fontWeight="medium">Type</FormLabel>
                    <Select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      placeholder={`Select ${postType} type`}
                      size="lg"
                      borderColor="gray.300"
                      _hover={{ borderColor: 'gray.400' }}
                      bg="white"
                    >
                      {types[postType].map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel color="black" fontWeight="medium">Category</FormLabel>
                    <Select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      placeholder="Select category"
                      size="lg"
                      borderColor="gray.300"
                      _hover={{ borderColor: 'gray.400' }}
                      bg="white"
                    >
                      {categories[postType].map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                </SimpleGrid>

                {/* Payment/Funding and Deadline */}
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <FormControl>
                    <FormLabel color="black" fontWeight="medium">
                      {postType === 'grant' ? 'Funding Amount' : 'Payment'}
                    </FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <Icon as={FiDollarSign} color="gray.500" />
                      </InputLeftElement>
                      <Input
                        name={postType === 'grant' ? 'fundingAmount' : 'payment'}
                        value={postType === 'grant' ? formData.fundingAmount || '' : formData.payment}
                        onChange={handleInputChange}
                        placeholder={postType === 'grant' ? 'e.g., Up to $50,000' : 'e.g., $2,000 - $5,000'}
                        size="lg"
                        borderColor="gray.300"
                        _hover={{ borderColor: 'gray.400' }}
                        bg="white"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl>
                    <FormLabel color="black" fontWeight="medium">Deadline</FormLabel>
                    <Popover
                      isOpen={showCalendar}
                      onClose={() => setShowCalendar(false)}
                      placement="bottom"
                      closeOnBlur={false}
                    >
                      <PopoverTrigger>
                        <InputGroup>
                          <InputLeftElement pointerEvents="none">
                            <Icon as={FiCalendar} color="gray.500" />
                          </InputLeftElement>
                          <Input
                            name="deadline"
                            value={formData.deadline}
                            onChange={handleInputChange}
                            placeholder="Select a deadline"
                            size="lg"
                            borderColor="gray.300"
                            _hover={{ borderColor: 'gray.400' }}
                            bg="white"
                            onClick={() => setShowCalendar(true)}
                            cursor="pointer"
                          />
                          <InputRightElement>
                            <IconButton
                              aria-label="Select date"
                              icon={<FiCalendar />}
                              size="sm"
                              variant="ghost"
                              onClick={() => setShowCalendar(!showCalendar)}
                            />
                          </InputRightElement>
                        </InputGroup>
                      </PopoverTrigger>
                      <PopoverContent width="100%" p={0}>
                        <PopoverArrow />
                        <PopoverHeader fontWeight="bold">Select Deadline</PopoverHeader>
                        <PopoverCloseButton />
                        <PopoverBody p={0}>
                          <Box p={2}>
                            <Calendar
                              onChange={handleDateChange}
                              minDate={new Date()}
                              className="custom-calendar"
                            />
                          </Box>
                        </PopoverBody>
                      </PopoverContent>
                    </Popover>
                  </FormControl>
                </SimpleGrid>

                {/* Application URL for bounties/jobs */}
                {(postType === 'job' || postType === 'bounty') && (
                  <FormControl>
                    <FormLabel color="black" fontWeight="medium">Application URL</FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <Icon as={FiLink} color="gray.500" />
                      </InputLeftElement>
                      <Input
                        name="applicationUrl"
                        value={formData.applicationUrl || ''}
                        onChange={handleInputChange}
                        placeholder="Enter application URL (optional)"
                        size="lg"
                        borderColor="gray.300"
                        _hover={{ borderColor: 'gray.400' }}
                        bg="white"
                      />
                    </InputGroup>
                  </FormControl>
                )}

                {/* Application Type for grants */}
                {postType === 'grant' && (
                  <FormControl>
                    <FormLabel color="black" fontWeight="medium">Application Type</FormLabel>
                    <Select
                      name="applicationType"
                      value={formData.applicationType || ''}
                      onChange={handleInputChange}
                      placeholder="Select application type"
                      size="lg"
                      borderColor="gray.300"
                      _hover={{ borderColor: 'gray.400' }}
                      bg="white"
                    >
                      <option value="Rolling">Rolling (No deadline)</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="One-time">One-time</option>
                      <option value="Annual">Annual</option>
                    </Select>
                  </FormControl>
                )}

                {/* Description */}
                <FormControl isRequired>
                  <FormLabel color="black" fontWeight="medium">Description</FormLabel>
                  <Textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder={`Describe the ${postType} in detail`}
                    size="lg"
                    borderColor="gray.300"
                    _hover={{ borderColor: 'gray.400' }}
                    bg="white"
                    minH="200px"
                  />
                </FormControl>

                {/* Requirements (for jobs and bounties) */}
                {(postType === 'job' || postType === 'bounty') && (
                  <FormControl>
                    <FormLabel color="black" fontWeight="medium">Requirements</FormLabel>
                    <Textarea
                      name="requirements"
                      value={formData.requirements}
                      onChange={handleInputChange}
                      placeholder="List the requirements for applicants"
                      size="lg"
                      borderColor="gray.300"
                      _hover={{ borderColor: 'gray.400' }}
                      bg="white"
                      minH="150px"
                    />
                    <FormHelperText>
                      Use a new line for each requirement. Be specific about qualifications needed.
                    </FormHelperText>
                  </FormControl>
                )}

                {/* Responsibilities (for jobs and bounties) */}
                {(postType === 'job' || postType === 'bounty') && (
                  <FormControl>
                    <FormLabel color="black" fontWeight="medium">Responsibilities</FormLabel>
                    <Textarea
                      name="responsibilities"
                      value={formData.responsibilities}
                      onChange={handleInputChange}
                      placeholder="List the responsibilities for this role"
                      size="lg"
                      borderColor="gray.300"
                      _hover={{ borderColor: 'gray.400' }}
                      bg="white"
                      minH="150px"
                    />
                    <FormHelperText>
                      Use a new line for each responsibility. Be clear about what the role entails.
                    </FormHelperText>
                  </FormControl>
                )}

                {/* Skills */}
                <FormControl>
                  <FormLabel color="black" fontWeight="medium">Required Skills</FormLabel>
                  <HStack>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <Icon as={FiTag} color="gray.500" />
                      </InputLeftElement>
                      <Input
                        value={currentSkill}
                        onChange={(e) => setCurrentSkill(e.target.value)}
                        placeholder="Add a skill"
                        size="lg"
                        borderColor="gray.300"
                        _hover={{ borderColor: 'gray.400' }}
                        bg="white"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkill();
                          }
                        }}
                      />
                    </InputGroup>
                    <Button
                      onClick={addSkill}
                      colorScheme="blue"
                      size="lg"
                      leftIcon={<FiPlus />}
                    >
                      Add
                    </Button>
                  </HStack>
                  <Box mt={4}>
                    <Flex wrap="wrap" gap={2}>
                      {formData.skills.map((skill) => (
                        <Tag
                          key={skill}
                          size="lg"
                          borderRadius="full"
                          variant="solid"
                          colorScheme="blue"
                          py={2}
                          px={4}
                        >
                          <TagLabel>{skill}</TagLabel>
                          <TagCloseButton onClick={() => removeSkill(skill)} />
                        </Tag>
                      ))}
                    </Flex>
                  </Box>
                </FormControl>

                {/* Tags (for grants) */}
                {postType === 'grant' && (
                  <FormControl>
                    <FormLabel color="black" fontWeight="medium">Focus Areas / Tags</FormLabel>
                    <HStack>
                      <InputGroup>
                        <InputLeftElement pointerEvents="none">
                          <Icon as={FiTag} color="gray.500" />
                        </InputLeftElement>
                        <Input
                          value={currentTag}
                          onChange={(e) => setCurrentTag(e.target.value)}
                          placeholder="Add a focus area tag"
                          size="lg"
                          borderColor="gray.300"
                          _hover={{ borderColor: 'gray.400' }}
                          bg="white"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addTag();
                            }
                          }}
                        />
                      </InputGroup>
                      <Button
                        onClick={addTag}
                        colorScheme="teal"
                        size="lg"
                        leftIcon={<FiPlus />}
                      >
                        Add
                      </Button>
                    </HStack>
                    <Box mt={4}>
                      <Flex wrap="wrap" gap={2}>
                        {formData.tags?.map((tag) => (
                          <Tag
                            key={tag}
                            size="lg"
                            borderRadius="full"
                            variant="solid"
                            colorScheme="teal"
                            py={2}
                            px={4}
                          >
                            <TagLabel>{tag}</TagLabel>
                            <TagCloseButton onClick={() => removeTag(tag)} />
                          </Tag>
                        ))}
                      </Flex>
                    </Box>
                  </FormControl>
                )}

                {/* Submit Button */}
                <Box mt={8}>
                  <Button
                    type="submit"
                    size="lg"
                    bg="black"
                    color="white"
                    _hover={{ bg: "gray.800" }}
                    width="100%"
                    h="60px"
                    isLoading={isSubmitting}
                    loadingText="Submitting..."
                    leftIcon={<FiSend />}
                    shadow="md"
                  >
                    Post {postType.charAt(0).toUpperCase() + postType.slice(1)}
                  </Button>
                </Box>
              </VStack>
            </form>
          </Box>
        </VStack>
      </Container>
    </Box>
  );
};

export default PostFormPage; 