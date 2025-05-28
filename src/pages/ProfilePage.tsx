import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  Stack,
  Button,
  Avatar,
  Flex,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  FormControl,
  FormLabel,
  Input,
  HStack,
  Divider,
  useToast,
  VStack,
  Card,
  CardBody,
  CardHeader,
  CardFooter,
  Badge,
  IconButton,
  Tooltip,
  useColorModeValue,
  Textarea,
  InputGroup,
  InputRightElement,
  Image,
  SimpleGrid,
  Spacer,
  Spinner,
  Link,
  Icon,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatGroup,
  useBreakpointValue,
  Center,
  Skeleton,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Wrap,
  WrapItem,
} from '@chakra-ui/react';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import WalletConnect from '../components/WalletConnect';
import { Navigate, Link as RouterLink } from 'react-router-dom';
import { 
  FiEdit2, 
  FiCamera, 
  FiX, 
  FiCheck, 
  FiPlus, 
  FiUser, 
  FiImage, 
  FiInfo,
  FiCalendar,
  FiDollarSign,
  FiClock,
  FiExternalLink,
  FiMapPin,
  FiBriefcase,
  FiAward,
  FiLayers,
  FiRefreshCw,
  FiGift,
  FiHeart,
  FiCreditCard,
  FiStar,
  FiSettings,
  FiTrendingUp,
  FiActivity,
  FiGrid,
  FiList,
  FiFileText,
} from 'react-icons/fi';
import { uploadProfileImage, uploadBannerImage, dataURLtoFile } from '../supabase/storage';
import { testStorageBuckets, getStorageFixInstructions } from '../supabase/testStorage';
import ProfileSkeleton from '../components/ProfileSkeleton';
import { getProfileFromCache } from '../supabase/profiles';
import { getUserContent, Bounty, Project, Grant, Hackathon, getProjects, updateBounty } from '../supabase/content';
import SimpleTransaction from '../components/wallet/SimpleTransaction';
import ContractBadge from '../components/ContractBadge';
import { cancelBountyContract } from '../utils/bountyContract';
import CVSection from '../components/CVSection';

// iOS-style stat component
interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
  bgGradient?: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, color, bgGradient }) => (
  <Box
    bg="white"
    borderRadius="2xl"
    p={4}
    boxShadow="0 1px 3px rgba(0,0,0,0.1)"
    border="1px solid"
    borderColor="gray.100"
    transition="all 0.2s"
    _hover={{
      transform: "translateY(-2px)",
      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    }}
  >
    <VStack spacing={2}>
      <Box
        p={3}
        borderRadius="xl"
        bg={bgGradient || "gray.50"}
      >
        <Icon as={icon} boxSize={5} color={color} />
      </Box>
      <Text fontSize="2xl" fontWeight="bold" color="gray.900">
        {value}
      </Text>
      <Text fontSize="sm" color="gray.600" fontWeight="medium">
        {label}
      </Text>
    </VStack>
  </Box>
);

// iOS-style content card
interface ContentCardProps {
  id: string;
  contentType: 'bounty' | 'project' | 'grant' | 'hackathon';
  title: string;
  description: string;
  status?: string;
  amount?: string;
  date?: string;
  location?: string;
  isContractBacked?: boolean;
  onAction?: () => void;
  actionLabel?: string;
  actionColor?: string;
}

const ContentCard: React.FC<ContentCardProps> = ({
  id,
  contentType,
  title,
  description,
  status,
  amount,
  date,
  location,
  isContractBacked,
  onAction,
  actionLabel,
  actionColor = "blue"
}) => {
  const getDetailPath = () => {
    switch (contentType) {
      case 'bounty':
        return `/bounties/${id}`;
      case 'project':
        return `/projects/${id}`;
      case 'grant':
        return `/grants/${id}`;
      case 'hackathon':
        return `/hackathons/${id}`;
      default:
        return '#';
    }
  };

  return (
    <Box
      bg="white"
      borderRadius="2xl"
      p={5}
      boxShadow="0 1px 3px rgba(0,0,0,0.1)"
      border="1px solid"
      borderColor="gray.100"
      transition="all 0.2s"
      cursor="pointer"
      _hover={{
        transform: "translateY(-2px)",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        borderColor: "blue.200",
      }}
      as={RouterLink}
      to={getDetailPath()}
      textDecoration="none"
      _focus={{ boxShadow: "0 0 0 3px rgba(66, 153, 225, 0.6)" }}
    >
      <VStack align="stretch" spacing={3}>
        <HStack justify="space-between" align="start">
          <VStack align="start" spacing={1} flex={1}>
            <HStack>
              <Text fontSize="lg" fontWeight="bold" color="gray.900" noOfLines={1}>
                {title}
              </Text>
              {isContractBacked && <ContractBadge />}
            </HStack>
            <Text fontSize="sm" color="gray.600" noOfLines={2}>
              {description}
            </Text>
          </VStack>
          {status && (
            <Badge
              colorScheme={status === 'Active' ? 'green' : status === 'Completed' ? 'blue' : 'gray'}
              borderRadius="full"
              px={3}
              py={1}
              fontSize="xs"
              fontWeight="medium"
            >
              {status}
            </Badge>
          )}
        </HStack>
        
        {(amount || date || location) && (
          <HStack spacing={4} fontSize="sm" color="gray.500">
            {amount && (
              <HStack>
                <Icon as={FiDollarSign} />
                <Text>{amount}</Text>
              </HStack>
            )}
            {date && (
              <HStack>
                <Icon as={FiCalendar} />
                <Text>{date}</Text>
              </HStack>
            )}
            {location && (
              <HStack>
                <Icon as={FiMapPin} />
                <Text>{location}</Text>
              </HStack>
            )}
          </HStack>
        )}
        
        {onAction && actionLabel && (
          <Button
            size="sm"
            colorScheme={actionColor}
            variant="outline"
            borderRadius="xl"
            onClick={onAction}
            _hover={{
              bg: `${actionColor}.50`,
            }}
          >
            {actionLabel}
          </Button>
        )}
      </VStack>
    </Box>
);
};

const ProfilePage: React.FC = () => {
  const { 
    currentUser, 
    userProfile, 
    updateUserProfile, 
    refreshProfile, 
    profileLoading,
    loading: authLoading
  } = useAuth();
  const { wallet, walletAddress, lucid } = useWallet();
  const toast = useToast();
  
  // State management
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [bannerImage, setBannerImage] = useState<string | null>(null);
  const [tempProfilePicture, setTempProfilePicture] = useState<string | null>(null);
  const [tempBannerImage, setTempBannerImage] = useState<string | null>(null);
  
  // Content state
  const [userContent, setUserContent] = useState<{
    bounties: Bounty[];
    projects: Project[];
    grants: Grant[];
    hackathons: Hackathon[];
  } | null>(null);
  const [contentLoading, setContentLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Bounty cancellation state
  const [cancellingBounty, setCancellingBounty] = useState<string | null>(null);
  const [bountyToCancel, setBountyToCancel] = useState<Bounty | null>(null);
  const { isOpen: isCancelDialogOpen, onOpen: onCancelDialogOpen, onClose: onCancelDialogClose } = useDisclosure();
  const { isOpen: isEditModalOpen, onOpen: onEditModalOpen, onClose: onEditModalClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  
  const profilePicInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [formInitialized, setFormInitialized] = useState(false);
  const shownLoadingRef = useRef(false);
  const hasCachedProfile = useRef(currentUser ? !!getProfileFromCache(currentUser.id) : false);

  // Load profile data into form state when userProfile is available and not loading
  useEffect(() => {
    console.log('ProfilePage: userProfile effect. profileLoading:', profileLoading, 'userProfile:', userProfile);
    if (!profileLoading && userProfile) {
      console.log("ProfilePage: Loading profile data into form fields from userProfile.");
      console.log("ProfilePage: Bio from userProfile context:", userProfile.bio);
      setDisplayName(userProfile.username || '');
      setBio(userProfile.bio || '');
      setSkills(userProfile.skills || []);
      setProfilePicture(userProfile.avatar_url || null);
      setBannerImage(userProfile.banner_url || null);
      
      // Initialize temp states for editing only if not already in edit mode or if form hasn't been initialized
      if (!isEditing || !formInitialized) {
        setTempProfilePicture(userProfile.avatar_url || null);
        setTempBannerImage(userProfile.banner_url || null);
      }
      setFormInitialized(true);
    } else if (!profileLoading && !userProfile && currentUser) {
      // Case: User exists, loading is done, but no profile (e.g. new user, fetch failed)
      console.log("ProfilePage: No profile data found after loading, but user exists. Form will be empty or use defaults.");
      setFormInitialized(true); // Consider form initialized to prevent re-triggering unless isEditing changes
    }
  }, [userProfile, profileLoading, currentUser, isEditing, formInitialized]);

  // Load user content when profile is loaded
  useEffect(() => {
    const fetchUserContent = async () => {
      if (currentUser && !profileLoading && userProfile) {
        setContentLoading(true);
        try {
          const content = await getUserContent(currentUser.id);
          setUserContent(content);
        } catch (error) {
          console.error('Error fetching user content:', error);
          toast({
            title: 'Error loading content',
            description: 'We could not load your created content. Please try again later.',
            status: 'error',
            duration: 5000,
            isClosable: true,
          });
        } finally {
          setContentLoading(false);
        }
      }
    };

    fetchUserContent();
  }, [currentUser, profileLoading, userProfile, toast]);

  // Debug edit mode
  useEffect(() => {
    console.log("ProfilePage: Edit mode changed:", isEditing);
    // When exiting edit mode, reset temp images to actual persisted images
    if (!isEditing && userProfile) {
      setTempProfilePicture(userProfile.avatar_url || null);
      setTempBannerImage(userProfile.banner_url || null);
    }
  }, [isEditing, userProfile]);

  // Redirect if not logged in (and auth loading is complete)
  if ((authLoading || profileLoading) && !formInitialized) {
    // Once we've shown a loading state, we keep showing it until we're fully loaded
    // This prevents flickering loading states
    if (!shownLoadingRef.current) {
      shownLoadingRef.current = true;
      return <ProfileSkeleton 
        message={authLoading ? "Authenticating your session..." : "Building your personalized Gigsy profile..."} 
        isCached={hasCachedProfile.current}
      />;
    } else {
      return <ProfileSkeleton 
        message="Finalizing your profile..." 
        isCached={hasCachedProfile.current}
      />;
    }
  }
  
  // Reset the loading ref when we're done loading
  if (!authLoading && !profileLoading && shownLoadingRef.current) {
    // We use setTimeout to avoid immediately changing state during render
    setTimeout(() => {
      shownLoadingRef.current = false;
    }, 0);
  }

  if (!currentUser) {
    return <Navigate to="/auth/login" />;
  }

  // Ensure form fields can be edited
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, setter: React.Dispatch<React.SetStateAction<string>>) => {
    console.log("Input changing:", e.target.value);
    setter(e.target.value);
  };

  const handleUpdateProfile = async () => {
    if (!currentUser) return;

    try {
      let avatarUrl = profilePicture;
      let bannerUrl = bannerImage;

      // Upload new profile picture if changed
      if (tempProfilePicture && tempProfilePicture !== profilePicture) {
        if (tempProfilePicture.startsWith('data:')) {
          const file = await dataURLtoFile(tempProfilePicture, 'profile-picture.jpg');
          avatarUrl = await uploadProfileImage(currentUser.id, file);
        } else {
          avatarUrl = tempProfilePicture;
        }
      }

      // Upload new banner if changed
      if (tempBannerImage && tempBannerImage !== bannerImage) {
        if (tempBannerImage.startsWith('data:')) {
          const file = await dataURLtoFile(tempBannerImage, 'banner-image.jpg');
          bannerUrl = await uploadBannerImage(currentUser.id, file);
        } else {
          bannerUrl = tempBannerImage;
        }
      }

      const updatedProfile = {
        username: displayName,
        bio: bio,
        skills: skills,
        avatar_url: avatarUrl || undefined,
        banner_url: bannerUrl || undefined,
      };

      await updateUserProfile(updatedProfile);
      
      setProfilePicture(avatarUrl);
      setBannerImage(bannerUrl);
    setIsEditing(false);
      onEditModalClose();
      
      toast({
        title: 'Profile updated successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error updating profile',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
    
    let hasUploadErrors = false;
    
    try {
      console.log("Starting profile update...");
      console.log("Current form values:", {
        displayName,
        bio,
        skills,
        profilePicture,
        bannerImage,
        tempProfilePicture,
        tempBannerImage
      });
      
      // Handle profile picture upload if changed (file input)
      let avatarUrl = profilePicture;
      if (tempProfilePicture && tempProfilePicture !== profilePicture && tempProfilePicture.startsWith('data:')) {
        try {
          // Convert data URL to a File object
          const file = await dataURLtoFile(tempProfilePicture, `profile_${currentUser.id}`);
          
          // Upload to Supabase Storage
          const photoURL = await uploadProfileImage(currentUser.id, file);
          
          if (photoURL) {
            avatarUrl = photoURL;
            setProfilePicture(photoURL);
            console.log("Profile picture uploaded successfully:", photoURL);
          } else {
            console.error("Failed to upload profile picture, URL was null");
            hasUploadErrors = true;
            toast({
              title: 'Profile Picture Upload Failed',
              description: 'There was an issue uploading your profile picture, but your profile will still be updated.',
              status: 'warning',
              duration: 3000,
              isClosable: true,
              position: 'top-right',
            });
          }
        } catch (uploadError) {
          console.error("Error uploading profile picture:", uploadError);
          hasUploadErrors = true;
          toast({
            title: 'Profile Picture Upload Failed',
            description: 'There was an error uploading your profile picture, but your profile will still be updated.',
            status: 'warning',
            duration: 3000,
            isClosable: true,
            position: 'top-right',
          });
        }
      } else if (tempProfilePicture !== profilePicture) {
        // If it's a URL and not a data URL, just update the profile
        avatarUrl = tempProfilePicture;
        setProfilePicture(tempProfilePicture);
      }
      
      // Handle banner image upload if changed
      let bannerUrl = bannerImage;
      if (tempBannerImage && tempBannerImage !== bannerImage && tempBannerImage.startsWith('data:')) {
        try {
          const file = await dataURLtoFile(tempBannerImage, `banner_${currentUser.id}`);
          
          const bannerURL = await uploadBannerImage(currentUser.id, file);
          
          if (bannerURL) {
            bannerUrl = bannerURL;
            setBannerImage(bannerURL);
            console.log("Banner image uploaded successfully:", bannerURL);
          } else {
            console.error("Failed to upload banner image, URL was null");
            hasUploadErrors = true;
            toast({
              title: 'Banner Image Upload Failed',
              description: 'There was an issue uploading your banner image, but your profile will still be updated.',
              status: 'warning',
              duration: 3000,
              isClosable: true,
              position: 'top-right',
            });
          }
        } catch (uploadError) {
          console.error("Error uploading banner image:", uploadError);
          hasUploadErrors = true;
          toast({
            title: 'Banner Image Upload Failed',
            description: 'There was an error uploading your banner image, but your profile will still be updated.',
            status: 'warning',
            duration: 3000,
            isClosable: true,
            position: 'top-right',
          });
        }
      } else if (tempBannerImage !== bannerImage) {
        bannerUrl = tempBannerImage;
        setBannerImage(tempBannerImage);
      }
      
      const bioValue = bio || ""; // Explicitly create a variable for the bio value
      console.log("Bio value before creating updateData:", bioValue);
      console.log("Type of bio value:", typeof bioValue);
      
      const updateData = {
        username: displayName,
        avatar_url: avatarUrl || undefined,
        bio: bioValue, // Use the explicit bio value
        skills: skills || [],
        banner_url: bannerUrl || undefined
      };
      
      console.log("Sending profile update with data:", JSON.stringify(updateData, null, 2));
      console.log("Bio value in updateData:", updateData.bio);
      
      // Send the update to Supabase in the background
      updateUserProfile(updateData).then(({ error }) => {
        if (error) {
          console.error("Error updating profile:", error);
          toast({
            title: 'Error updating profile',
            description: error instanceof Error ? error.message : 'An unexpected error occurred',
            status: 'error',
            duration: 3000,
            isClosable: true,
            position: 'top-right',
          });
          return;
        }
        
        // Only show success notification if there were no errors or warnings
        if (hasUploadErrors) {
          toast({
            title: 'Profile Updated with Warnings',
            description: 'Your profile info was updated but there were issues with image uploads.',
            status: 'warning',
            duration: 3000,
            isClosable: true,
            position: 'top-right',
          });
        }
        
        // Refresh in background
        refreshProfile().catch(e => {
          console.log("Background profile refresh error (this is expected and handled):", e);
        });
      });
      
    } catch (error) {
      console.error('Error preparing profile update:', error);
      toast({
        title: 'Error updating profile',
        description: 'There was a problem preparing your profile update',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    }
  };

  const handleCancelEdit = () => {
    // Reset form fields to match userProfile if available, otherwise to initial empty/temp states
    if (userProfile) {
        setDisplayName(userProfile.username || '');
        setBio(userProfile.bio || '');
        setSkills(userProfile.skills || []);
        setTempProfilePicture(userProfile.avatar_url || null);
        setTempBannerImage(userProfile.banner_url || null);
    } else {
        // Reset to empty or defaults if no profile was ever loaded
        setDisplayName('');
        setBio('');
        setSkills([]);
        setTempProfilePicture(null);
        setTempBannerImage(null);
    }
    setIsEditing(false);
  };

  const handleAddSkill = () => {
    if (newSkill && !skills.includes(newSkill)) {
      setSkills([...skills, newSkill]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const handleProfilePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a local URL
      const reader = new FileReader();
      reader.onload = () => {
        setTempProfilePicture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a local URL
      const reader = new FileReader();
      reader.onload = () => {
        setTempBannerImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Get banner background style
  const getBannerBackground = () => {
    const imageUrl = isEditing ? tempBannerImage : bannerImage;
    return imageUrl ? { backgroundImage: `url(${imageUrl})` } : {};
  };

  // Hidden file inputs
  const profilePicturePicker = (
    <Input
      type="file"
      accept="image/*"
      ref={profilePicInputRef}
      onChange={handleProfilePictureUpload}
      display="none"
    />
  );

  const bannerPicker = (
    <Input
      type="file"
      accept="image/*"
      ref={bannerInputRef}
      onChange={handleBannerUpload}
      display="none"
    />
  );

  // Test storage buckets
  const handleTestStorage = async () => {
    console.log("Testing storage buckets...");
    const results = await testStorageBuckets();
    
    if (results.success) {
      toast({
        title: 'Storage Test Successful',
        description: 'Storage buckets are configured correctly and working',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    } else {
      const instructions = getStorageFixInstructions(results);
      
      toast({
        title: 'Storage Configuration Issue',
        description: 'There are problems with your Supabase storage configuration. See console for details.',
        status: 'error',
        duration: 10000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Create a modal with instructions
      alert(`
Storage Bucket Configuration Instructions:

${instructions}

This usually means you need to:
1. Go to your Supabase dashboard
2. Navigate to "Storage" section
3. Create buckets named "profile-images" and "banner-images"
4. Set appropriate Row Level Security (RLS) policies
5. Make sure the buckets are set to "Public" access

See the browser console for more detailed diagnostics.
      `);
    }
  };

  // Helper function to get date display format 
  const formatDate = (dateString: string | undefined): string => {
    if (!dateString) return 'No date';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch (e) {
      return dateString;
    }
  };

  // Helper function to render a badge color based on status
  const getStatusColor = (status: string | undefined): string => {
    if (!status) return 'gray';
    
    switch (status.toLowerCase()) {
      case 'open':
        return 'green';
      case 'closed':
        return 'red';
      case 'draft':
        return 'yellow';
      case 'active':
        return 'blue';
      case 'inactive':
        return 'gray';
      case 'upcoming':
        return 'purple';
      case 'past':
        return 'gray';
      default:
        return 'gray';
    }
  };

  // Handle bounty cancellation
  const handleCancelBounty = async (bounty: Bounty) => {
    if (!lucid || !walletAddress) {
      toast({
        title: 'Wallet Not Connected',
        description: 'Please connect your wallet to cancel the bounty',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    if (!bounty.is_contract_backed || !bounty.contract_tx_hash || !bounty.contract_address) {
      toast({
        title: 'Not Contract-Backed',
        description: 'This bounty is not backed by a smart contract',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    try {
      setCancellingBounty(bounty.id);
      
      // Cancel the bounty contract and get ADA back
      const cancelTxHash = await cancelBountyContract(
        lucid,
        walletAddress,
        bounty.contract_tx_hash!,
        bounty.contract_address!
      );
      
      // Update bounty status in database
      await updateBounty(bounty.id, { 
        status: 'closed',
        contract_tx_hash: undefined,
        contract_amount: undefined,
        contract_address: undefined,
        is_contract_backed: false
      });
      
      toast({
        title: 'Bounty Cancelled Successfully',
        description: `${bounty.contract_amount} ADA returned to your wallet. TX: ${cancelTxHash}`,
        status: 'success',
        duration: 8000,
        isClosable: true,
      });
      
      // Refresh user content to show updated status
      if (currentUser) {
        const updatedContent = await getUserContent(currentUser.id);
        setUserContent(updatedContent);
      }
      
    } catch (error) {
      console.error('Error cancelling bounty:', error);
      toast({
        title: 'Error Cancelling Bounty',
        description: error instanceof Error ? error.message : 'Failed to cancel bounty',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setCancellingBounty(null);
    }
  };

  // Content card components
  const BountyCard = ({ bounty }: { bounty: Bounty }) => (
    <Card mb={4} bg="white" boxShadow="sm" borderRadius="md" overflow="hidden">
      <CardBody p={4}>
        <Flex direction={{ base: 'column', md: 'row' }} justifyContent="space-between">
          <Box flex="1">
            <Flex mb={2} align="center" justify="space-between">
              <HStack>
                <Badge colorScheme={getStatusColor(bounty.status)} fontSize="xs">
                  {bounty.status}
                </Badge>
                {bounty.is_contract_backed && (
                  <ContractBadge 
                    isContractBacked={true}
                    amount={bounty.contract_amount ? `${bounty.contract_amount} ADA` : undefined}
                  />
                )}
                <Text fontSize="sm" color="gray.600">
                  Created {formatDate(bounty.created_at)}
                </Text>
              </HStack>
              <HStack spacing={1}>
                <Link
                  as={RouterLink}
                  to={`/bounties/${bounty.id}`}
                  color="black"
                  _hover={{ textDecoration: 'none', color: 'gray.600' }}
                >
                  <Icon as={FiExternalLink} fontSize="sm" />
                </Link>
              </HStack>
            </Flex>

            <Heading as="h3" size="md" mb={2} noOfLines={2}>
              <Link
                as={RouterLink}
                to={`/bounties/${bounty.id}`}
                color="black"
                _hover={{ color: 'gray.700', textDecoration: 'none' }}
              >
                {bounty.title}
              </Link>
            </Heading>

            <Text fontSize="sm" color="black" noOfLines={2} mb={3}>
              {bounty.description}
            </Text>

            <HStack spacing={4} mt={4} justify="space-between">
              <HStack spacing={4}>
              {bounty.payment && (
                <Flex align="center">
                  <Icon as={FiDollarSign} mr={1} color="black" />
                  <Text fontSize="sm" color="black">{bounty.payment}</Text>
                </Flex>
              )}
              {bounty.deadline && (
                <Flex align="center">
                  <Icon as={FiClock} mr={1} color="black" />
                  <Text fontSize="sm" color="black">{formatDate(bounty.deadline)}</Text>
                </Flex>
              )}
              {bounty.location && (
                <Flex align="center">
                  <Icon as={FiMapPin} mr={1} color="black" />
                  <Text fontSize="sm" color="black">{bounty.location}</Text>
                </Flex>
                )}
              </HStack>
              
              {/* Cancel button for contract-backed bounties */}
              {bounty.is_contract_backed && bounty.status === 'open' && (
                <Button
                  size="sm"
                  colorScheme="red"
                  variant="outline"
                  leftIcon={<Icon as={FiX} />}
                  onClick={() => {
                    setBountyToCancel(bounty);
                    onCancelDialogOpen();
                  }}
                  isLoading={cancellingBounty === bounty.id}
                  loadingText="Cancelling..."
                  _hover={{
                    bg: 'red.50',
                    borderColor: 'red.300'
                  }}
                >
                  Cancel & Get ADA Back
                </Button>
              )}
            </HStack>
          </Box>
        </Flex>
      </CardBody>
    </Card>
  );

  const ProjectCard = ({ project }: { project: Project }) => (
    <Card mb={4} bg="white" boxShadow="sm" borderRadius="md" overflow="hidden">
      <CardBody p={4}>
        <Flex direction={{ base: 'column', md: 'row' }} justifyContent="space-between">
          <Box flex="1">
            <Flex mb={2} align="center" justify="space-between">
              <HStack>
                <Badge colorScheme={getStatusColor(project.status)} fontSize="xs">
                  {project.status}
                </Badge>
                <Text fontSize="sm" color="gray.600">
                  Created {formatDate(project.created_at)}
                </Text>
              </HStack>
            </Flex>

            <Heading as="h3" size="md" mb={2} noOfLines={2} color="black">
              {project.title}
            </Heading>

            <Text fontSize="sm" color="black" noOfLines={2} mb={3}>
              {project.description}
            </Text>

            <HStack spacing={4} mt={4}>
              {project.payment && (
                <Flex align="center">
                  <Icon as={FiDollarSign} mr={1} color="black" />
                  <Text fontSize="sm" color="black">{project.payment}</Text>
                </Flex>
              )}
              {project.location && (
                <Flex align="center">
                  <Icon as={FiMapPin} mr={1} color="black" />
                  <Text fontSize="sm" color="black">{project.location}</Text>
                </Flex>
              )}
            </HStack>
          </Box>
        </Flex>
      </CardBody>
    </Card>
  );

  const GrantCard = ({ grant }: { grant: Grant }) => (
    <Card mb={4} bg="white" boxShadow="sm" borderRadius="md" overflow="hidden">
      <CardBody p={4}>
        <Flex direction={{ base: 'column', md: 'row' }} justifyContent="space-between">
          <Box flex="1">
            <Flex mb={2} align="center" justify="space-between">
              <HStack>
                <Badge colorScheme={getStatusColor(grant.status)} fontSize="xs">
                  {grant.status}
                </Badge>
                <Text fontSize="sm" color="gray.600">
                  Created {formatDate(grant.created_at)}
                </Text>
              </HStack>
            </Flex>

            <Heading as="h3" size="md" mb={2} noOfLines={2} color="black">
              {grant.title}
            </Heading>

            <Text fontSize="sm" color="black" noOfLines={2} mb={3}>
              {grant.description}
            </Text>

            <HStack spacing={4} mt={4}>
              <Flex align="center">
                <Icon as={FiDollarSign} mr={1} color="black" />
                <Text fontSize="sm" color="black">{grant.funding_amount}</Text>
              </Flex>
              {grant.deadline && (
                <Flex align="center">
                  <Icon as={FiClock} mr={1} color="black" />
                  <Text fontSize="sm" color="black">{formatDate(grant.deadline)}</Text>
                </Flex>
              )}
            </HStack>
          </Box>
        </Flex>
      </CardBody>
    </Card>
  );

  const HackathonCard = ({ hackathon }: { hackathon: Hackathon }) => (
    <Card mb={4} bg="white" boxShadow="sm" borderRadius="md" overflow="hidden">
      <CardBody p={4}>
        <Flex direction={{ base: 'column', md: 'row' }} justifyContent="space-between">
          <Box flex="1">
            <Flex mb={2} align="center" justify="space-between">
              <HStack>
                <Avatar 
                  size="sm" 
                  name={hackathon.organizer} 
                  src={hackathon.profiles?.avatar_url || hackathon.logo} 
                  mr={2}
                />
                <Badge colorScheme={getStatusColor(hackathon.status)} fontSize="xs">
                  {hackathon.status}
                </Badge>
                <Text fontSize="sm" color="gray.600">
                  Created {formatDate(hackathon.created_at)}
                </Text>
              </HStack>
            </Flex>

            <Heading as="h3" size="md" mb={2} noOfLines={2} color="black">
              {hackathon.title}
            </Heading>

            <Text fontSize="sm" color="black" noOfLines={2} mb={3}>
              {hackathon.description}
            </Text>

            <HStack spacing={4} mt={4}>
              <Flex align="center">
                <Icon as={FiCalendar} mr={1} color="black" />
                <Text fontSize="sm" color="black">{formatDate(hackathon.start_date)} - {formatDate(hackathon.end_date)}</Text>
              </Flex>
              <Flex align="center">
                <Icon as={FiMapPin} mr={1} color="black" />
                <Text fontSize="sm" color="black">{hackathon.location}</Text>
              </Flex>
            </HStack>
          </Box>
        </Flex>
      </CardBody>
    </Card>
  );

  return (
    <Box bg="gray.50" minH="100vh">
      <Container maxW="container.xl" py={6}>
        {/* iOS-style Profile Header */}
        <VStack spacing={6} align="stretch">
          {/* Hero Section with Banner */}
              <Box 
                position="relative" 
            h="300px"
            borderRadius="3xl"
                overflow="hidden"
            bg="white"
            boxShadow="0 4px 20px rgba(0,0,0,0.1)"
                {...getBannerBackground()}
              >
            {/* Gradient Overlay */}
                <Box
                  position="absolute"
                  inset="0"
              bgGradient="linear(to-b, transparent 0%, blackAlpha.600 100%)"
            />
            
            {/* Profile Content */}
                <Box 
                      position="absolute"
              bottom="0"
              left="0"
              right="0"
              p={8}
              color="white"
                    >
              <HStack spacing={6} align="end">
                    <Avatar 
                      size="2xl" 
                      name={displayName || "User"} 
                      src={profilePicture || undefined}
                      border="4px solid white"
                  boxShadow="0 8px 32px rgba(0,0,0,0.3)"
                    />
                    
                <VStack align="start" spacing={2} flex={1}>
                  <Heading size="xl" fontWeight="bold" textShadow="0 2px 4px rgba(0,0,0,0.5)">
                        {displayName || "User"}
                      </Heading>
                  <Text fontSize="lg" opacity={0.9} textShadow="0 1px 2px rgba(0,0,0,0.5)">
                    {currentUser.email}
                  </Text>
                  {bio && (
                    <Text fontSize="md" opacity={0.8} noOfLines={2} textShadow="0 1px 2px rgba(0,0,0,0.5)">
                      {bio}
                    </Text>
                  )}
                    </VStack>
                    
                    <Button 
                      leftIcon={<FiEdit2 />}
                  onClick={onEditModalOpen}
                  size="lg"
                  bg="whiteAlpha.200"
                  color="white"
                  backdropFilter="blur(10px)"
                  border="1px solid"
                  borderColor="whiteAlpha.300"
                      _hover={{ 
                    bg: "whiteAlpha.300",
                    transform: "translateY(-2px)",
                  }}
                  borderRadius="xl"
                    >
                      Edit Profile
                    </Button>
              </HStack>
                        </Box>
          </Box>
                    
          {/* Skills Section */}
                    {skills.length > 0 && (
            <Box
              bg="white"
              borderRadius="2xl"
              p={6}
              boxShadow="0 1px 3px rgba(0,0,0,0.1)"
              border="1px solid"
              borderColor="gray.100"
            >
              <Heading size="md" mb={4} color="gray.900">
                Skills & Expertise
              </Heading>
              <Wrap spacing={3}>
                          {skills.map((skill, index) => (
                  <WrapItem key={index}>
                            <Badge 
                      px={4}
                      py={2}
                              borderRadius="full"
                      bg="blue.50"
                      color="blue.700"
                      fontWeight="medium"
                      fontSize="sm"
                      border="1px solid"
                      borderColor="blue.200"
                            >
                              {skill}
                            </Badge>
                  </WrapItem>
                          ))}
              </Wrap>
                      </Box>
                    )}
                    
          {/* Stats Grid */}
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
            <StatCard
                    icon={FiBriefcase} 
                    label="Bounties" 
                    value={userContent?.bounties.length || 0}
              color="blue.600"
              bgGradient="linear(135deg, blue.50, blue.100)"
                  />
            <StatCard
                    icon={FiLayers} 
                    label="Projects" 
                    value={userContent?.projects.length || 0}
              color="green.600"
              bgGradient="linear(135deg, green.50, green.100)"
                  />
            <StatCard
                    icon={FiGift} 
                    label="Grants" 
                    value={userContent?.grants.length || 0}
              color="purple.600"
              bgGradient="linear(135deg, purple.50, purple.100)"
                  />
            <StatCard
                    icon={FiCalendar} 
                    label="Hackathons" 
                    value={userContent?.hackathons.length || 0}
              color="orange.600"
              bgGradient="linear(135deg, orange.50, orange.100)"
                  />
                </SimpleGrid>

          {/* Content Tabs */}
          <Box
                bg="white" 
            borderRadius="2xl"
                overflow="hidden" 
            boxShadow="0 1px 3px rgba(0,0,0,0.1)"
            border="1px solid"
            borderColor="gray.100"
              >
            <Tabs variant="unstyled" isLazy>
              <TabList bg="gray.50" p={2}>
                <HStack spacing={2} w="full">
                  <Tab
                    borderRadius="xl"
                    fontWeight="medium"
                    _selected={{
                      bg: "white",
                      color: "blue.600",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    }}
                    _hover={{ bg: "white" }}
                    transition="all 0.2s"
                  >
                      <Icon as={FiCreditCard} mr={2} />
                      Wallet
                    </Tab>
                  <Tab
                    borderRadius="xl"
                    fontWeight="medium"
                    _selected={{
                      bg: "white",
                      color: "blue.600",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    }}
                    _hover={{ bg: "white" }}
                    transition="all 0.2s"
                  >
                    <Icon as={FiFileText} mr={2} />
                    CV / Resume
                  </Tab>
                  <Tab
                    borderRadius="xl"
                    fontWeight="medium"
                    _selected={{
                      bg: "white",
                      color: "blue.600",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    }}
                    _hover={{ bg: "white" }}
                    transition="all 0.2s"
                  >
                    <Icon as={FiBriefcase} mr={2} />
                      Bounties
                      {userContent && userContent.bounties.length > 0 && (
                      <Badge ml={2} bg="blue.500" color="white" borderRadius="full" fontSize="xs">
                          {userContent.bounties.length}
                        </Badge>
                      )}
                    </Tab>
                  <Tab
                    borderRadius="xl"
                    fontWeight="medium"
                    _selected={{
                      bg: "white",
                      color: "blue.600",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    }}
                    _hover={{ bg: "white" }}
                    transition="all 0.2s"
                  >
                    <Icon as={FiLayers} mr={2} />
                      Projects
                      {userContent && userContent.projects.length > 0 && (
                      <Badge ml={2} bg="green.500" color="white" borderRadius="full" fontSize="xs">
                          {userContent.projects.length}
                        </Badge>
                      )}
                    </Tab>
                  <Tab
                    borderRadius="xl"
                    fontWeight="medium"
                    _selected={{
                      bg: "white",
                      color: "blue.600",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    }}
                    _hover={{ bg: "white" }}
                    transition="all 0.2s"
                  >
                    <Icon as={FiGift} mr={2} />
                      Grants
                      {userContent && userContent.grants.length > 0 && (
                      <Badge ml={2} bg="purple.500" color="white" borderRadius="full" fontSize="xs">
                          {userContent.grants.length}
                        </Badge>
                      )}
                    </Tab>
                  <Tab
                    borderRadius="xl"
                    fontWeight="medium"
                    _selected={{
                      bg: "white",
                      color: "blue.600",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    }}
                    _hover={{ bg: "white" }}
                    transition="all 0.2s"
                  >
                    <Icon as={FiCalendar} mr={2} />
                      Hackathons
                      {userContent && userContent.hackathons.length > 0 && (
                      <Badge ml={2} bg="orange.500" color="white" borderRadius="full" fontSize="xs">
                          {userContent.hackathons.length}
                        </Badge>
                      )}
                    </Tab>
                </HStack>
                  </TabList>
                  
                  <TabPanels p={6}>
                    {/* Wallet Tab */}
                    <TabPanel px={0}>
                      {wallet ? (
                        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
                          {/* Wallet Info - Left Side */}
                          <Box>
                            <WalletConnect showBalance={true} />
                          </Box>
                          
                          {/* Send Feature - Right Side */}
                          <Box>
                            <SimpleTransaction />
                          </Box>
                        </SimpleGrid>
                      ) : (
                        <Box
                          bg="white"
                          borderRadius="xl"
                          border="1px solid"
                          borderColor="gray.200"
                          overflow="hidden"
                        >
                          <Box p={6}>
                            <VStack spacing={4}>
                              <HStack spacing={3}>
                                <Box
                                  p={2}
                                  bg="gray.100"
                                  borderRadius="lg"
                                >
                                  <Icon as={FiCreditCard} boxSize={5} color="black" />
                                </Box>
                                <VStack align="start" spacing={0}>
                                  <Heading size="md" color="black" fontWeight="600">
                                    Connect Cardano Wallet
                                  </Heading>
                                  <Text fontSize="sm" color="gray.600">
                                    Access premium features and verify your identity
                                  </Text>
                                </VStack>
                              </HStack>
                              
                              <WalletConnect buttonText="Connect Cardano Wallet" />
                            </VStack>
                          </Box>
                          
                          <Box
                            bg="gray.50"
                            p={4}
                            borderTop="1px solid"
                            borderColor="gray.200"
                          >
                            <Text fontSize="xs" fontWeight="500" color="gray.700" mb={2}>
                              Benefits:
                            </Text>
                            <HStack spacing={4} flexWrap="wrap">
                              <HStack spacing={1}>
                                <Icon as={FiStar} boxSize={3} color="orange.500" />
                                <Text fontSize="xs" color="gray.600">Premium features</Text>
                              </HStack>
                              <HStack spacing={1}>
                                <Icon as={FiCheck} boxSize={3} color="green.500" />
                                <Text fontSize="xs" color="gray.600">Identity verification</Text>
                              </HStack>
                              <HStack spacing={1}>
                                <Icon as={FiDollarSign} boxSize={3} color="green.500" />
                                <Text fontSize="xs" color="gray.600">Payment processing</Text>
                              </HStack>
                            </HStack>
                          </Box>
                        </Box>
                      )}
                    </TabPanel>
                    
                    {/* CV / Resume Tab */}
                    <TabPanel px={0}>
                      {userProfile && (
                        <CVSection
                          profile={userProfile}
                          isEditing={true}
                          onUpdateProfile={async (updates) => {
                            const { error } = await updateUserProfile(updates);
                            if (error) {
                              throw error;
                            }
                          }}
                        />
                      )}
                    </TabPanel>
                    
                    {/* Bounties Tab */}
                    <TabPanel px={0}>
                      {contentLoading ? (
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                      {[1, 2, 3, 4].map(i => (
                        <Skeleton key={i} height="200px" borderRadius="2xl" />
                          ))}
                        </SimpleGrid>
                      ) : userContent?.bounties && userContent.bounties.length > 0 ? (
                    <VStack spacing={4} align="stretch">
                      <Text fontSize="lg" fontWeight="semibold" color="gray.900">
                        Your Bounties ({userContent.bounties.length})
                      </Text>
                      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                        {userContent.bounties.map((bounty) => (
                          <ContentCard
                            key={bounty.id}
                            id={bounty.id}
                            contentType="bounty"
                            title={bounty.title}
                            description={bounty.description}
                            status={bounty.status}
                            amount={bounty.contract_amount ? `${bounty.contract_amount} ADA` : bounty.payment || 'TBD'}
                            date={formatDate(bounty.deadline)}
                            isContractBacked={bounty.is_contract_backed}
                            onAction={bounty.is_contract_backed ? () => {
                              setBountyToCancel(bounty);
                              onCancelDialogOpen();
                            } : undefined}
                            actionLabel={bounty.is_contract_backed ? "Cancel & Get ADA" : undefined}
                            actionColor="red"
                          />
                        ))}
                      </SimpleGrid>
                    </VStack>
                  ) : (
                    <VStack spacing={6} py={12} textAlign="center">
                      <Icon as={FiBriefcase} boxSize={16} color="gray.300" />
                      <VStack spacing={2}>
                        <Heading size="lg" color="gray.500">No Bounties Yet</Heading>
                        <Text color="gray.500" maxW="md">
                            You haven't created any bounties yet. Bounties are tasks you offer to the community with rewards.
                          </Text>
                      </VStack>
                          <Button 
                            as={RouterLink} 
                            to="/bounties/create" 
                        size="lg"
                        colorScheme="blue"
                        borderRadius="xl"
                        leftIcon={<FiPlus />}
                          >
                        Create Your First Bounty
                          </Button>
                    </VStack>
                      )}
                    </TabPanel>
                    
                    {/* Projects Tab */}
                    <TabPanel px={0}>
                      {contentLoading ? (
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                      {[1, 2, 3, 4].map(i => (
                        <Skeleton key={i} height="200px" borderRadius="2xl" />
                          ))}
                        </SimpleGrid>
                      ) : userContent?.projects && userContent.projects.length > 0 ? (
                    <VStack spacing={4} align="stretch">
                      <Text fontSize="lg" fontWeight="semibold" color="gray.900">
                        Your Projects ({userContent.projects.length})
                      </Text>
                      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                        {userContent.projects.map((project) => (
                          <ContentCard
                            key={project.id}
                            id={project.id}
                            contentType="project"
                            title={project.title}
                            description={project.description}
                            status={project.status}
                            date={formatDate(project.created_at)}
                          />
                          ))}
                        </SimpleGrid>
                    </VStack>
                      ) : (
                    <VStack spacing={6} py={12} textAlign="center">
                      <Icon as={FiLayers} boxSize={16} color="gray.300" />
                      <VStack spacing={2}>
                        <Heading size="lg" color="gray.500">No Projects Yet</Heading>
                        <Text color="gray.500" maxW="md">
                            You haven't created any projects yet. Projects are long-term opportunities for collaboration.
                          </Text>
                      </VStack>
                          <Button 
                            as={RouterLink} 
                            to="/projects/create" 
                        size="lg"
                        colorScheme="green"
                        borderRadius="xl"
                        leftIcon={<FiPlus />}
                          >
                        Create Your First Project
                          </Button>
                    </VStack>
                      )}
                    </TabPanel>
                    
                    {/* Grants Tab */}
                    <TabPanel px={0}>
                      {contentLoading ? (
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                      {[1, 2, 3, 4].map(i => (
                        <Skeleton key={i} height="200px" borderRadius="2xl" />
                          ))}
                        </SimpleGrid>
                      ) : userContent?.grants && userContent.grants.length > 0 ? (
                    <VStack spacing={4} align="stretch">
                      <Text fontSize="lg" fontWeight="semibold" color="gray.900">
                        Your Grants ({userContent.grants.length})
                      </Text>
                      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                        {userContent.grants.map((grant) => (
                          <ContentCard
                            key={grant.id}
                            id={grant.id}
                            contentType="grant"
                            title={grant.title}
                            description={grant.description}
                            status={grant.status}
                            amount={grant.funding_amount}
                            date={formatDate(grant.deadline)}
                          />
                          ))}
                        </SimpleGrid>
                    </VStack>
                      ) : (
                    <VStack spacing={6} py={12} textAlign="center">
                      <Icon as={FiGift} boxSize={16} color="gray.300" />
                      <VStack spacing={2}>
                        <Heading size="lg" color="gray.500">No Grants Yet</Heading>
                        <Text color="gray.500" maxW="md">
                            You haven't created any grants yet. Grants provide funding for innovative projects.
                          </Text>
                      </VStack>
                          <Button 
                            as={RouterLink} 
                            to="/grants/create" 
                        size="lg"
                        colorScheme="purple"
                        borderRadius="xl"
                        leftIcon={<FiPlus />}
                          >
                        Create Your First Grant
                          </Button>
                    </VStack>
                      )}
                    </TabPanel>
                    
                    {/* Hackathons Tab */}
                    <TabPanel px={0}>
                      {contentLoading ? (
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                      {[1, 2, 3, 4].map(i => (
                        <Skeleton key={i} height="200px" borderRadius="2xl" />
                          ))}
                        </SimpleGrid>
                      ) : userContent?.hackathons && userContent.hackathons.length > 0 ? (
                    <VStack spacing={4} align="stretch">
                      <Text fontSize="lg" fontWeight="semibold" color="gray.900">
                        Your Hackathons ({userContent.hackathons.length})
                      </Text>
                      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                        {userContent.hackathons.map((hackathon) => (
                          <ContentCard
                            key={hackathon.id}
                            id={hackathon.id}
                            contentType="hackathon"
                            title={hackathon.title}
                            description={hackathon.description}
                            status={hackathon.status}
                            date={`${formatDate(hackathon.start_date)} - ${formatDate(hackathon.end_date)}`}
                            location={hackathon.location}
                          />
                          ))}
                        </SimpleGrid>
                    </VStack>
                      ) : (
                    <VStack spacing={6} py={12} textAlign="center">
                      <Icon as={FiCalendar} boxSize={16} color="gray.300" />
                      <VStack spacing={2}>
                        <Heading size="lg" color="gray.500">No Hackathons Yet</Heading>
                        <Text color="gray.500" maxW="md">
                            You haven't created any hackathons yet. Hackathons are time-limited events to build solutions.
                          </Text>
                      </VStack>
                          <Button 
                            as={RouterLink} 
                            to="/hackathons/create" 
                        size="lg"
                        colorScheme="orange"
                        borderRadius="xl"
                        leftIcon={<FiPlus />}
                          >
                        Create Your First Hackathon
                          </Button>
                    </VStack>
                      )}
                    </TabPanel>
              </TabPanels>
            </Tabs>
          </Box>
        </VStack>
                    
        {/* Edit Profile Modal */}
        <Modal isOpen={isEditModalOpen} onClose={handleCancelEdit} size="2xl">
          <ModalOverlay backdropFilter="blur(10px)" />
          <ModalContent 
            borderRadius="2xl" 
            mx={4}
            bg="white"
            color="black"
            boxShadow="xl"
          >
            <ModalHeader bg="white" color="black">
              <HStack>
                <Icon as={FiSettings} color="black" />
                <Text color="black">Edit Profile</Text>
              </HStack>
            </ModalHeader>
            <ModalCloseButton color="black" />
            <ModalBody pb={6} bg="white">
              <VStack spacing={6} align="stretch">
                {/* Banner Upload */}
                <Box>
                  <Text fontWeight="semibold" mb={3} color="black">Banner Image</Text>
                  <Box
                    position="relative"
                    h="150px"
                    borderRadius="xl"
                    overflow="hidden"
                    bg="gray.100"
                    border="2px dashed"
                    borderColor="gray.300"
                    cursor="pointer"
                    onClick={() => bannerInputRef.current?.click()}
                    _hover={{ borderColor: "blue.400" }}
                    {...getBannerBackground()}
                  >
                    <Center h="full">
                      <VStack>
                        <Icon as={FiImage} boxSize={8} color="gray.400" />
                        <Text fontSize="sm" color="gray.500">
                          {tempBannerImage ? "Change Banner" : "Upload Banner"}
                        </Text>
                      </VStack>
                    </Center>
                  </Box>
                </Box>

                {/* Profile Picture */}
                <HStack spacing={6}>
                  <VStack>
                    <Text fontWeight="semibold" alignSelf="start" color="black">Profile Picture</Text>
                    <Avatar
                      size="xl"
                      name={displayName || "User"}
                      src={tempProfilePicture || undefined}
                      cursor="pointer"
                      onClick={() => profilePicInputRef.current?.click()}
                      _hover={{ opacity: 0.8 }}
                    />
                        <Button 
                      size="sm"
                      variant="outline"
                      leftIcon={<FiCamera />}
                      onClick={() => profilePicInputRef.current?.click()}
                      bg="white"
                      color="black"
                      borderColor="gray.300"
                      _hover={{ bg: "gray.50" }}
                        >
                      Change
                        </Button>
                  </VStack>

                  <VStack flex={1} align="stretch">
                    <FormControl>
                      <FormLabel color="black">Display Name</FormLabel>
                      <Input
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Enter your name"
                        borderRadius="xl"
                        bg="white"
                        color="black"
                        borderColor="gray.300"
                        _placeholder={{ color: "gray.500" }}
                        _focus={{ borderColor: "blue.400", boxShadow: "0 0 0 1px #3182ce" }}
                      />
                    </FormControl>
                    
                    <FormControl>
                      <FormLabel color="black">Email</FormLabel>
                      <Input
                        value={currentUser.email || ""}
                        isReadOnly
                        bg="gray.50"
                        color="black"
                        borderRadius="xl"
                        borderColor="gray.300"
                      />
                    </FormControl>
                  </VStack>
                </HStack>

                {/* Bio */}
                <FormControl>
                  <FormLabel color="black">Bio</FormLabel>
                  <Textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell others about yourself..."
                    rows={4}
                    borderRadius="xl"
                    bg="white"
                    color="black"
                    borderColor="gray.300"
                    _placeholder={{ color: "gray.500" }}
                    _focus={{ borderColor: "blue.400", boxShadow: "0 0 0 1px #3182ce" }}
                  />
                </FormControl>

                {/* Skills */}
                <FormControl>
                  <FormLabel color="black">Skills</FormLabel>
                  <VStack align="stretch" spacing={3}>
                    <InputGroup>
                      <Input
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        placeholder="Add a skill..."
                        borderRadius="xl"
                        bg="white"
                        color="black"
                        borderColor="gray.300"
                        _placeholder={{ color: "gray.500" }}
                        _focus={{ borderColor: "blue.400", boxShadow: "0 0 0 1px #3182ce" }}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSkill();
                          }
                        }}
                      />
                      <InputRightElement>
                        <IconButton
                          aria-label="Add skill"
                          icon={<FiPlus />}
                          size="sm"
                          onClick={handleAddSkill}
                          variant="ghost"
                          color="black"
                          _hover={{ bg: "gray.100" }}
                        />
                      </InputRightElement>
                    </InputGroup>
                    
                    {skills.length > 0 && (
                      <Wrap>
                        {skills.map((skill, index) => (
                          <WrapItem key={index}>
                            <Badge
                              px={3}
                              py={1}
                              borderRadius="full"
                              bg="blue.100"
                              color="blue.800"
                              cursor="pointer"
                              onClick={() => handleRemoveSkill(skill)}
                              _hover={{ bg: "red.100", color: "red.800" }}
                            >
                              {skill} ×
                            </Badge>
                          </WrapItem>
                        ))}
                      </Wrap>
                    )}
                  </VStack>
                </FormControl>

                {/* CV / Resume Section */}
                <Box>
                  <Text fontWeight="semibold" mb={3} color="black">CV / Resume</Text>
                  {userProfile && (
                    <CVSection
                      profile={userProfile}
                      isEditing={true}
                      onUpdateProfile={async (updates) => {
                        const { error } = await updateUserProfile(updates);
                        if (error) {
                          throw error;
                        }
                      }}
                    />
                  )}
                </Box>

                {/* Action Buttons */}
                <HStack spacing={3} pt={4}>
                  <Button
                    flex={1}
                    variant="outline"
                    onClick={handleCancelEdit}
                    borderRadius="xl"
                    bg="white"
                    color="black"
                    borderColor="gray.300"
                    _hover={{ bg: "gray.50" }}
                  >
                    Cancel
                  </Button>
                  <Button
                    flex={1}
                    colorScheme="blue"
                    onClick={handleUpdateProfile}
                    borderRadius="xl"
                    bg="blue.500"
                    color="white"
                    _hover={{ bg: "blue.600" }}
                  >
                    Save Changes
                  </Button>
                </HStack>
              </VStack>
            </ModalBody>
          </ModalContent>
        </Modal>
        
        {/* Hidden file inputs */}
        {profilePicturePicker}
        {bannerPicker}

        {/* Cancel Bounty Confirmation Dialog */}
        <AlertDialog
          isOpen={isCancelDialogOpen}
          leastDestructiveRef={cancelRef}
          onClose={onCancelDialogClose}
        >
          <AlertDialogOverlay>
            <AlertDialogContent 
              borderRadius="2xl" 
              bg="white" 
              color="black"
              boxShadow="xl"
            >
              <AlertDialogHeader 
                fontSize="lg" 
                fontWeight="bold"
                bg="white"
                color="black"
              >
                Cancel Bounty & Retrieve ADA
              </AlertDialogHeader>

              <AlertDialogBody bg="white" color="black">
                <VStack spacing={4} align="stretch">
                  <Text color="black">
                    Are you sure you want to cancel this bounty? This action will:
                  </Text>
                  <VStack spacing={2} align="start" pl={4}>
                    <Text fontSize="sm" color="black">• Close the bounty to new applicants</Text>
                    <Text fontSize="sm" color="black">• Return {bountyToCancel?.contract_amount} ADA to your wallet</Text>
                    <Text fontSize="sm" color="black">• Remove the smart contract backing</Text>
                  </VStack>
                  <Text fontSize="sm" color="gray.700">
                    This action cannot be undone.
                  </Text>
                </VStack>
              </AlertDialogBody>

              <AlertDialogFooter bg="white">
                <Button 
                  ref={cancelRef} 
                  onClick={onCancelDialogClose} 
                  borderRadius="xl"
                  bg="gray.100"
                  color="black"
                  _hover={{ bg: "gray.200" }}
                >
                  Keep Bounty Open
                </Button>
                <Button 
                  colorScheme="red" 
                  onClick={async () => {
                    if (bountyToCancel) {
                      await handleCancelBounty(bountyToCancel);
                      onCancelDialogClose();
                      setBountyToCancel(null);
                    }
                  }}
                  ml={3}
                  isLoading={cancellingBounty === bountyToCancel?.id}
                  loadingText="Cancelling..."
                  borderRadius="xl"
                  bg="red.500"
                  color="white"
                  _hover={{ bg: "red.600" }}
                >
                  Cancel Bounty & Get ADA Back
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogOverlay>
        </AlertDialog>
      </Container>
    </Box>
  );
};

export default ProfilePage; 