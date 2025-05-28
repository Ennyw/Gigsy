import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createBounty, Bounty } from '../supabase/content';
import ContentPostForm from '../components/forms/ContentPostForm';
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
  FiBriefcase,
  FiStar,
  FiShield
} from 'react-icons/fi';
import {
  useToast
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../contexts/WalletContext';

// Import universal contract utilities
import { 
  processFormDataWithContract,
  extractPaymentAmount,
  shouldUseSmartContract
} from '../utils/universalContract';

// Define categories and bounty types
const categories = [
  'Development',
  'Design',
  'Marketing',
  'Documentation',
  'Security',
  'Economics',
  'Other',
];

const bountyTypes = ['One-time', 'Ongoing', 'Contest', 'Hackathon'];

// Define form fields
const basicFields: FormField[] = [
  {
    id: 'title',
    label: 'Bounty Title',
    type: 'text',
    placeholder: 'e.g. Smart Contract Audit',
    required: true,
    icon: <FiBriefcase />
  },
  {
    id: 'company',
    label: 'Company/Project Name',
    type: 'text',
    placeholder: 'e.g. Blockchain Labs',
    required: true,
    icon: <FiUser />
  },
  {
    id: 'logo',
    label: 'Company Logo URL',
    type: 'url',
    placeholder: 'https://',
    helperText: 'Link to your company or project logo'
  },
  {
    id: 'contact_email',
    label: 'Contact Email',
    type: 'email',
    placeholder: 'you@company.com',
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
    id: 'application_url',
    label: 'Application URL',
    type: 'url',
    placeholder: 'https://',
    helperText: 'Link where developers can apply',
    icon: <FiLink />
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
    options: bountyTypes,
    defaultValue: 'One-time',
    required: true,
    icon: <FiList />
  },
  {
    id: 'location',
    label: 'Location',
    type: 'text',
    placeholder: 'Remote or location',
    defaultValue: 'Remote',
    icon: <FiMapPin />
  },
  {
    id: 'payment_amount',
    label: 'Payment Amount (ADA)',
    type: 'price',
    placeholder: 'Amount to be locked in contract',
    helperText: 'This ADA amount will be automatically locked in a smart contract for security and released upon completion',
    icon: <FiDollarSign />
  },
  {
    id: 'deadline',
    label: 'Deadline',
    type: 'date',
    icon: <FiCalendar />
  }
];

const descriptionFields: FormField[] = [
  {
    id: 'description',
    label: 'Description',
    type: 'textarea',
    placeholder: 'Provide a detailed description of the bounty...',
    required: true,
    icon: <FiFileText />
  },
  {
    id: 'requirements',
    label: 'Requirements',
    type: 'textarea',
    placeholder: 'List any specific requirements for this bounty...',
    icon: <FiList />
  },
  {
    id: 'responsibilities',
    label: 'Responsibilities',
    type: 'textarea',
    placeholder: 'Describe the responsibilities of the person taking on this bounty...',
    icon: <FiList />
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
    label: 'Feature this Bounty (Premium)',
    type: 'switch',
    helperText: 'Featured bounties appear at the top of listings and get more visibility (150 ADA fee)',
    defaultValue: false,
    icon: <FiStar color="black" />
  }
];

const PostBountyPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { walletAddress, lucid } = useWallet();
  const toast = useToast();
  const navigate = useNavigate();
  
  // State for smart contract integration




  // Initial form submission handler
  const handleSubmit = async (formData: any): Promise<void> => {
    if (!currentUser) throw new Error('Not authenticated');
    
    // Prepare base data for submission
    const bountyData: Omit<Bounty, 'id' | 'created_at' | 'updated_at'> = {
      user_id: currentUser.id,
      title: formData.title,
      company: formData.company,
      logo: formData.logo || undefined,
      description: formData.description,
      requirements: formData.requirements || undefined,
      responsibilities: formData.responsibilities || undefined,
      location: formData.location || undefined,
      category: formData.category,
      type: formData.type,
      payment_amount: formData.payment_amount ? parseFloat(formData.payment_amount) : undefined,
      deadline: formData.deadline || undefined,
      skills: formData.skills ? formData.skills.split(',').map((skill: string) => skill.trim()) : [],
      application_url: formData.application_url || undefined,
      status: 'open',
      contact_email: formData.contact_email,
      website: formData.website || undefined,
      featured: formData.featured || false,
    };
    
    // Check if we should use smart contract based on payment amount
    const paymentAmount = extractPaymentAmount(formData);
    console.log('Payment amount detected:', paymentAmount);
    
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
      
      console.log(`🔄 Processing ${paymentAmount} ADA smart contract for bounty...`);
      
      try {
        // Process form data with automatic contract integration
        const enhancedData = await processFormDataWithContract(
          bountyData,
          lucid,
          walletAddress,
          'bounty'
        );
        
        toast({
          title: 'Smart Contract Secured!',
          description: `${paymentAmount} ADA locked in smart contract for security`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Submit enhanced data with contract info
        await submitToSupabase(enhancedData);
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
      console.log('No payment amount detected, submitting without contract');
      await submitToSupabase(bountyData);
    }
  };



  // Final submission to Supabase
  const submitToSupabase = async (data: Omit<Bounty, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const result = await createBounty(data);
    
    if (!result) {
      throw new Error('Failed to create bounty');
    }
      
      toast({
        title: 'Bounty created successfully!',
        description: data.is_contract_backed ? 'Funds have been locked in the smart contract for security.' : 'Your bounty is now live.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      
      // Navigate to bounties page
      navigate('/bounties');
    } catch (error) {
      console.error('Error submitting bounty:', error);
      toast({
        title: 'Error creating bounty',
        description: error instanceof Error ? error.message : 'An unknown error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };



  return (
    <ContentPostForm
      contentType="bounty"
      title="Post a New Bounty"
      subtitle="Find talent for your blockchain project tasks"
      fields={{
        basic: basicFields,
        details: detailFields,
        description: descriptionFields,
        additional: additionalFields
      }}
      submitHandler={handleSubmit}
      colorScheme="black"
      redirectPath="/bounties"
    />
  );
};

export default PostBountyPage; 