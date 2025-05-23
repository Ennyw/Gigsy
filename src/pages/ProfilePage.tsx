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
  FiStar
} from 'react-icons/fi';
import { uploadProfileImage, uploadBannerImage, dataURLtoFile } from '../supabase/storage';
import { testStorageBuckets, getStorageFixInstructions } from '../supabase/testStorage';
import ProfileSkeleton from '../components/ProfileSkeleton';
import { getProfileFromCache } from '../supabase/profiles';
import { getUserContent, Bounty, Project, Grant, Hackathon, getProjects } from '../supabase/content';
import SimpleTransaction from '../components/wallet/SimpleTransaction';

interface StatWithIconProps {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
}

// Define a custom stat component with icon
const StatWithIcon: React.FC<StatWithIconProps> = ({ 
  icon, 
  label, 
  value, 
  color 
}) => (
  <Stat>
    <Flex align="center" mb={1}>
      <Icon as={icon} color="black" mr={1} />
      <StatLabel color="black">{label}</StatLabel>
    </Flex>
    <StatNumber color="black">{value}</StatNumber>
  </Stat>
);

const ProfilePage: React.FC = () => {
  const { 
    currentUser, 
    userProfile, 
    updateUserProfile, 
    refreshProfile, 
    profileLoading,
    loading: authLoading
  } = useAuth();
  const { wallet, walletAddress } = useWallet();
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [bannerImage, setBannerImage] = useState<string | null>(null);
  const [tempProfilePicture, setTempProfilePicture] = useState<string | null>(null);
  const [tempBannerImage, setTempBannerImage] = useState<string | null>(null);
  
  // State for user content
  const [userContent, setUserContent] = useState<{
    bounties: Bounty[];
    projects: Project[];
    grants: Grant[];
    hackathons: Hackathon[];
  } | null>(null);
  const [contentLoading, setContentLoading] = useState(false);
  
  const profilePicInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Track if initial load from userProfile prop is done
  const [formInitialized, setFormInitialized] = useState(false);

  // Add a ref to track if we've already shown the loading state
  // This prevents flickering between loading states if there are multiple auth changes
  const shownLoadingRef = useRef(false);

  // Check if we have a cached profile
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
    if (!currentUser) return; // userProfile might be null if creating for the first time
    
    setIsEditing(false);
    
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

            <HStack spacing={4} mt={4}>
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
    <Box bg="background.secondary" py={8} minH="calc(100vh - 140px)">
      <Container maxW="container.xl">
        {isEditing ? (
          // EDIT MODE - Better structured but keeps the vertical flow for editing
          <Box>
            <Card mb={6} overflow="hidden" boxShadow="md" bg="white">
              <CardHeader bg="white" color="black" py={4} borderBottom="1px solid" borderColor="gray.200">
                <Heading size="md">Edit Your Profile</Heading>
              </CardHeader>
              
              {/* Banner Edit Section */}
              <Box 
                position="relative" 
                h="200px" 
                w="100%" 
                bg="gray.100" 
                backgroundSize="cover"
                backgroundPosition="center"
                overflow="hidden"
                {...getBannerBackground()}
              >
                <Box
                  position="absolute"
                  inset="0"
                  bg="blackAlpha.100"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  color="gray.800"
                  fontWeight="bold"
                >
                  <Button
                    leftIcon={<FiImage />}
                    onClick={() => bannerInputRef.current?.click()}
                    bg="white"
                    color="black"
                    boxShadow="sm"
                    _hover={{ bg: "gray.100" }}
                  >
                    {bannerImage || tempBannerImage ? "Change Banner" : "Add Banner"}
                  </Button>
                </Box>
              </Box>
              
              {/* Main editing area - white background */}
              <CardBody pt={0} pb={6} bg="white">
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} mt={6}>
                  {/* Profile Picture Section */}
                  <Box borderWidth="1px" borderRadius="md" p={4} bg="white" borderColor="gray.200">
                    <VStack spacing={3}>
                      <Heading size="xs" textTransform="uppercase" color="gray.700" w="full">
                        Profile Picture
                      </Heading>
                      
                      <Avatar 
                        size="2xl" 
                        name={displayName || "User"} 
                        src={tempProfilePicture || undefined}
                        border="2px solid"
                        borderColor="gray.200"
                      />
                      
                      <Button
                        size="sm"
                        leftIcon={<FiCamera />}
                        onClick={() => profilePicInputRef.current?.click()}
                        variant="outline"
                        borderColor="gray.300"
                        color="gray.800"
                        _hover={{ bg: "gray.50" }}
                        w="full"
                      >
                        Change Profile Picture
                      </Button>
                    </VStack>
                  </Box>
                  
                  {/* Basic Info Section */}
                  <Box borderWidth="1px" borderRadius="md" p={4} bg="white" borderColor="gray.200">
                    <Heading size="xs" textTransform="uppercase" color="gray.700" mb={3}>
                      Basic Information
                    </Heading>
                    
                    <FormControl id="displayName" mb={4} isDisabled={false}>
                      <FormLabel fontWeight="bold" color="gray.800">Name</FormLabel>
                      <Input 
                        value={displayName} 
                        onChange={(e) => {
                          e.preventDefault();
                          console.log("Name input change:", e.target.value);
                          setDisplayName(e.target.value); 
                        }}
                        placeholder="Enter your name"
                        bg="gray.50"
                        borderColor="gray.300"
                        color="black"
                        _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                        _placeholder={{ color: "gray.400" }}
                      />
                    </FormControl>
                    
                    <FormControl id="email" isDisabled={true}>
                      <FormLabel fontWeight="bold" color="gray.800">Email</FormLabel>
                      <Input 
                        value={currentUser.email || ""}
                        isReadOnly
                        bg="gray.100"
                        color="gray.500"
                        fontStyle="italic"
                        borderColor="gray.300"
                      />
                      <Text fontSize="xs" color="gray.500" mt={1}>
                        Email cannot be changed
                      </Text>
                    </FormControl>
                  </Box>
                </SimpleGrid>

                <Divider my={6} borderColor="gray.200" />
                
                {/* Bio Section */}
                <Card variant="outline" mb={6} bg="white" borderColor="gray.200">
                  <CardHeader pb={0}>
                    <Heading size="sm" color="gray.800">About You</Heading>
                  </CardHeader>
                  <CardBody>
                    <FormControl id="bio" isDisabled={false}>
                      <FormLabel fontWeight="bold" color="gray.800">Bio</FormLabel>
                      <Textarea 
                        value={bio} 
                        onChange={(e) => {
                          e.preventDefault();
                          console.log("Bio input change:", e.target.value);
                          setBio(e.target.value);
                        }}
                        placeholder="Tell others about yourself, your expertise, and interests..."
                        minH="120px"
                        bg="gray.50"
                        borderColor="gray.300"
                        color="black"
                        _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                        _placeholder={{ color: "gray.400" }}
                      />
                      <Text fontSize="sm" color="gray.500" mt={2}>
                        <FiInfo style={{ display: 'inline', marginRight: '5px' }} />
                        A good bio helps others understand your background and expertise
                      </Text>
                    </FormControl>
                  </CardBody>
                </Card>
                
                {/* Skills Section */}
                <Card variant="outline" mb={6} bg="white" borderColor="gray.200">
                  <CardHeader pb={0}>
                    <Heading size="sm" color="gray.800">Skills & Expertise</Heading>
                  </CardHeader>
                  <CardBody>
                    <FormControl id="skills" isDisabled={false}>
                      <FormLabel fontWeight="bold" color="gray.800">Add Your Skills</FormLabel>
                      <InputGroup size="md">
                        <Input 
                          value={newSkill}
                          onChange={(e) => {
                            e.preventDefault();
                            console.log("Skill input change:", e.target.value);
                            setNewSkill(e.target.value);
                          }}
                          placeholder="Type a skill (e.g., JavaScript, Design)"
                          pr="4.5rem"
                          bg="gray.50"
                          borderColor="gray.300"
                          color="black"
                          _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                          _placeholder={{ color: "gray.400" }}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddSkill();
                            }
                          }}
                        />
                        <InputRightElement width="4.5rem">
                          <Button 
                            h="1.75rem" 
                            size="sm" 
                            onClick={handleAddSkill}
                            bg="black"
                            color="white"
                            _hover={{ bg: "gray.800" }}
                          >
                            Add
                          </Button>
                        </InputRightElement>
                      </InputGroup>
                      
                      <Box mt={4} bg="gray.50" borderRadius="md" p={skills.length > 0 ? 3 : 0}>
                        {skills.length > 0 ? (
                          <HStack spacing={2} wrap="wrap">
                            {skills.map((skill, index) => (
                              <Badge 
                                key={index} 
                                py={1.5} 
                                px={3} 
                                borderRadius="full"
                                bg="black"
                                color="white"
                                display="flex"
                                alignItems="center"
                                mb={2}
                                boxShadow="0 1px 2px rgba(0, 0, 0, 0.1)"
                                transition="all 0.2s"
                                _hover={{
                                  boxShadow: "0 2px 3px rgba(0, 0, 0, 0.15)"
                                }}
                              >
                                {skill}
                                <IconButton
                                  aria-label={`Remove ${skill}`}
                                  icon={<FiX />}
                                  size="xs"
                                  variant="ghost"
                                  color="white"
                                  ml={1}
                                  onClick={() => handleRemoveSkill(skill)}
                                />
                              </Badge>
                            ))}
                          </HStack>
                        ) : (
                          <Text fontSize="sm" color="gray.500" mt={2}>
                            No skills added yet. Add skills that showcase your expertise.
                          </Text>
                        )}
                      </Box>
                    </FormControl>
                  </CardBody>
                </Card>
              </CardBody>
              
              <CardFooter 
                borderTopWidth="1px" 
                borderColor="gray.200"
                justifyContent="flex-end"
                bg="gray.50"
                py={4}
              >
                <Button
                  variant="outline"
                  mr={3}
                  onClick={handleCancelEdit}
                  leftIcon={<FiX />}
                  borderColor="gray.400"
                  color="gray.700"
                  _hover={{ bg: "gray.100" }}
                >
                  Cancel
                </Button>
                
                <Button
                  bg="black"
                  color="white"
                  onClick={handleUpdateProfile}
                  leftIcon={<FiCheck />}
                  _hover={{ bg: "gray.800" }}
                >
                  Done
                </Button>
              </CardFooter>
            </Card>
          </Box>
        ) : (
          // VIEW MODE - Enhanced two-column layout with improved visuals
          <Flex direction={{ base: 'column', lg: 'row' }} gap={6}>
            {/* Left Column - Profile Information */}
            <Box w={{ base: '100%', lg: '350px' }} flexShrink={0}>
              <Card 
                bg="white" 
                boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)"
                borderRadius="xl"
                position="relative"
                overflow="hidden"
                p={0}
                mb={6}
                transition="all 0.3s ease"
                _hover={{
                  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.05)"
                }}
                sx={{ position: "sticky", top: "20px" }}
              >
                {/* Banner Image with improved height */}
                <Box 
                  position="relative" 
                  h="140px" 
                  w="100%" 
                  bg="gray.50" 
                  backgroundSize="cover"
                  backgroundPosition="center"
                  overflow="hidden"
                  {...getBannerBackground()}
                >
                  {!bannerImage && (
                    <Flex
                      position="absolute"
                      inset="0"
                      align="center"
                      justify="center"
                      color="gray.400"
                      fontWeight="medium"
                      fontSize="sm"
                      bgGradient="linear(to-r, gray.50, gray.100, gray.50)"
                      backgroundSize="200% 100%"
                      animation="pulse 2s ease-in-out infinite"
                      sx={{
                        "@keyframes pulse": {
                          "0%": { backgroundPosition: "0% 0%" },
                          "100%": { backgroundPosition: "200% 0%" }
                        }
                      }}
                    >
                      <Text>Banner image will appear here</Text>
                    </Flex>
                  )}
                </Box>

                {/* Profile Information Section with improved layout */}
                <Box px={6} pb={6}>
                  {/* Avatar positioned overlapping the banner */}
                  <Flex 
                    position="relative" 
                    mt="-50px" 
                    mb="4"
                    direction="column"
                    alignItems="center"
                  >
                    <Avatar 
                      size="2xl" 
                      name={displayName || "User"} 
                      src={profilePicture || undefined}
                      border="4px solid white"
                      boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                    />
                    
                    <VStack mt={4} spacing={1} textAlign="center">
                      <Heading as="h2" size="lg" color="black" fontWeight="bold">
                        {displayName || "User"}
                      </Heading>
                      <Text color="gray.600" fontSize="sm">{currentUser.email}</Text>
                    </VStack>
                    
                    <Button 
                      leftIcon={<FiEdit2 />}
                      onClick={() => {
                        console.log("Edit button clicked, setting isEditing to true");
                        setIsEditing(true);
                      }} 
                      size="sm" 
                      variant="outline"
                      mt={4}
                      w="full"
                      transition="all 0.2s"
                      _hover={{ 
                        bg: "gray.50", 
                        borderColor: "black",
                        transform: "translateY(-1px)",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)"
                      }}
                    >
                      Edit Profile
                    </Button>
                  </Flex>

                  <Divider my={4} borderColor="gray.200" />

                  <VStack align="start" spacing={6} width="100%">
                    {(() => {
                      console.log("Bio rendering debug info:", {
                        bioState: bio,
                        bioLength: bio ? bio.length : 0,
                        bioTypeOf: typeof bio,
                        userProfileBio: userProfile?.bio,
                        userProfileBioLength: userProfile?.bio ? userProfile.bio.length : 0,
                        isUserProfileBioEqual: userProfile?.bio === bio
                      });
                      
                      const displayBio = bio || userProfile?.bio;
                      
                      return displayBio ? (
                        <Box width="100%">
                          <Heading as="h3" size="sm" mb={2} color="black" fontWeight="600">About</Heading>
                          <Text fontSize="sm" color="gray.700" lineHeight="1.6">
                            {displayBio}
                          </Text>
                        </Box>
                      ) : null;
                    })()}
                    
                    {skills.length > 0 && (
                      <Box width="100%">
                        <Heading as="h3" size="sm" mb={2} color="black" fontWeight="600">Skills</Heading>
                        <Flex wrap="wrap" gap={2}>
                          {skills.map((skill, index) => (
                            <Badge 
                              key={index} 
                              py={1} 
                              px={2.5} 
                              borderRadius="full"
                              bg="black"
                              color="white"
                              boxShadow="0 1px 2px rgba(0, 0, 0, 0.1)"
                              transition="all 0.2s"
                              _hover={{
                                transform: "translateY(-1px)",
                                boxShadow: "0 2px 3px rgba(0, 0, 0, 0.15)"
                              }}
                            >
                              {skill}
                            </Badge>
                          ))}
                        </Flex>
                      </Box>
                    )}
                    
                    {!bio && !userProfile?.bio && skills.length === 0 && (
                      <Box 
                        py={6} 
                        px={4}
                        textAlign="center" 
                        width="100%"
                        borderRadius="md"
                        borderWidth="1px"
                        borderStyle="dashed"
                        borderColor="gray.200"
                      >
                        <Text color="gray.500" mb={3} fontSize="sm">
                          Your profile is empty. Add some information to let others know about you.
                        </Text>
                        <Button 
                          leftIcon={<FiEdit2 />}
                          onClick={() => setIsEditing(true)} 
                          size="sm"
                          variant="outline"
                        >
                          Complete Your Profile
                        </Button>
                      </Box>
                    )}
                  </VStack>
                </Box>
              </Card>
              
              {/* Enhanced Stats Card */}
              <Card 
                bg="white" 
                boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)" 
                borderRadius="xl" 
                p={5} 
                mb={6}
                transition="all 0.3s ease"
                _hover={{
                  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.05)"
                }}
              >
                <Heading as="h3" size="sm" mb={4} color="black" fontWeight="600">Activity Summary</Heading>
                <SimpleGrid columns={2} spacing={4}>
                  <StatWithIcon 
                    icon={FiBriefcase} 
                    label="Bounties" 
                    value={userContent?.bounties.length || 0}
                    color="black" 
                  />
                  <StatWithIcon 
                    icon={FiLayers} 
                    label="Projects" 
                    value={userContent?.projects.length || 0}
                    color="black" 
                  />
                  <StatWithIcon 
                    icon={FiGift} 
                    label="Grants" 
                    value={userContent?.grants.length || 0}
                    color="black" 
                  />
                  <StatWithIcon 
                    icon={FiCalendar} 
                    label="Hackathons" 
                    value={userContent?.hackathons.length || 0}
                    color="black" 
                  />
                </SimpleGrid>
                {/* Added refresh button for content */}
                <Center mt={4}>
                  <Button 
                    size="xs" 
                    variant="ghost" 
                    leftIcon={<FiRefreshCw />}
                    isLoading={contentLoading}
                    onClick={() => {
                      if (currentUser) {
                        setContentLoading(true);
                        getUserContent(currentUser.id).then(content => {
                          setUserContent(content);
                          setContentLoading(false);
                        }).catch(error => {
                          console.error('Error refreshing user content:', error);
                          setContentLoading(false);
                          toast({
                            title: 'Error refreshing content',
                            status: 'error',
                            duration: 3000,
                            isClosable: true,
                          });
                        });
                      }
                    }}
                  >
                    Refresh
                  </Button>
                </Center>
              </Card>
            </Box>
            
            {/* Right Column - Content Tabs with improved styling */}
            <Flex flex="1" direction="column">
              <Card 
                bg="white" 
                boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)" 
                borderRadius="xl" 
                overflow="hidden" 
                width="100%"
                transition="all 0.3s ease"
                _hover={{
                  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.05)"
                }}
              >
                <Tabs variant="line" colorScheme="gray" isLazy w="100%">
                  <TabList borderBottom="1px solid" borderColor="gray.200" px={6} pt={4}>
                    <Tab fontWeight="600" _selected={{ borderColor: "black", color: "black" }} color="gray.600">
                      <Icon as={FiCreditCard} mr={2} />
                      Wallet
                    </Tab>
                    <Tab fontWeight="600" _selected={{ borderColor: "black", color: "black" }} color="gray.600">
                      Bounties
                      {userContent && userContent.bounties.length > 0 && (
                        <Badge ml={2} bg="black" color="white" borderRadius="full" fontSize="xs">
                          {userContent.bounties.length}
                        </Badge>
                      )}
                    </Tab>
                    <Tab fontWeight="600" _selected={{ borderColor: "black", color: "black" }} color="gray.600">
                      Projects
                      {userContent && userContent.projects.length > 0 && (
                        <Badge ml={2} bg="black" color="white" borderRadius="full" fontSize="xs">
                          {userContent.projects.length}
                        </Badge>
                      )}
                    </Tab>
                    <Tab fontWeight="600" _selected={{ borderColor: "black", color: "black" }} color="gray.600">
                      Grants
                      {userContent && userContent.grants.length > 0 && (
                        <Badge ml={2} bg="black" color="white" borderRadius="full" fontSize="xs">
                          {userContent.grants.length}
                        </Badge>
                      )}
                    </Tab>
                    <Tab fontWeight="600" _selected={{ borderColor: "black", color: "black" }} color="gray.600">
                      Hackathons
                      {userContent && userContent.hackathons.length > 0 && (
                        <Badge ml={2} bg="black" color="white" borderRadius="full" fontSize="xs">
                          {userContent.hackathons.length}
                        </Badge>
                      )}
                    </Tab>
                    <Tab fontWeight="600" _selected={{ borderColor: "black", color: "black" }} color="gray.600">
                      Submissions
                    </Tab>
                  </TabList>
                  
                  <TabPanels p={6}>
                    {/* Wallet Tab */}
                    <TabPanel px={0}>
                      <VStack spacing={6} align="stretch" bg="white" p={6} borderRadius="lg" boxShadow="sm">
                        <Box>
                          <Heading as="h3" size="md" mb={4} display="flex" alignItems="center" color="black">
                            <Icon as={FiCreditCard} mr={2} />
                            Cardano Wallet
                          </Heading>
                          
                          <Box mb={6} borderRadius="md" p={6} bg="white" borderWidth="1px" borderColor="gray.200">
                            <VStack align="stretch" spacing={4}>
                              <Text color="black">
                                Connect your Cardano wallet to use premium features like featuring your content on listings.
                              </Text>
                              
                              {wallet ? (
                                <Box mt={2}>
                                  <WalletConnect showBalance={true} />
                                </Box>
                              ) : (
                                <Box mt={2}>
                                  <WalletConnect buttonText="Connect Cardano Wallet" />
                                </Box>
                              )}
                              
                              {/* Simple Transaction Component - Only show when wallet is connected */}
                              {walletAddress && (
                                <Box mt={4}>
                                  <SimpleTransaction />
                                </Box>
                              )}
                              
                              <Divider />
                              
                              <Box>
                                <Heading as="h4" size="sm" mb={2} color="black">
                                  Why connect a wallet?
                                </Heading>
                                <VStack align="start" spacing={2}>
                                  <HStack align="start">
                                    <Icon as={FiStar} color="gold" mt={1} />
                                    <Text fontSize="sm" color="black">Feature your content (Premium)</Text>
                                  </HStack>
                                  <HStack align="start">
                                    <Icon as={FiCheck} color="green.500" mt={1} />
                                    <Text fontSize="sm" color="black">Verify your identity with Cardano</Text>
                                  </HStack>
                                  <HStack align="start">
                                    <Icon as={FiDollarSign} color="green.500" mt={1} />
                                    <Text fontSize="sm" color="black">Process payments for premium features</Text>
                                  </HStack>
                                </VStack>
                              </Box>
                            </VStack>
                          </Box>
                        </Box>
                      </VStack>
                    </TabPanel>
                    
                    {/* Bounties Tab */}
                    <TabPanel px={0}>
                      {contentLoading ? (
                        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={6}>
                          {[1, 2, 3].map(i => (
                            <Card key={i} borderRadius="lg" overflow="hidden" boxShadow="sm">
                              <Skeleton height="200px" />
                              <CardBody>
                                <Skeleton height="20px" width="80%" mb={2} />
                                <Skeleton height="15px" width="60%" mb={4} />
                                <Skeleton height="15px" width="100%" mb={2} />
                                <Skeleton height="15px" width="100%" mb={2} />
                                <Skeleton height="15px" width="70%" />
                              </CardBody>
                            </Card>
                          ))}
                        </SimpleGrid>
                      ) : userContent?.bounties && userContent.bounties.length > 0 ? (
                        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={6}>
                          {userContent.bounties.map((bounty, index) => (
                            <BountyCard key={index} bounty={bounty} />
                          ))}
                        </SimpleGrid>
                      ) : (
                        <Box textAlign="center" py={10}>
                          <Icon as={FiBriefcase} boxSize={12} color="gray.300" mb={4} />
                          <Heading as="h3" size="md" color="gray.500" mb={2}>No Bounties Yet</Heading>
                          <Text color="gray.500" mb={6} maxW="md" mx="auto">
                            You haven't created any bounties yet. Bounties are tasks you offer to the community with rewards.
                          </Text>
                          <Button 
                            as={RouterLink} 
                            to="/bounties/create" 
                            colorScheme="black" 
                            bg="black"
                            _hover={{ bg: "gray.800" }}
                          >
                            Create Bounty
                          </Button>
                        </Box>
                      )}
                    </TabPanel>
                    
                    {/* Projects Tab */}
                    <TabPanel px={0}>
                      {contentLoading ? (
                        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={6}>
                          {[1, 2, 3].map(i => (
                            <Card key={i} borderRadius="lg" overflow="hidden" boxShadow="sm">
                              <Skeleton height="200px" />
                              <CardBody>
                                <Skeleton height="20px" width="80%" mb={2} />
                                <Skeleton height="15px" width="60%" mb={4} />
                                <Skeleton height="15px" width="100%" mb={2} />
                                <Skeleton height="15px" width="100%" mb={2} />
                                <Skeleton height="15px" width="70%" />
                              </CardBody>
                            </Card>
                          ))}
                        </SimpleGrid>
                      ) : userContent?.projects && userContent.projects.length > 0 ? (
                        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={6}>
                          {userContent.projects.map((project, index) => (
                            <ProjectCard key={index} project={project} />
                          ))}
                        </SimpleGrid>
                      ) : (
                        <Box textAlign="center" py={10}>
                          <Icon as={FiLayers} boxSize={12} color="gray.300" mb={4} />
                          <Heading as="h3" size="md" color="gray.500" mb={2}>No Projects Yet</Heading>
                          <Text color="gray.500" mb={6} maxW="md" mx="auto">
                            You haven't created any projects yet. Projects are long-term opportunities for collaboration.
                          </Text>
                          <Button 
                            as={RouterLink} 
                            to="/projects/create" 
                            colorScheme="black" 
                            bg="black"
                            _hover={{ bg: "gray.800" }}
                          >
                            Create Project
                          </Button>
                        </Box>
                      )}
                    </TabPanel>
                    
                    {/* Grants Tab */}
                    <TabPanel px={0}>
                      {contentLoading ? (
                        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={6}>
                          {[1, 2, 3].map(i => (
                            <Card key={i} borderRadius="lg" overflow="hidden" boxShadow="sm">
                              <Skeleton height="200px" />
                              <CardBody>
                                <Skeleton height="20px" width="80%" mb={2} />
                                <Skeleton height="15px" width="60%" mb={4} />
                                <Skeleton height="15px" width="100%" mb={2} />
                                <Skeleton height="15px" width="100%" mb={2} />
                                <Skeleton height="15px" width="70%" />
                              </CardBody>
                            </Card>
                          ))}
                        </SimpleGrid>
                      ) : userContent?.grants && userContent.grants.length > 0 ? (
                        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={6}>
                          {userContent.grants.map((grant, index) => (
                            <GrantCard key={index} grant={grant} />
                          ))}
                        </SimpleGrid>
                      ) : (
                        <Box textAlign="center" py={10}>
                          <Icon as={FiGift} boxSize={12} color="gray.300" mb={4} />
                          <Heading as="h3" size="md" color="gray.500" mb={2}>No Grants Yet</Heading>
                          <Text color="gray.500" mb={6} maxW="md" mx="auto">
                            You haven't created any grants yet. Grants provide funding for innovative projects.
                          </Text>
                          <Button 
                            as={RouterLink} 
                            to="/grants/create" 
                            colorScheme="black" 
                            bg="black"
                            _hover={{ bg: "gray.800" }}
                          >
                            Create Grant
                          </Button>
                        </Box>
                      )}
                    </TabPanel>
                    
                    {/* Hackathons Tab */}
                    <TabPanel px={0}>
                      {contentLoading ? (
                        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={6}>
                          {[1, 2, 3].map(i => (
                            <Card key={i} borderRadius="lg" overflow="hidden" boxShadow="sm">
                              <Skeleton height="200px" />
                              <CardBody>
                                <Skeleton height="20px" width="80%" mb={2} />
                                <Skeleton height="15px" width="60%" mb={4} />
                                <Skeleton height="15px" width="100%" mb={2} />
                                <Skeleton height="15px" width="100%" mb={2} />
                                <Skeleton height="15px" width="70%" />
                              </CardBody>
                            </Card>
                          ))}
                        </SimpleGrid>
                      ) : userContent?.hackathons && userContent.hackathons.length > 0 ? (
                        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={6}>
                          {userContent.hackathons.map((hackathon, index) => (
                            <HackathonCard key={index} hackathon={hackathon} />
                          ))}
                        </SimpleGrid>
                      ) : (
                        <Box textAlign="center" py={10}>
                          <Icon as={FiCalendar} boxSize={12} color="gray.300" mb={4} />
                          <Heading as="h3" size="md" color="gray.500" mb={2}>No Hackathons Yet</Heading>
                          <Text color="gray.500" mb={6} maxW="md" mx="auto">
                            You haven't created any hackathons yet. Hackathons are time-limited events to build solutions.
                          </Text>
                          <Button 
                            as={RouterLink} 
                            to="/hackathons/create" 
                            colorScheme="black" 
                            bg="black"
                            _hover={{ bg: "gray.800" }}
                          >
                            Create Hackathon
                          </Button>
                        </Box>
                      )}
                    </TabPanel>
                    
                    {/* Submissions Tab */}
                    <TabPanel px={0}>
                      <Box textAlign="center" py={10}>
                        <Icon as={FiHeart} boxSize={12} color="gray.300" mb={4} />
                        <Heading as="h3" size="md" color="gray.500" mb={2}>No Submissions Yet</Heading>
                        <Text color="gray.500" mb={6} maxW="md" mx="auto">
                          Your submissions to bounties, projects, grants, and hackathons will appear here.
                        </Text>
                        <Button 
                          as={RouterLink} 
                          to="/"
                          colorScheme="black" 
                          bg="black"
                          _hover={{ bg: "gray.800" }}
                        >
                          Browse Opportunities
                        </Button>
                      </Box>
                    </TabPanel>
                  </TabPanels>
                </Tabs>
              </Card>
            </Flex>
          </Flex>
        )}
        
        {/* Hidden file inputs */}
        {profilePicturePicker}
        {bannerPicker}
      </Container>
    </Box>
  );
};

export default ProfilePage; 