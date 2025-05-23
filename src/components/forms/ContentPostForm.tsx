import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  FormHelperText,
  Heading,
  Input,
  Select,
  Textarea,
  VStack,
  SimpleGrid,
  Checkbox,
  Switch,
  Text,
  useToast,
  InputGroup,
  InputLeftAddon,
  InputLeftElement,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  HStack,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Progress,
  Tooltip,
  Badge,
  Flex,
  Divider,
  Step,
  StepDescription,
  StepIcon,
  StepIndicator,
  StepNumber,
  StepSeparator,
  StepStatus,
  StepTitle,
  Stepper,
  useSteps,
  useColorModeValue,
  Icon,
  Card,
  CardBody,
  Collapse,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Spacer,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { 
  FiDollarSign, 
  FiUser, 
  FiMail, 
  FiLink, 
  FiCalendar, 
  FiMapPin, 
  FiTag, 
  FiFileText, 
  FiList, 
  FiCheckSquare, 
  FiInfo,
  FiStar,
  FiGlobe,
  FiGrid,
  FiClock,
  FiCreditCard,
  FiAlertCircle,
  FiCheck,
  FiCheckCircle,
  FiEdit,
  FiAlertTriangle,
} from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import WalletConnect from '../WalletConnect';
import { useWallet } from '../../contexts/WalletContext';
import SimpleTransaction from '../wallet/SimpleTransaction';

// Define the shared form field interface
export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'textarea' | 'select' | 'date' | 'number' | 'switch' | 'price' | 'url';
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  options?: string[];
  defaultValue?: string | number | boolean;
  icon?: React.ReactNode;
}

// Define content types
export type ContentType = 'bounty' | 'project' | 'grant' | 'hackathon';

// Define props for the content post form
interface ContentPostFormProps {
  contentType: ContentType;
  title: string;
  subtitle: string;
  fields: {
    basic: FormField[];
    details: FormField[];
    description: FormField[];
    additional: FormField[];
  };
  submitHandler: (formData: any) => Promise<void>;
  colorScheme: string;
  redirectPath: string;
}

// Define steps for the form stepper
const steps = [
  { title: 'Basic Info', description: 'Core information' },
  { title: 'Details', description: 'Additional details' },
  { title: 'Description', description: 'Full description' },
  { title: 'Submit', description: 'Review & submit' },
];

// Framer motion animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } }
};

const MotionBox = motion(Box);

const ContentPostForm: React.FC<ContentPostFormProps> = ({
  contentType,
  title,
  subtitle,
  fields,
  submitHandler,
  colorScheme,
  redirectPath,
}) => {
  const { currentUser } = useAuth();
  const { wallet, walletAddress, sendTransaction } = useWallet();
  const navigate = useNavigate();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const { activeStep, setActiveStep } = useSteps({ index: 0, count: steps.length });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [walletRequired, setWalletRequired] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [transactionComplete, setTransactionComplete] = useState(false);
  const [transactionHash, setTransactionHash] = useState<string | null>(null);
  
  // Enhanced color mode values for better visibility
  const pageBg = 'white';
  const cardBg = 'white';
  const inputBg = 'white';
  const borderColor = 'gray.300';
  const highlightColor = 'black';
  const textColor = 'black';
  const formAccentColor = '#f9f9f9';
  const stepBgActive = 'black';
  const stepColorActive = 'white';
  const stepColor = 'black';
  const stepBg = '#f0f0f0';
  const dividerColor = 'gray.300';
  const placeholderColor = 'gray.500';
  const focusBorderColor = 'gray.800';
  
  // Initialize form data from fields
  const initialFormData: Record<string, any> = { termsAgreed: false };
  
  // Process all field groups to initialize form data
  [...fields.basic, ...fields.details, ...fields.description, ...fields.additional].forEach(field => {
    initialFormData[field.id] = field.defaultValue !== undefined ? field.defaultValue : 
      field.type === 'textarea' ? '' : 
      field.type === 'select' ? (field.options && field.options.length > 0 ? field.options[0] : '') : 
      field.type === 'switch' ? false : 
      field.type === 'number' ? 0 : '';
  });
  
  const [formData, setFormData] = useState(initialFormData);

  // Check if any field is named 'featured' and it's toggled on
  useEffect(() => {
    const featuredField = [...fields.basic, ...fields.details, ...fields.description, ...fields.additional]
      .find(field => field.id === 'featured');
    
    if (featuredField && formData.featured) {
      setWalletRequired(true);
    } else {
      setWalletRequired(false);
    }
  }, [formData.featured, fields]);

  // Redirect if not logged in
  useEffect(() => {
    if (!currentUser) {
      toast({
        title: 'Authentication required',
        description: `You must be logged in to post a ${contentType}`,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      navigate('/auth/login');
    }
  }, [currentUser, navigate, toast, contentType]);

  // Field validation function
  const validateField = (id: string, value: any): string => {
    const field = [...fields.basic, ...fields.details, ...fields.description, ...fields.additional]
      .find(f => f.id === id);
    
    if (!field) return '';
    
    if (field.required && (!value || value === '')) {
      return `${field.label} is required`;
    }
    
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return 'Please enter a valid email address';
      }
    }
    
    if (field.type === 'url' && value) {
      try {
        new URL(value);
      } catch (_) {
        return 'Please enter a valid URL';
      }
    }
    
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Validate the field
    const error = validateField(name, value);
    setValidationErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  const handleNumberChange = (name: string, value: string) => {
    const numValue = value === '' ? 0 : parseInt(value);
    setFormData(prev => ({ ...prev, [name]: numValue }));
    
    // Validate the field
    const error = validateField(name, numValue);
    setValidationErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
    
    // If this is the featured switch and it's being turned on, show wallet notice
    if (name === 'featured' && checked && !wallet) {
      toast({
        title: 'Wallet Connection Required',
        description: 'You need to connect a Cardano wallet to use premium features',
        status: 'info',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const nextTab = () => {
    // Validate all fields in current tab before proceeding
    let hasErrors = false;
    const fieldsToValidate = activeTab === 0 ? fields.basic : 
                            activeTab === 1 ? fields.details : 
                            fields.description.concat(fields.additional);
    
    const newErrors: Record<string, string> = {};
    fieldsToValidate.forEach(field => {
      const error = validateField(field.id, formData[field.id]);
      if (error) {
        hasErrors = true;
        newErrors[field.id] = error;
      }
    });
    
    if (hasErrors) {
      setValidationErrors(prev => ({ ...prev, ...newErrors }));
      toast({
        title: 'Please fix the errors before continuing',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    
    if (activeTab < 3) {
      setActiveTab(activeTab + 1);
      setActiveStep(activeTab + 1);
    }
  };

  const prevTab = () => {
    if (activeTab > 0) {
      setActiveTab(activeTab - 1);
      setActiveStep(activeTab - 1);
    }
  };

  // Handle transaction success
  const handlePaymentSuccess = (txHash: string) => {
    console.log(`Payment transaction successful with hash: ${txHash}`);
    setTransactionHash(txHash);
    setTransactionComplete(true);
    
    // Show success message
    toast({
      title: 'Payment successful!',
      description: 'Your content will now be featured.',
      status: 'success',
      duration: 5000,
      isClosable: true,
      position: 'top',
    });
    
    // Close modal and continue with form submission
    setShowPaymentModal(false);
    processFormSubmission(txHash);
  };

  // Process actual submission to database
  const processFormSubmission = async (txHash?: string) => {
    try {
      console.log(`Submitting ${contentType} with user ID: ${currentUser?.id}`);
      console.log('Submission data:', formData);
      console.log('Transaction hash (if featured):', txHash);
      
      // Verify user is authenticated before submission
      if (!currentUser) {
        throw new Error('You must be logged in to submit content');
      }
      
      // Make sure the user_id is correctly set to match the authenticated user
      // Use Record<string, any> to allow additional properties
      const submissionData: Record<string, any> = {
        ...formData,
        user_id: currentUser.id,
        cardano_address: formData.featured ? walletAddress : undefined
      };
      
      // Add transaction hash for featured content
      if (formData.featured && txHash) {
        console.log('Adding featured content metadata with transaction hash:', txHash);
        submissionData.featured_tx_hash = txHash;
        submissionData.featured_at = new Date().toISOString();
        submissionData.featured_until = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days
      } else if (formData.featured && !txHash) {
        console.warn('Featured content selected but no transaction hash provided!');
      }
      
      // Submit the data
      console.log('Final submission data:', submissionData);
      await submitHandler(submissionData);
      
      toast({
        title: `${contentType.charAt(0).toUpperCase() + contentType.slice(1)} posted successfully!`,
        description: `Your ${contentType} has been published and is now visible to all users`,
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top',
        icon: <Icon as={FiCheckCircle} />,
      });
      
      // Redirect to the appropriate page
      navigate(redirectPath);
    } catch (error) {
      console.error(`Error posting ${contentType}:`, error);
      let errorMessage = `There was a problem submitting your ${contentType}. `;
      
      if (error instanceof Error) {
        // Add more detailed error information
        errorMessage += error.message;
        console.error('Error details:', error);
      }
      
      // Check for specific Supabase errors
      if (typeof error === 'object' && error !== null) {
        const supabaseError = error as any;
        if (supabaseError.code) {
          errorMessage += ` (Error code: ${supabaseError.code})`;
        }
        if (supabaseError.details) {
          errorMessage += ` Details: ${supabaseError.details}`;
        }
        if (supabaseError.hint) {
          errorMessage += ` Hint: ${supabaseError.hint}`;
        }
      }
      
      toast({
        title: `Error posting ${contentType}`,
        description: errorMessage,
        status: 'error',
        duration: 7000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validation - check all required fields
    const requiredFields = [...fields.basic, ...fields.details, ...fields.description, ...fields.additional]
      .filter(field => field.required)
      .map(field => field.id);
    
    const newErrors: Record<string, string> = {};
    let hasErrors = false;
    
    requiredFields.forEach(fieldId => {
      const error = validateField(fieldId, formData[fieldId]);
      if (error) {
        hasErrors = true;
        newErrors[fieldId] = error;
      }
    });
    
    if (hasErrors) {
      setValidationErrors(prev => ({ ...prev, ...newErrors }));
      toast({
        title: 'Missing required information',
        description: 'Please fill in all required fields',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return;
    }
    
    // Check if wallet is connected when featured is selected
    if (formData.featured && !wallet) {
      toast({
        title: 'Wallet Required',
        description: 'You must connect a Cardano wallet to use premium features',
        status: 'warning',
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
    
    // If we're already processing, don't allow multiple submissions
    if (isSubmitting) {
      console.log('Submission already in progress, ignoring additional request');
      return;
    }
    
    setIsSubmitting(true);
    
    // If featured is enabled, process the payment transaction first
    if (formData.featured && wallet) {
      console.log('Featured content selected, initiating payment flow');
      // Open payment modal instead of processing immediately
      setShowPaymentModal(true);
    } else {
      // For normal posts without featuring, submit directly
      console.log('Standard content (no featuring), submitting directly');
      processFormSubmission();
    }
  };

  // Get appropriate icon for a field
  const getFieldIcon = (field: FormField) => {
    if (field.icon) return field.icon;
    
    switch (field.id) {
      case 'title': return <FiFileText />;
      case 'company':
      case 'organization':
      case 'organizer': return <FiUser />;
      case 'logo': return <FiStar />;
      case 'cover_image': return <FiGrid />;
      case 'contact_email': return <FiMail />;
      case 'website':
      case 'application_url':
      case 'registration_url': return <FiLink />;
      case 'location': return <FiMapPin />;
      case 'category': return <FiTag />;
      case 'type':
      case 'format': return <FiList />;
      case 'payment': return <FiCreditCard />;
      case 'deadline':
      case 'start_date':
      case 'end_date':
      case 'registration_deadline': return <FiCalendar />;
      case 'description': return <FiFileText />;
      case 'skills':
      case 'tracks':
      case 'tags': return <FiTag />;
      case 'min_price':
      case 'max_price':
      case 'funding_amount':
      case 'prize': return <FiDollarSign />;
      case 'participants': return <FiUser />;
      case 'featured': return <FiStar />;
      default: return <FiInfo />;
    }
  };

  // Render form field based on its type
  const renderField = (field: FormField) => {
    const error = validationErrors[field.id];
    const isInvalid = !!error;
    const fieldIcon = getFieldIcon(field);
    
    switch (field.type) {
      case 'textarea':
        return (
          <FormControl key={field.id} isRequired={field.required} isInvalid={isInvalid} mb={4}>
            <FormLabel display="flex" alignItems="center" color={textColor} fontWeight="600">
              {fieldIcon && <Box color={textColor} mr={2}>{fieldIcon}</Box>}
              <Box>{field.label}</Box>
            </FormLabel>
            <Textarea
              name={field.id}
              value={formData[field.id]}
              onChange={handleChange}
              placeholder={field.placeholder}
              minH="150px"
              borderColor={borderColor}
              bg={inputBg}
              color={textColor}
              focusBorderColor={focusBorderColor}
              _hover={{ borderColor: highlightColor }}
              _placeholder={{ color: placeholderColor }}
              boxShadow="sm"
              transition="all 0.2s ease"
              _focus={{
                boxShadow: "0 0 0 1px black",
                borderColor: "black"
              }}
            />
            {field.helperText && !error && <FormHelperText color={textColor}>{field.helperText}</FormHelperText>}
            {error && <FormHelperText color="red.500">{error}</FormHelperText>}
          </FormControl>
        );
      
      case 'select':
        return (
          <FormControl key={field.id} isRequired={field.required} isInvalid={isInvalid} mb={4}>
            <FormLabel display="flex" alignItems="center" color={textColor} fontWeight="600">
              {fieldIcon && <Box color={textColor} mr={2}>{fieldIcon}</Box>}
              <Box>{field.label}</Box>
            </FormLabel>
            <Select
              name={field.id}
              value={formData[field.id]}
              onChange={handleChange}
              borderColor={borderColor}
              bg={inputBg}
              color={textColor}
              focusBorderColor={focusBorderColor}
              _hover={{ borderColor: highlightColor }}
              boxShadow="sm"
              transition="all 0.2s ease"
              _focus={{
                boxShadow: "0 0 0 1px black",
                borderColor: "black"
              }}
            >
              {field.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
            {field.helperText && !error && <FormHelperText color={textColor}>{field.helperText}</FormHelperText>}
            {error && <FormHelperText color="red.500">{error}</FormHelperText>}
          </FormControl>
        );
      
      case 'switch':
        const isPremiumFeature = field.id === 'featured';
        return (
          <FormControl key={field.id} mb={4}>
            <FormLabel mb={2} display="flex" alignItems="center" color={textColor} fontWeight="600">
              {fieldIcon && <Box color={isPremiumFeature ? "black" : textColor} mr={2}>{fieldIcon}</Box>}
              <Box>{field.label}</Box>
              {isPremiumFeature && <Badge ml={2} colorScheme="blackAlpha">(Premium)</Badge>}
            </FormLabel>
            <HStack spacing={4}>
              <Switch
                size="md"
                isChecked={formData[field.id]}
                onChange={(e) => handleSwitchChange(field.id, e.target.checked)}
                colorScheme="black"
                sx={{
                  '& .chakra-switch__track': {
                    bg: 'gray.300',
                  },
                  '& .chakra-switch__thumb': {
                    bg: 'white',
                  },
                  '&[data-checked]': {
                    '& .chakra-switch__track': {
                      bg: isPremiumFeature ? 'black' : 'black',
                    }
                  }
                }}
              />
              {isPremiumFeature && formData[field.id] && !wallet && (
                <WalletConnect buttonText="Connect Wallet" showBalance={false} />
              )}
            </HStack>
            {field.helperText && (
              <FormHelperText color={textColor} mt={2} display="flex" alignItems="center">
                <Icon as={FiInfo} mr={1} color={isPremiumFeature ? "black" : "gray.500"} />
                {field.helperText}
              </FormHelperText>
            )}
            {isPremiumFeature && formData[field.id] && (
              <Collapse in={formData[field.id]} animateOpacity>
                <Box mt={3} p={3} bg="gray.50" borderRadius="md" borderWidth="1px" borderColor="gray.200">
                  <VStack align="start" spacing={2}>
                    <Flex align="center">
                      <Icon as={FiStar} color="black" mr={2} />
                      <Text fontWeight="medium" color="black">Premium Feature Benefits:</Text>
                    </Flex>
                    <Text fontSize="sm" color="black">• Prominent placement on listings page</Text>
                    <Text fontSize="sm" color="black">• Higher visibility to all users</Text>
                    <Text fontSize="sm" color="black">• Increased engagement and responses</Text>
                    {wallet ? (
                      <HStack mt={1}>
                        <Icon as={FiCheck} color="green.500" />
                        <Text fontSize="sm" color="green.600">Wallet connected: {wallet.name}</Text>
                      </HStack>
                    ) : (
                      <Text fontSize="sm" color="black" mt={1}>
                        Requires Cardano wallet connection to process payment
                      </Text>
                    )}
                  </VStack>
                </Box>
              </Collapse>
            )}
          </FormControl>
        );
      
      case 'number':
        return (
          <FormControl key={field.id} isRequired={field.required} isInvalid={isInvalid} mb={4}>
            <FormLabel display="flex" alignItems="center" color={textColor} fontWeight="600">
              {fieldIcon && <Box color={textColor} mr={2}>{fieldIcon}</Box>}
              <Box>{field.label}</Box>
            </FormLabel>
            <NumberInput
              min={0}
              value={formData[field.id]}
              onChange={(value) => handleNumberChange(field.id, value)}
              borderColor={borderColor}
              boxShadow="sm"
            >
              <NumberInputField 
                bg={inputBg}
                color={textColor}
                _hover={{ borderColor: highlightColor }}
                borderColor={borderColor}
                transition="all 0.2s ease"
                _focus={{
                  boxShadow: "0 0 0 1px black",
                  borderColor: "black"
                }}
              />
              <NumberInputStepper>
                <NumberIncrementStepper color={textColor} />
                <NumberDecrementStepper color={textColor} />
              </NumberInputStepper>
            </NumberInput>
            {field.helperText && !error && <FormHelperText color={textColor}>{field.helperText}</FormHelperText>}
            {error && <FormHelperText color="red.500">{error}</FormHelperText>}
          </FormControl>
        );
      
      case 'price':
        return (
          <FormControl key={field.id} isRequired={field.required} isInvalid={isInvalid} mb={4}>
            <FormLabel display="flex" alignItems="center" color={textColor} fontWeight="600">
              {fieldIcon && <Box color={textColor} mr={2}>{fieldIcon}</Box>}
              <Box>{field.label}</Box>
            </FormLabel>
            <InputGroup>
              <InputLeftAddon children={<FiDollarSign color="black" />} bg="gray.100" color="black" />
              <Input
                name={field.id}
                type="number"
                value={formData[field.id]}
                onChange={handleChange}
                placeholder={field.placeholder}
                borderColor={borderColor}
                bg={inputBg}
                color={textColor}
                focusBorderColor={focusBorderColor}
                _hover={{ borderColor: highlightColor }}
                _placeholder={{ color: placeholderColor }}
                boxShadow="sm"
                transition="all 0.2s ease"
                _focus={{
                  boxShadow: "0 0 0 1px black",
                  borderColor: "black"
                }}
              />
            </InputGroup>
            {field.helperText && !error && <FormHelperText color={textColor}>{field.helperText}</FormHelperText>}
            {error && <FormHelperText color="red.500">{error}</FormHelperText>}
          </FormControl>
        );
      
      case 'date':
        return (
          <FormControl key={field.id} isRequired={field.required} isInvalid={isInvalid} mb={4}>
            <FormLabel display="flex" alignItems="center" color={textColor} fontWeight="600">
              {fieldIcon && <Box color={textColor} mr={2}>{fieldIcon}</Box>}
              <Box>{field.label}</Box>
            </FormLabel>
            <InputGroup>
              <InputLeftElement pointerEvents="none" color="black">
                <FiCalendar />
              </InputLeftElement>
              <Input
                name={field.id}
                type="date"
                value={formData[field.id]}
                onChange={handleChange}
                pl="2.5rem"
                borderColor={borderColor}
                bg={inputBg}
                color={textColor}
                focusBorderColor={focusBorderColor}
                _hover={{ borderColor: highlightColor }}
                boxShadow="sm"
                transition="all 0.2s ease"
                _focus={{
                  boxShadow: "0 0 0 1px black",
                  borderColor: "black"
                }}
              />
            </InputGroup>
            {field.helperText && !error && <FormHelperText color={textColor}>{field.helperText}</FormHelperText>}
            {error && <FormHelperText color="red.500">{error}</FormHelperText>}
          </FormControl>
        );
      
      // Default: text, email, url inputs
      default:
        return (
          <FormControl key={field.id} isRequired={field.required} isInvalid={isInvalid} mb={4}>
            <FormLabel display="flex" alignItems="center" color={textColor} fontWeight="600">
              {fieldIcon && <Box color={textColor} mr={2}>{fieldIcon}</Box>}
              <Box>{field.label}</Box>
            </FormLabel>
            <InputGroup>
              <InputLeftElement pointerEvents="none" color="black">
                {fieldIcon}
              </InputLeftElement>
              <Input
                name={field.id}
                type={field.type === 'email' ? 'email' : field.type === 'url' ? 'url' : 'text'}
                value={formData[field.id]}
                onChange={handleChange}
                placeholder={field.placeholder}
                pl="2.5rem"
                borderColor={borderColor}
                bg={inputBg}
                color={textColor}
                focusBorderColor={focusBorderColor}
                _hover={{ borderColor: highlightColor }}
                _placeholder={{ color: placeholderColor }}
                boxShadow="sm"
                transition="all 0.2s ease"
                _focus={{
                  boxShadow: "0 0 0 1px black",
                  borderColor: "black"
                }}
              />
            </InputGroup>
            {field.helperText && !error && <FormHelperText color={textColor}>{field.helperText}</FormHelperText>}
            {error && <FormHelperText color="red.500">{error}</FormHelperText>}
          </FormControl>
        );
    }
  };

  // Payment modal for featured content
  const renderPaymentModal = () => (
    <Modal 
      isOpen={showPaymentModal} 
      onClose={() => {
        // Only allow closing if not submitting
        if (!isSubmitting) {
          setShowPaymentModal(false);
          setIsSubmitting(false);
        }
      }}
      closeOnOverlayClick={!isSubmitting}
      closeOnEsc={!isSubmitting}
    >
      <ModalOverlay />
      <ModalContent bg="white">
        <ModalHeader color="black">Feature Your {contentType.charAt(0).toUpperCase() + contentType.slice(1)}</ModalHeader>
        {!isSubmitting && <ModalCloseButton />}
        <ModalBody pb={6}>
          <Text mb={4} color="black">
            To feature your {contentType}, a payment of 150 ADA is required. This payment ensures your content gets premium placement.
          </Text>
          
          <SimpleTransaction 
            mode="feature" 
            onSuccess={handlePaymentSuccess}
            featurePrice={150}
            featureDestination="addr1qxpk2qvs9xzg2sjfpt95hke9e9lr5g4fr7g634s8fw4c2lmp4409cjte87rhdcxmdj3upua0n04lqagkpg58qh9mh67srey0pa"
            postId={`${contentType}_${Date.now()}`}
            postTitle={formData.title || `New ${contentType}`}
          />
          
          {!isSubmitting && (
            <Button 
              mt={4} 
              size="sm" 
              onClick={() => {
                setShowPaymentModal(false);
                setIsSubmitting(false);
              }}
              colorScheme="gray"
            >
              Cancel
            </Button>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );

  return (
    <Box py={8} bg={pageBg} width="100%">
      <Container maxW="container.xl">
        <Box mb={8} textAlign="center">
          <Heading as="h1" size="xl" mb={2} color={textColor}>
            {title}
          </Heading>
          <Text fontSize="lg" color={textColor}>
            {subtitle}
          </Text>
        </Box>

        {/* Stepper */}
        <Box mb={8} px={{ base: 4, md: 8 }}>
          <Stepper colorScheme="blackAlpha" size="md" index={activeStep} gap="0">
            {steps.map((step, index) => (
              <Step key={index} onClick={() => index < activeStep && setActiveStep(index)}>
                <StepIndicator
                  cursor={index < activeStep ? 'pointer' : 'default'}
                  bg={index <= activeStep ? stepBgActive : stepBg}
                  color={index <= activeStep ? stepColorActive : stepColor}
                >
                  <StepStatus
                    complete={<StepIcon />}
                    incomplete={<StepNumber />}
                    active={<StepNumber />}
                  />
                </StepIndicator>
                <Box flexShrink="0">
                  <StepTitle color={textColor} fontWeight="600">{step.title}</StepTitle>
                  <StepDescription color={textColor}>{step.description}</StepDescription>
                </Box>
                <StepSeparator />
              </Step>
            ))}
          </Stepper>
        </Box>

        <Card 
          bg={cardBg} 
          boxShadow="lg" 
          borderRadius="xl" 
          borderWidth="1px" 
          borderColor={borderColor}
          overflow="hidden"
          transition="all 0.3s ease"
          _hover={{
            boxShadow: "xl",
            transform: "translateY(-2px)"
          }}
        >
          <CardBody p={0}>
            <form onSubmit={handleSubmit}>
              <Tabs 
                variant="enclosed" 
                colorScheme="blackAlpha" 
                index={activeTab}
                onChange={(index) => {
                  setActiveTab(index);
                  setActiveStep(index);
                }}
              >
                <TabList 
                  bg={formAccentColor} 
                  borderBottomWidth="2px" 
                  borderBottomColor={borderColor}
                >
                  <Tab 
                    fontWeight="semibold"
                    color={textColor}
                    position="relative"
                    transition="all 0.2s ease"
                    _selected={{ 
                      color: highlightColor, 
                      bg: cardBg,
                      borderBottomWidth: '2px', 
                      borderColor: highlightColor 
                    }}
                    _hover={{
                      color: "gray.900",
                      bg: "gray.50"
                    }}
                  >
                    <Icon as={FiUser} mr={2} color="currentColor" />
                    Basic Information
                  </Tab>
                  <Tab 
                    fontWeight="semibold"
                    color={textColor}
                    position="relative"
                    transition="all 0.2s ease"
                    _selected={{ 
                      color: highlightColor, 
                      bg: cardBg,
                      borderBottomWidth: '2px', 
                      borderColor: highlightColor 
                    }}
                    _hover={{
                      color: "gray.900",
                      bg: "gray.50"
                    }}
                  >
                    <Icon as={FiList} mr={2} color="currentColor" />
                    Details
                  </Tab>
                  <Tab 
                    fontWeight="semibold"
                    color={textColor}
                    position="relative"
                    transition="all 0.2s ease"
                    _selected={{ 
                      color: highlightColor, 
                      bg: cardBg,
                      borderBottomWidth: '2px', 
                      borderColor: highlightColor 
                    }}
                    _hover={{
                      color: "gray.900",
                      bg: "gray.50"
                    }}
                  >
                    <Icon as={FiFileText} mr={2} color="currentColor" />
                    Description
                  </Tab>
                  <Tab 
                    fontWeight="semibold"
                    color={textColor}
                    position="relative"
                    transition="all 0.2s ease"
                    _selected={{ 
                      color: highlightColor, 
                      bg: cardBg,
                      borderBottomWidth: '2px', 
                      borderColor: highlightColor 
                    }}
                    _hover={{
                      color: "gray.900",
                      bg: "gray.50"
                    }}
                  >
                    <Icon as={FiCheckSquare} mr={2} color="currentColor" />
                    Submit
                  </Tab>
                </TabList>
                
                <TabPanels>
                  {/* Tab 1: Basic Information */}
                  <TabPanel p={{ base: 4, md: 8 }}>
                    <MotionBox
                      variants={fadeIn}
                      initial="hidden"
                      animate="visible"
                    >
                      <VStack spacing={8} align="stretch">
                        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
                          {fields.basic.map(renderField)}
                        </SimpleGrid>
                        <Box display="flex" justifyContent="flex-end">
                          <Button 
                            bg="black"
                            color="white"
                            onClick={nextTab}
                            size="lg"
                            rightIcon={<Icon as={FiCheck} />}
                            _hover={{ bg: "black", opacity: 0.8 }}
                          >
                            Next: Details
                          </Button>
                        </Box>
                      </VStack>
                    </MotionBox>
                  </TabPanel>
                  
                  {/* Tab 2: Details */}
                  <TabPanel p={{ base: 4, md: 8 }}>
                    <MotionBox
                      variants={fadeIn}
                      initial="hidden"
                      animate="visible"
                    >
                      <VStack spacing={8} align="stretch">
                        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
                          {fields.details.map(renderField)}
                        </SimpleGrid>
                        <Box display="flex" justifyContent="space-between">
                          <Button 
                            variant="outline"
                            onClick={prevTab}
                            size="lg"
                            borderColor="black"
                            transition="all 0.2s ease"
                            _hover={{
                              bg: "gray.50",
                              transform: "translateY(-1px)",
                              boxShadow: "sm"
                            }}
                          >
                            Back
                          </Button>
                          <Button 
                            bg="black"
                            color="white"
                            onClick={nextTab}
                            size="lg"
                            rightIcon={<Icon as={FiCheck} />}
                            _hover={{ 
                              bg: "black", 
                              opacity: 0.9,
                              transform: "translateY(-1px)",
                              boxShadow: "md"
                            }}
                            transition="all 0.2s ease"
                          >
                            Next: Description
                          </Button>
                        </Box>
                      </VStack>
                    </MotionBox>
                  </TabPanel>
                  
                  {/* Tab 3: Description */}
                  <TabPanel p={{ base: 4, md: 8 }}>
                    <MotionBox
                      variants={fadeIn}
                      initial="hidden"
                      animate="visible"
                    >
                      <VStack spacing={8} align="stretch">
                        {fields.description.map(renderField)}
                        
                        {fields.additional.length > 0 && (
                          <>
                            <Divider my={4} borderColor={dividerColor} />
                            <Heading size="md" mb={4} color={highlightColor}>
                              <Flex align="center">
                                <Icon as={FiInfo} mr={2} />
                                Additional Information
                              </Flex>
                            </Heading>
                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
                              {fields.additional.map(renderField)}
                            </SimpleGrid>
                          </>
                        )}
                        
                        <Box display="flex" justifyContent="space-between">
                          <Button 
                            variant="outline"
                            onClick={prevTab}
                            size="lg"
                            borderColor="black"
                            transition="all 0.2s ease"
                            _hover={{
                              bg: "gray.50",
                              transform: "translateY(-1px)",
                              boxShadow: "sm"
                            }}
                          >
                            Back
                          </Button>
                          <Button 
                            bg="black"
                            color="white"
                            onClick={nextTab}
                            size="lg"
                            rightIcon={<Icon as={FiCheckSquare} />}
                            _hover={{ 
                              bg: "black", 
                              opacity: 0.9,
                              transform: "translateY(-1px)",
                              boxShadow: "md"
                            }}
                            transition="all 0.2s ease"
                          >
                            Review & Submit
                          </Button>
                        </Box>
                      </VStack>
                    </MotionBox>
                  </TabPanel>
                  
                  {/* Tab 4: Submit */}
                  <TabPanel p={{ base: 4, md: 8 }}>
                    <MotionBox
                      variants={fadeIn}
                      initial="hidden"
                      animate="visible"
                    >
                      <VStack spacing={8} align="stretch">
                        <Box 
                          bg={formAccentColor} 
                          p={6} 
                          borderRadius="md" 
                          borderWidth="1px"
                          borderColor={borderColor}
                        >
                          <Heading size="md" mb={6} color={textColor}>
                            <Flex align="center">
                              <Icon as={FiCheckSquare} mr={2} />
                              Review Your {contentType.charAt(0).toUpperCase() + contentType.slice(1)}
                            </Flex>
                          </Heading>
                          
                          <VStack spacing={6} align="stretch">
                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                              {/* Basic Info Section */}
                              <Box 
                                p={4} 
                                borderWidth="1px" 
                                borderRadius="md" 
                                borderColor={borderColor}
                                bg={cardBg}
                                transition="all 0.2s ease"
                                _hover={{
                                  boxShadow: "md",
                                  borderColor: "gray.300"
                                }}
                              >
                                <Heading size="sm" mb={3} color={textColor}>
                                  <Flex align="center">
                                    <Icon as={FiUser} mr={2} color={textColor} />
                                    Basic Information
                                  </Flex>
                                </Heading>
                                <VStack align="start" spacing={3}>
                                  <HStack>
                                    <Text fontWeight="bold" minW="120px" color={textColor}>Title:</Text>
                                    <Text color={textColor}>{formData.title || 'Not specified'}</Text>
                                  </HStack>
                                  <HStack>
                                    <Text fontWeight="bold" minW="120px" color={textColor}>
                                      {contentType === 'grant' ? 'Organization:' : 
                                       contentType === 'hackathon' ? 'Organizer:' : 'Company:'}
                                    </Text>
                                    <Text color={textColor}>
                                      {formData[contentType === 'grant' ? 'organization' : 
                                                contentType === 'hackathon' ? 'organizer' : 'company'] || 'Not specified'}
                                    </Text>
                                  </HStack>
                                  <HStack>
                                    <Text fontWeight="bold" minW="120px" color={textColor}>Contact:</Text>
                                    <Text color={textColor}>{formData.contact_email || 'Not specified'}</Text>
                                  </HStack>
                                </VStack>
                              </Box>
                              
                              {/* Details Section */}
                              <Box 
                                p={4} 
                                borderWidth="1px" 
                                borderRadius="md" 
                                borderColor={borderColor}
                                bg={cardBg}
                                transition="all 0.2s ease"
                                _hover={{
                                  boxShadow: "md",
                                  borderColor: "gray.300"
                                }}
                              >
                                <Heading size="sm" mb={3} color={textColor}>
                                  <Flex align="center">
                                    <Icon as={FiList} mr={2} color={textColor} />
                                    Details
                                  </Flex>
                                </Heading>
                                <VStack align="start" spacing={3}>
                                  {fields.details.slice(0, 3).map(field => (
                                    <HStack key={field.id}>
                                      <Text fontWeight="bold" minW="120px" color={textColor}>{field.label}:</Text>
                                      <Text color={textColor}>{formData[field.id] || 'Not specified'}</Text>
                                    </HStack>
                                  ))}
                                </VStack>
                              </Box>
                            </SimpleGrid>
                            
                            {/* Description Section */}
                            <Box 
                              p={4} 
                              borderWidth="1px" 
                              borderRadius="md" 
                              borderColor={borderColor}
                              bg={cardBg}
                              transition="all 0.2s ease"
                              _hover={{
                                boxShadow: "md",
                                borderColor: "gray.300"
                              }}
                            >
                              <Heading size="sm" mb={3} color={textColor}>
                                <Flex align="center">
                                  <Icon as={FiFileText} mr={2} color={textColor} />
                                  Description
                                </Flex>
                              </Heading>
                              <Text whiteSpace="pre-wrap" fontSize="sm" color={textColor}>
                                {formData.description || 'No description provided'}
                              </Text>
                            </Box>
                          </VStack>
                        </Box>
                        
                        <FormControl isRequired mb={6}>
                          <Checkbox
                            name="termsAgreed"
                            isChecked={formData.termsAgreed}
                            onChange={handleCheckboxChange}
                            colorScheme="blackAlpha"
                            size="lg"
                          >
                            <Text fontWeight="medium" color={textColor}>
                              I agree to the terms and conditions for posting content
                            </Text>
                          </Checkbox>
                        </FormControl>
                        
                        <Box display="flex" justifyContent="space-between">
                          <Button 
                            variant="outline"
                            onClick={prevTab}
                            size="lg"
                            leftIcon={<Icon as={FiAlertCircle} />}
                            borderColor="black"
                            color={textColor}
                            transition="all 0.2s ease"
                            _hover={{
                              bg: "gray.50",
                              transform: "translateY(-1px)",
                              boxShadow: "sm"
                            }}
                          >
                            Go Back to Edit
                          </Button>
                          <Button
                            bg="black"
                            color="white"
                            size="lg"
                            width={{ base: "full", md: "200px" }}
                            type="submit"
                            isLoading={isSubmitting}
                            loadingText="Submitting..."
                            leftIcon={<Icon as={FiCheckCircle} />}
                            _hover={{ 
                              bg: "black", 
                              opacity: 0.9,
                              transform: "translateY(-1px)",
                              boxShadow: "md"
                            }}
                            transition="all 0.2s ease"
                          >
                            Post {contentType.charAt(0).toUpperCase() + contentType.slice(1)}
                          </Button>
                        </Box>
                      </VStack>
                    </MotionBox>
                  </TabPanel>
                </TabPanels>
              </Tabs>
            </form>
          </CardBody>
        </Card>

        {/* Add the payment modal renderer */}
        {renderPaymentModal()}
      </Container>
    </Box>
  );
};

// Only export the component since types are already exported in their declarations
export default ContentPostForm; 