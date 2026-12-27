import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createBounty, updateBounty, deleteBounty, Bounty } from '../supabase/content';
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
import { useWallet } from '../contexts/WalletContext';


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
    label: 'Contact email (optional)',
    type: 'email',
    placeholder: 'you@company.com',
    required: false,
    helperText: 'People apply on Gigsy. Add an email only if you want to be contacted directly.',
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
    label: 'Outside application form (optional)',
    type: 'url',
    placeholder: 'https://',
    helperText: 'People apply on Gigsy. Only add this if you also take applications elsewhere.',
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
  }
];

const PostBountyPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { walletAddress, getLucid } = useWallet();

  // ContentPostForm shows the success/error toast and redirects; errors must propagate.
  const handleSubmit = async (formData: any): Promise<void> => {
    if (!currentUser) throw new Error('Not authenticated');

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
      contact_email: formData.contact_email || null,
      website: formData.website || undefined,
      featured: false, // featuring is not self-serve
    };

    const amount = bountyData.payment_amount;
    if (!amount || amount <= 0) {
      const result = await createBounty(bountyData);
      if (!result) throw new Error('Could not save the bounty');
      return;
    }

    // ADA reward: save a draft, lock the funds in escrow, then publish.
    // If locking fails the draft is removed, so funds and posts never diverge.
    if (!walletAddress) {
      throw new Error(`Connect your Cardano wallet to lock ${amount} ADA in escrow`);
    }
    const draft = await createBounty({ ...bountyData, status: 'draft' });
    if (!draft) throw new Error('Could not save the bounty');

    let lock;
    try {
      const { lockBountyFunds, bountyDeadlineMs } = await import('../utils/escrow');
      lock = await lockBountyFunds(await getLucid(), walletAddress, amount, bountyDeadlineMs(bountyData.deadline));
    } catch (error) {
      await deleteBounty(draft.id);
      throw error;
    }

    const published = await updateBounty(draft.id, {
      status: 'open',
      payment: `${amount} ADA (escrow)`,
      is_contract_backed: true,
      contract_tx_hash: lock.txHash,
      contract_address: lock.contractAddress,
      contract_amount: lock.amount,
    });
    if (!published) {
      throw new Error(`Funds are locked (tx ${lock.txHash}) but the bounty could not be published. Open your profile to retry or refund after the deadline.`);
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
      colorScheme="brand"
      redirectPath="/bounties"
    />
  );
};

export default PostBountyPage;
