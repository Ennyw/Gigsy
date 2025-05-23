import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createProject, Project } from '../supabase/content';
import ContentPostForm from '../components/forms/ContentPostForm';
import SimpleTransaction from '../components/wallet/SimpleTransaction';
import type { FormField } from '../components/forms/ContentPostForm';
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
  FiCode,
  FiCreditCard,
  FiStar,
  FiX
} from 'react-icons/fi';
import {
  Box,
  Button,
  Heading,
  Text,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  VStack,
  Center,
  Icon
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

// Define categories and project types
const categories = [
  'Development',
  'Design',
  'Marketing',
  'Documentation',
  'Security',
  'Economics',
  'Other',
];

const projectTypes = ['Open Source', 'Private', 'Hybrid', 'Research'];

// Featured project settings
const FEATURE_PRICE = 150; // ADA
const FEATURE_DESTINATION = 'addr1qxpk2qvs9xzg2sjfpt95hke9e9lr5g4fr7g634s8fw4c2lmp4409cjte87rhdcxmdj3upua0n04lqagkpg58qh9mh67srey0pa';

// Define form fields
const basicFields: FormField[] = [
  {
    id: 'title',
    label: 'Project Title',
    type: 'text',
    placeholder: 'e.g. Decentralized Identity Solution',
    required: true,
    icon: <FiCode />
  },
  {
    id: 'company',
    label: 'Organization/Team Name',
    type: 'text',
    placeholder: 'e.g. Blockchain Labs',
    required: true,
    icon: <FiUser />
  },
  {
    id: 'logo',
    label: 'Logo URL',
    type: 'url',
    placeholder: 'https://',
    helperText: 'Link to your project or organization logo',
    icon: <FiLink />
  },
  {
    id: 'contact_email',
    label: 'Contact Email',
    type: 'email',
    placeholder: 'you@organization.com',
    required: true,
    icon: <FiMail />
  },
  {
    id: 'website',
    label: 'Website',
    type: 'url',
    placeholder: 'https://',
    icon: <FiLink />
  },
  {
    id: 'location',
    label: 'Location',
    type: 'text',
    placeholder: 'Remote or location',
    defaultValue: 'Remote',
    icon: <FiMapPin />
  }
];

const detailFields: FormField[] = [
  {
    id: 'category',
    label: 'Category',
    type: 'select',
    options: categories,
    required: true,
    icon: <FiTag />
  },
  {
    id: 'type',
    label: 'Type',
    type: 'select',
    options: projectTypes,
    defaultValue: 'Open Source',
    required: true,
    icon: <FiList />
  },
  {
    id: 'payment',
    label: 'Payment/Compensation',
    type: 'text',
    placeholder: 'e.g. Volunteer, Paid, Token rewards',
    icon: <FiCreditCard />
  },
  {
    id: 'deadline',
    label: 'Timeline/Deadline',
    type: 'text',
    placeholder: 'e.g. Ongoing, Q3 2023, etc.',
    icon: <FiCalendar />
  }
];

const descriptionFields: FormField[] = [
  {
    id: 'description',
    label: 'Description',
    type: 'textarea',
    placeholder: 'Provide a detailed description of your project, its goals, and how people can get involved...',
    required: true,
    icon: <FiFileText />
  }
];

const additionalFields: FormField[] = [
  {
    id: 'skills',
    label: 'Required Skills',
    type: 'text',
    placeholder: 'e.g. Solidity, React, TypeScript (comma separated)',
    helperText: 'Enter skills separated by commas',
    icon: <FiTag />
  },
  {
    id: 'featured',
    label: 'Feature this Project (Premium)',
    type: 'switch',
    helperText: `Featured projects appear at the top of listings and on the homepage (${FEATURE_PRICE} ADA premium)`,
    defaultValue: false,
    icon: <FiStar color="black" />
  }
];

const PostProjectPage: React.FC = () => {
  const { currentUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  
  // State for form and payment handling
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingProjectData, setPendingProjectData] = useState<null | Omit<Project, 'id' | 'created_at' | 'updated_at'>>(null);
  const [featureTxHash, setFeatureTxHash] = useState<string | null>(null);
  
  // Initial form submission handler
  const handleSubmit = async (formData: any): Promise<void> => {
    if (!currentUser) throw new Error('Not authenticated');
    
    // Prepare data for submission
    const projectData: Omit<Project, 'id' | 'created_at' | 'updated_at'> = {
      user_id: currentUser.id,
      title: formData.title,
      company: formData.company,
      logo: formData.logo || undefined,
      description: formData.description,
      location: formData.location || undefined,
      category: formData.category,
      type: formData.type,
      payment: formData.payment || undefined,
      deadline: formData.deadline || undefined,
      skills: formData.skills ? formData.skills.split(',').map((skill: string) => skill.trim()) : [],
      status: 'active',
      contact_email: formData.contact_email,
      website: formData.website || undefined,
      featured: formData.featured || false,
    };
    
    // If featuring is selected, we'll need payment first
    if (formData.featured) {
      // Save the data for after payment completion
      setPendingProjectData(projectData);
      // Show payment modal
      setShowPaymentModal(true);
    } else {
      // No featuring, submit directly
      await submitToSupabase(projectData);
    }
  };
  
  // Handle successful payment
  const handlePaymentSuccess = (txHash: string) => {
    setFeatureTxHash(txHash);
    
    // Close the modal after a short delay to allow user to see success state
    setTimeout(() => {
      setShowPaymentModal(false);
      
      // Submit the project data with feature info
      if (pendingProjectData) {
        const enhancedData = {
          ...pendingProjectData,
          featured: true,
          feature_tx_hash: txHash
        };
        
        submitToSupabase(enhancedData);
      }
    }, 2000);
  };
  
  // Final submission to Supabase
  const submitToSupabase = async (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      // Submit to Supabase
      const result = await createProject(data);
      
      if (!result) {
        throw new Error('Failed to create project');
      }
      
      toast({
        title: 'Project created successfully!',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      
      // Navigate to projects page
      navigate('/projects');
    } catch (error) {
      console.error('Error submitting project:', error);
      toast({
        title: 'Error creating project',
        description: error instanceof Error ? error.message : 'An unknown error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };
  
  // Handle skipping payment but proceeding with non-featured post
  const handleSkipPayment = () => {
    setShowPaymentModal(false);
    
    if (pendingProjectData) {
      // Update to remove featured status
      const regularData = {
        ...pendingProjectData,
        featured: false
      };
      
      submitToSupabase(regularData);
    }
  };
  
  return (
    <>
      <ContentPostForm
        contentType="project"
        title="Post a New Project"
        subtitle="Share your blockchain project with the community"
        fields={{
          basic: basicFields,
          details: detailFields,
          description: descriptionFields,
          additional: additionalFields
        }}
        submitHandler={handleSubmit}
        colorScheme="black"
        redirectPath="/projects"
      />
      
      {/* Payment Modal */}
      <Modal 
        isOpen={showPaymentModal} 
        onClose={() => setShowPaymentModal(false)}
        size="lg"
        isCentered
      >
        <ModalOverlay />
        <ModalContent bg="white">
          <ModalHeader color="black">Complete Your Featured Project Payment</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {!featureTxHash ? (
              <Box mb={4}>
                <Text color="black" mb={4}>
                  Your project is almost ready! Complete the payment below to feature your project and increase its visibility.
                </Text>
                
                <SimpleTransaction
                  mode="feature"
                  featurePrice={FEATURE_PRICE}
                  featureDestination={FEATURE_DESTINATION}
                  postId={pendingProjectData?.title ? `project-${Date.now()}` : undefined}
                  postTitle={pendingProjectData?.title || "New Project"}
                  onSuccess={handlePaymentSuccess}
                />
                
                <Center mt={4}>
                  <Button 
                    variant="outline" 
                    colorScheme="gray" 
                    leftIcon={<Icon as={FiX} />}
                    onClick={handleSkipPayment}
                  >
                    Skip and post without featuring
                  </Button>
                </Center>
              </Box>
            ) : (
              <VStack spacing={4} align="center" p={4}>
                <Icon as={FiStar} boxSize={12} color="purple.500" />
                <Heading size="md" color="black">Payment Successful!</Heading>
                <Text color="black" textAlign="center">
                  Your project will be featured at the top of listings.
                  Submitting your project now...
                </Text>
              </VStack>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default PostProjectPage; 