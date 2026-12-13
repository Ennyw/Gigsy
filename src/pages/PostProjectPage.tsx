import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createProject, Project } from '../supabase/content';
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
  FiCode,
  FiCreditCard,
  FiStar,
  FiX
} from 'react-icons/fi';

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
  }
];

const PostProjectPage: React.FC = () => {
  const { currentUser } = useAuth();

  // ContentPostForm shows the success/error toast and redirects; errors must propagate.
  const handleSubmit = async (formData: any): Promise<void> => {
    if (!currentUser) throw new Error('Not authenticated');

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
      featured: false, // featuring is not self-serve
    };

    const result = await createProject(projectData);
    if (!result) throw new Error('Could not save the project');
  };

  return (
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
        colorScheme="brand"
        redirectPath="/projects"
      />
  );
};

export default PostProjectPage;
