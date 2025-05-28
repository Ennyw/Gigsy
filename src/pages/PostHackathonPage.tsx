import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createHackathon, Hackathon } from '../supabase/content';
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
  FiMapPin, 
  FiTag, 
  FiFileText, 
  FiList,
  FiStar,
  FiGrid,
  FiUsers,
  FiGlobe,
  FiAward
} from 'react-icons/fi';

// Define format options
const formatOptions = ['In-person', 'Virtual', 'Hybrid'];

// Define form fields
const basicFields: FormField[] = [
  {
    id: 'title',
    label: 'Hackathon Title',
    type: 'text',
    placeholder: 'e.g. Blockchain Developer Challenge',
    required: true,
    icon: <FiAward />
  },
  {
    id: 'organizer',
    label: 'Organizer Name',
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
    id: 'cover_image',
    label: 'Cover Image URL',
    type: 'url',
    placeholder: 'https://',
    helperText: 'Banner image for your hackathon',
    icon: <FiGrid />
  },
  {
    id: 'contact_email',
    label: 'Contact Email',
    type: 'email',
    placeholder: 'hackathon@organization.com',
    required: true,
    icon: <FiMail />
  },
  {
    id: 'website',
    label: 'Website',
    type: 'url',
    placeholder: 'https://',
    icon: <FiGlobe />
  }
];

const detailFields: FormField[] = [
  {
    id: 'start_date',
    label: 'Start Date',
    type: 'text',
    placeholder: 'e.g. January 15, 2024',
    required: true,
    icon: <FiCalendar />
  },
  {
    id: 'end_date',
    label: 'End Date',
    type: 'text',
    placeholder: 'e.g. January 17, 2024',
    required: true,
    icon: <FiCalendar />
  },
  {
    id: 'location',
    label: 'Location',
    type: 'text',
    placeholder: 'e.g. San Francisco, CA or Virtual',
    required: true,
    icon: <FiMapPin />
  },
  {
    id: 'format',
    label: 'Format',
    type: 'select',
    options: formatOptions,
    defaultValue: 'Virtual',
    required: true,
    icon: <FiGlobe />
  },
  {
    id: 'prize',
    label: 'Prize',
    type: 'text',
    placeholder: 'e.g. $50,000 in prizes',
    required: true,
    icon: <FiDollarSign />
  },
  {
    id: 'registration_url',
    label: 'Registration URL',
    type: 'url',
    placeholder: 'https://',
    icon: <FiLink />
  },
  {
    id: 'registration_deadline',
    label: 'Registration Deadline',
    type: 'text',
    placeholder: 'e.g. January 10, 2024',
    icon: <FiCalendar />
  },
  {
    id: 'participants',
    label: 'Expected Participants',
    type: 'number',
    defaultValue: 0,
    icon: <FiUsers />
  }
];

const descriptionFields: FormField[] = [
  {
    id: 'description',
    label: 'Description',
    type: 'textarea',
    placeholder: 'Provide a detailed description of your hackathon, including themes, goals, judging criteria, and other important information...',
    required: true,
    icon: <FiFileText />
  }
];

const additionalFields: FormField[] = [
  {
    id: 'tracks',
    label: 'Hackathon Tracks',
    type: 'text',
    placeholder: 'e.g. DeFi, NFTs, Gaming, Privacy (comma separated)',
    helperText: 'Enter tracks separated by commas',
    icon: <FiList />
  },
  {
    id: 'video_url',
    label: 'Video Recording URL',
    type: 'url',
    placeholder: 'https://youtube.com/embed/...',
    helperText: 'Enter a URL to a video recording of the hackathon (YouTube embed URL)',
    icon: <FiLink />
  },
  {
    id: 'livestream_url',
    label: 'Livestream URL',
    type: 'url',
    placeholder: 'https://youtube.com/embed/live_stream?channel=...',
    helperText: 'Enter a URL to a livestream of the hackathon (YouTube embed URL)',
    icon: <FiLink />
  },
  {
    id: 'has_video',
    label: 'Display Video Content',
    type: 'switch',
    helperText: 'Enable to display video instead of cover image for featured hackathons',
    defaultValue: false,
    icon: <FiStar color="black" />
  },
  {
    id: 'featured',
    label: 'Feature this Hackathon (Premium)',
    type: 'switch',
    helperText: 'Featured hackathons appear prominently on the hackathons page ($30 premium)',
    defaultValue: false,
    icon: <FiStar color="black" />
  }
];

const PostHackathonPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { lucid, walletAddress } = useWallet();
  const toast = useToast();

  const handleSubmit = async (formData: any): Promise<void> => {
    if (!currentUser) throw new Error('Not authenticated');
    
    // Prepare base data for submission
    const hackathonData: Omit<Hackathon, 'id' | 'created_at' | 'updated_at'> = {
      user_id: currentUser.id,
      title: formData.title,
      organizer: formData.organizer,
      logo: formData.logo || undefined,
      cover_image: formData.cover_image || undefined,
      description: formData.description,
      start_date: formData.start_date,
      end_date: formData.end_date,
      location: formData.location,
      format: formData.format,
      prize: formData.prize,
      tracks: formData.tracks ? formData.tracks.split(',').map((track: string) => track.trim()) : [],
      registration_url: formData.registration_url || undefined,
      registration_deadline: formData.registration_deadline || undefined,
      participants: formData.participants || 0,
      featured: formData.featured,
      video_url: formData.video_url || undefined,
      livestream_url: formData.livestream_url || undefined,
      has_video: formData.has_video || false,
      status: 'upcoming',
      contact_email: formData.contact_email,
      website: formData.website || undefined,
    };
    
    // Check if we should use smart contract based on prize amount
    const paymentAmount = extractPaymentAmount(formData);
    console.log('Payment amount detected for hackathon:', paymentAmount);
    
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
      
      console.log(`🔄 Processing ${paymentAmount} ADA smart contract for hackathon...`);
      
      try {
        // Process form data with automatic contract integration
        const enhancedData = await processFormDataWithContract(
          hackathonData,
          lucid,
          walletAddress,
          'hackathon'
        );
        
        toast({
          title: 'Smart Contract Secured!',
          description: `${paymentAmount} ADA locked in smart contract for security`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Submit enhanced data with contract info
        const result = await createHackathon(enhancedData);
        
        if (!result) {
          throw new Error('Failed to create hackathon');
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
      console.log('No payment amount detected, submitting hackathon without contract');
    const result = await createHackathon(hackathonData);
    
    if (!result) {
      throw new Error('Failed to create hackathon');
      }
    }
  };

  return (
    <ContentPostForm
      contentType="hackathon"
      title="Post a New Hackathon"
      subtitle="Bring innovators together to build the future"
      fields={{
        basic: basicFields,
        details: detailFields,
        description: descriptionFields,
        additional: additionalFields
      }}
      submitHandler={handleSubmit}
      colorScheme="black"
      redirectPath="/hackathons"
    />
  );
};

export default PostHackathonPage; 