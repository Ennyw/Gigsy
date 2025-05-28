import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createGrant, Grant } from '../supabase/content';
import ContentPostForm from '../components/forms/ContentPostForm';
import type { FormField } from '../components/forms/ContentPostForm';
import { useWallet } from '../contexts/WalletContext';
import { useToast } from '@chakra-ui/react';
import { 
  processFormDataWithContract,
  extractPaymentAmount,
  shouldUseSmartContract
} from '../utils/universalContract';
import { 
  FiDollarSign, 
  FiUser, 
  FiMail, 
  FiLink, 
  FiCalendar, 
  FiTag, 
  FiFileText, 
  FiList,
  FiStar,
  FiCheckSquare
} from 'react-icons/fi';

// Define categories and application types
const categories = [
  'Development',
  'Research',
  'Education',
  'Community',
  'Infrastructure',
  'Privacy',
  'Tooling',
  'Other',
];

const applicationTypes = ['Open', 'Invitation Only', 'Proposal Required', 'Application Form'];

// Define form fields
const basicFields: FormField[] = [
  {
    id: 'title',
    label: 'Grant Title',
    type: 'text',
    placeholder: 'e.g. DeFi Innovation Grant',
    required: true,
    icon: <FiFileText />
  },
  {
    id: 'organization',
    label: 'Organization Name',
    type: 'text',
    placeholder: 'e.g. Blockchain Foundation',
    required: true,
    icon: <FiUser />
  },
  {
    id: 'logo',
    label: 'Logo URL',
    type: 'url',
    placeholder: 'https://',
    helperText: 'Link to your organization logo',
    icon: <FiLink />
  },
  {
    id: 'contact_email',
    label: 'Contact Email',
    type: 'email',
    placeholder: 'grants@organization.com',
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
    id: 'featured',
    label: 'Feature this Grant (Premium)',
    type: 'switch',
    helperText: 'Featured grants appear at the top of the grants page ($25 premium)',
    defaultValue: false,
    icon: <FiStar color="black" />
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
    id: 'funding_amount',
    label: 'Funding Amount',
    type: 'text',
    placeholder: 'e.g. $10,000 - $50,000',
    required: true,
    icon: <FiDollarSign />
  },
  {
    id: 'application_type',
    label: 'Application Type',
    type: 'select',
    options: applicationTypes,
    icon: <FiCheckSquare />
  },
  {
    id: 'deadline',
    label: 'Application Deadline',
    type: 'text',
    placeholder: 'e.g. December 31, 2023',
    icon: <FiCalendar />
  }
];

const descriptionFields: FormField[] = [
  {
    id: 'description',
    label: 'Description',
    type: 'textarea',
    placeholder: 'Provide a detailed description of your grant program, eligibility, selection criteria, and application process...',
    required: true,
    icon: <FiFileText />
  }
];

const additionalFields: FormField[] = [
  {
    id: 'tags',
    label: 'Grant Tags',
    type: 'text',
    placeholder: 'e.g. DeFi, Research, Infrastructure (comma separated)',
    helperText: 'Enter tags separated by commas',
    icon: <FiTag />
  }
];

const PostGrantPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { lucid, walletAddress } = useWallet();
  const toast = useToast();

  const handleSubmit = async (formData: any): Promise<void> => {
    if (!currentUser) throw new Error('Not authenticated');
    
    // Prepare base data for submission
    const grantData: Omit<Grant, 'id' | 'created_at' | 'updated_at'> = {
      user_id: currentUser.id,
      title: formData.title,
      organization: formData.organization,
      logo: formData.logo || undefined,
      description: formData.description,
      category: formData.category,
      funding_amount: formData.funding_amount,
      deadline: formData.deadline || undefined,
      application_type: formData.application_type || undefined,
      tags: formData.tags ? formData.tags.split(',').map((tag: string) => tag.trim()) : [],
      website: formData.website || undefined,
      featured: formData.featured,
      status: 'open',
      contact_email: formData.contact_email,
    };
    
    // Check if we should use smart contract based on funding amount
    const paymentAmount = extractPaymentAmount(formData);
    console.log('Payment amount detected for grant:', paymentAmount);
    
    if (paymentAmount && paymentAmount > 0) {
      if (!walletAddress || !lucid) {
        toast({
          title: 'Wallet Connection Required',
          description: `Please connect your Cardano wallet to lock ${paymentAmount} ADA in a smart contract`,
          status: 'warning',
          duration: 5000,
          isClosable: true,
        });
        throw new Error('Wallet connection required for smart contract');
      }
      
      console.log(`🔄 Processing ${paymentAmount} ADA smart contract for grant...`);
      
      try {
        // Process form data with automatic contract integration
        const enhancedData = await processFormDataWithContract(
          grantData,
          lucid,
          walletAddress,
          'grant'
        );
        
        toast({
          title: 'Smart Contract Secured!',
          description: `${paymentAmount} ADA locked in smart contract for security`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Submit enhanced data with contract info
        const result = await createGrant(enhancedData);
        
        if (!result) {
          throw new Error('Failed to create grant');
        }
      } catch (error) {
        console.error('Error with smart contract:', error);
        toast({
          title: 'Smart Contract Error',
          description: error instanceof Error ? error.message : 'Failed to lock funds in contract',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        throw error;
      }
    } else {
      // No payment amount, submit directly without contract
      console.log('No payment amount detected, submitting grant without contract');
    const result = await createGrant(grantData);
    
    if (!result) {
      throw new Error('Failed to create grant');
      }
    }
  };

  return (
    <ContentPostForm
      contentType="grant"
      title="Post a New Grant"
      subtitle="Fund the future of blockchain innovation"
      fields={{
        basic: basicFields,
        details: detailFields,
        description: descriptionFields,
        additional: additionalFields
      }}
      submitHandler={handleSubmit}
      colorScheme="black"
      redirectPath="/grants"
    />
  );
};

export default PostGrantPage; 