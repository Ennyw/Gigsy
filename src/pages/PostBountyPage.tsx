import React from 'react';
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
  FiStar
} from 'react-icons/fi';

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
    id: 'payment',
    label: 'Payment',
    type: 'text',
    placeholder: 'e.g. Fixed, Hourly, etc.',
    icon: <FiDollarSign />
  },
  {
    id: 'min_price',
    label: 'Minimum Price',
    type: 'price',
    placeholder: 'Min',
    icon: <FiDollarSign />
  },
  {
    id: 'max_price',
    label: 'Maximum Price',
    type: 'price',
    placeholder: 'Max',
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
    helperText: 'Featured bounties appear at the top of listings and get more visibility ($20 fee)',
    defaultValue: false,
    icon: <FiStar color="black" />
  }
];

const PostBountyPage: React.FC = () => {
  const { currentUser } = useAuth();

  const handleSubmit = async (formData: any): Promise<void> => {
    if (!currentUser) throw new Error('Not authenticated');
    
    // Prepare data for submission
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
      payment: formData.payment || undefined,
      min_price: formData.min_price ? parseFloat(formData.min_price) : undefined,
      max_price: formData.max_price ? parseFloat(formData.max_price) : undefined,
      deadline: formData.deadline || undefined,
      skills: formData.skills ? formData.skills.split(',').map((skill: string) => skill.trim()) : [],
      application_url: formData.application_url || undefined,
      status: 'open',
      contact_email: formData.contact_email,
      website: formData.website || undefined,
      featured: formData.featured || false,
    };
    
    // Submit to Supabase
    const result = await createBounty(bountyData);
    
    if (!result) {
      throw new Error('Failed to create bounty');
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