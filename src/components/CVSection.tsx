import React, { useState, useRef, useCallback } from 'react';
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Input,
  Textarea,
  FormControl,
  FormLabel,
  IconButton,
  useToast,
  Divider,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Heading,
  SimpleGrid,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  useDisclosure,
  Switch,
  Link,
  Spinner,
  Alert,
  AlertIcon,
  Flex,
  Center,
  Progress,
} from '@chakra-ui/react';
import {
  FiUpload,
  FiDownload,
  FiEdit2,
  FiPlus,
  FiTrash2,
  FiFileText,
  FiExternalLink,
  FiSave,
  FiX,
  FiCheck,
  FiRefreshCw,
} from 'react-icons/fi';
import { Profile } from '../supabase/profiles';
import { parseCVFile, mergeCVDataWithProfile, ParsedCVData } from '../services/cvParser';
import { uploadCVFile, getCVDownloadUrl, downloadCVFile, deleteCVFiles } from '../supabase/storage';

interface CVSectionProps {
  profile: Profile;
  isEditing: boolean;
  onUpdateProfile: (updates: Partial<Profile>) => Promise<void>;
}

interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  description: string;
}

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  description?: string;
}

interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

const CVSection: React.FC<CVSectionProps> = ({ profile, isEditing, onUpdateProfile }) => {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'upload' | 'create'>('upload');
  
  // CV Content state
  const [cvContent, setCvContent] = useState(profile.cv_content || {
    summary: '',
    experience: [],
    education: [],
    certifications: []
  });
  
  // Modal states
  const { isOpen: isExpModalOpen, onOpen: onExpModalOpen, onClose: onExpModalClose } = useDisclosure();
  const { isOpen: isEduModalOpen, onOpen: onEduModalOpen, onClose: onEduModalClose } = useDisclosure();
  const { isOpen: isCertModalOpen, onOpen: onCertModalOpen, onClose: onCertModalClose } = useDisclosure();
  
  // Form states for modals
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);
  const [editingEdu, setEditingEdu] = useState<EducationItem | null>(null);
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null);

  // Removing the CV
  const { isOpen: isRemoveOpen, onOpen: onRemoveOpen, onClose: onRemoveClose } = useDisclosure();
  const [isRemoving, setIsRemoving] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);
  const removeCV = async () => {
    setIsRemoving(true);
    try {
      await deleteCVFiles(profile.user_id);
      await onUpdateProfile({ cv_file_url: null, cv_file_name: null, cv_content: null });
      setCvContent({ summary: '', experience: [], education: [], certifications: [] });
      onRemoveClose();
      toast({ title: 'CV removed', status: 'success', duration: 4000, isClosable: true });
    } catch (error) {
      console.error('Error removing CV:', error);
      toast({ title: "Your CV wasn't fully removed", description: 'Please try again.', status: 'error', duration: 6000, isClosable: true });
    } finally {
      setIsRemoving(false);
    }
  };
  // A replaced CV shouldn't stay on the server. If this fails, the next upload or removal clears it.
  const clearOldCVs = (keep: string) => deleteCVFiles(profile.user_id, keep).catch((e) => console.warn('Could not delete the old CV:', e));

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files[0]);
  }, []);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Validate file type - check both MIME type and extension
    const fileName = file.name.toLowerCase();
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    const isValidMimeType = allowedTypes.includes(file.type);
    const isValidExtension = fileName.endsWith('.pdf') || fileName.endsWith('.doc') || fileName.endsWith('.docx');
    
    if (!isValidMimeType && !isValidExtension) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PDF, DOC, or DOCX document',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please upload a file smaller than 5MB',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsUploading(true);
    setIsParsing(true);
    setParseProgress(0);
    
    let fileUrl: string | null = null;
    try {
      // Step 1: Upload file to Supabase storage
      setParseProgress(20);
      fileUrl = await uploadCVFile(profile.user_id, file);
      
      if (!fileUrl) {
        throw new Error('Failed to upload file to storage');
      }
      
      // Step 2: Parse CV content with AI
      setParseProgress(40);
      toast({
        title: 'Analyzing CV...',
        description: 'Extracting information from your CV using AI',
        status: 'info',
        duration: 2000,
        isClosable: true,
      });
      
      const parsedData: ParsedCVData = await parseCVFile(file);
      setParseProgress(80);
      
      // Step 3: Merge parsed data with existing profile
      const profileUpdates = mergeCVDataWithProfile(parsedData, profile);
      
      // Update both file info and parsed content
      const finalUpdates = {
        cv_file_url: fileUrl,
        cv_file_name: file.name,
        ...profileUpdates
      };
      
      setParseProgress(90);
      await onUpdateProfile(finalUpdates);
      await clearOldCVs(fileUrl);
      
      // Update local state
      setCvContent(profileUpdates.cv_content);
      setParseProgress(100);
      
      toast({
        title: 'CV uploaded and parsed successfully!',
        description: `${file.name} has been uploaded and your profile has been updated with the extracted information.`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      
      // Show summary of what was extracted
      const extractedItems = [];
      if (parsedData.experience?.length) extractedItems.push(`${parsedData.experience.length} work experience(s)`);
      if (parsedData.education?.length) extractedItems.push(`${parsedData.education.length} education(s)`);
      if (parsedData.certifications?.length) extractedItems.push(`${parsedData.certifications.length} certification(s)`);
      if (parsedData.skills?.length) extractedItems.push(`${parsedData.skills.length} skill(s)`);
      
      if (extractedItems.length > 0) {
        toast({
          title: 'Information extracted:',
          description: extractedItems.join(', '),
          status: 'info',
          duration: 4000,
          isClosable: true,
        });
      }
      
    } catch (error) {
      console.error('Error uploading/parsing CV:', error);
      
      // Keep the uploaded file even if parsing fails (upload only if it hadn't happened yet)
      try {
        fileUrl = fileUrl ?? (await uploadCVFile(profile.user_id, file));
        
        if (fileUrl) {
          await onUpdateProfile({
            cv_file_url: fileUrl,
            cv_file_name: file.name
          });
          await clearOldCVs(fileUrl);
          
          toast({
            title: 'CV uploaded',
            description: 'File uploaded successfully, but automatic parsing failed. You can create your CV manually using the "Create Online" tab.',
            status: 'warning',
            duration: 5000,
            isClosable: true,
          });
        } else {
          throw new Error('File upload failed');
        }
      } catch (uploadError) {
        toast({
          title: 'Upload failed',
          description: error instanceof Error ? error.message : 'There was an error uploading your CV',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      }
    } finally {
      setIsUploading(false);
      setIsParsing(false);
      setParseProgress(0);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const saveCVContent = async () => {
    try {
      await onUpdateProfile({ cv_content: cvContent });
      toast({
        title: 'CV saved successfully',
        description: 'Your CV content has been updated',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error saving CV content:', error);
      toast({
        title: 'Save failed',
        description: 'There was an error saving your CV',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Experience handlers
  const addExperience = () => {
    setEditingExp({
      id: Date.now().toString(),
      title: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    });
    onExpModalOpen();
  };

  const editExperience = (exp: ExperienceItem) => {
    setEditingExp(exp);
    onExpModalOpen();
  };

  const saveExperience = () => {
    if (!editingExp) return;
    
    const updatedExperience = cvContent.experience?.filter(exp => exp.id !== editingExp.id) || [];
    updatedExperience.push(editingExp);
    
    setCvContent({
      ...cvContent,
      experience: updatedExperience.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
    });
    
    setEditingExp(null);
    onExpModalClose();
  };

  const deleteExperience = (id: string) => {
    setCvContent({
      ...cvContent,
      experience: cvContent.experience?.filter(exp => exp.id !== id) || []
    });
  };

  // Education handlers
  const addEducation = () => {
    setEditingEdu({
      id: Date.now().toString(),
      degree: '',
      institution: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    });
    onEduModalOpen();
  };

  const editEducation = (edu: EducationItem) => {
    setEditingEdu(edu);
    onEduModalOpen();
  };

  const saveEducation = () => {
    if (!editingEdu) return;
    
    const updatedEducation = cvContent.education?.filter(edu => edu.id !== editingEdu.id) || [];
    updatedEducation.push(editingEdu);
    
    setCvContent({
      ...cvContent,
      education: updatedEducation.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
    });
    
    setEditingEdu(null);
    onEduModalClose();
  };

  const deleteEducation = (id: string) => {
    setCvContent({
      ...cvContent,
      education: cvContent.education?.filter(edu => edu.id !== id) || []
    });
  };

  // Certification handlers
  const addCertification = () => {
    setEditingCert({
      id: Date.now().toString(),
      name: '',
      issuer: '',
      date: '',
      expiryDate: '',
      credentialId: '',
      url: ''
    });
    onCertModalOpen();
  };

  const editCertification = (cert: CertificationItem) => {
    setEditingCert(cert);
    onCertModalOpen();
  };

  const saveCertification = () => {
    if (!editingCert) return;
    
    const updatedCertifications = cvContent.certifications?.filter(cert => cert.id !== editingCert.id) || [];
    updatedCertifications.push(editingCert);
    
    setCvContent({
      ...cvContent,
      certifications: updatedCertifications.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    });
    
    setEditingCert(null);
    onCertModalClose();
  };

  const deleteCertification = (id: string) => {
    setCvContent({
      ...cvContent,
      certifications: cvContent.certifications?.filter(cert => cert.id !== id) || []
    });
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  };

  return (
    <Box>
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <HStack justify="space-between" align="center">
          <Heading size="lg" color="navy" fontWeight="700">
            CV / Resume
          </Heading>
          {isEditing && (
            <HStack spacing={0} bg="board" borderRadius="lg" p={1}>
              <Button
                size="sm"
                variant={activeTab === 'upload' ? 'solid' : 'ghost'}
                onClick={() => setActiveTab('upload')}
                bg={activeTab === 'upload' ? 'white' : 'transparent'}
                color="navy"
                fontWeight="500"
                borderRadius="md"
                _hover={{ bg: activeTab === 'upload' ? 'white' : 'gray.200' }}
                shadow={activeTab === 'upload' ? 'sm' : 'none'}
              >
                Upload File
              </Button>
              <Button
                size="sm"
                variant={activeTab === 'create' ? 'solid' : 'ghost'}
                onClick={() => setActiveTab('create')}
                bg={activeTab === 'create' ? 'white' : 'transparent'}
                color="navy"
                fontWeight="500"
                borderRadius="md"
                _hover={{ bg: activeTab === 'create' ? 'white' : 'gray.200' }}
                shadow={activeTab === 'create' ? 'sm' : 'none'}
              >
                Create Online
              </Button>
            </HStack>
          )}
        </HStack>

        {/* File Upload Section */}
        {(!isEditing || activeTab === 'upload') && (
          <Box
            bg="white"
            borderRadius="xl"
            border="1px solid"
            borderColor="line"
            overflow="hidden"
          >
            <Box p={6}>
              {profile.cv_file_url ? (
                <VStack spacing={4}>
                  <Flex justify="space-between" align="center" w="full" gap={4} wrap="wrap">
                    <HStack minW={0}>
                      <Box
                        p={2}
                        bg="board"
                        borderRadius="lg"
                      >
                        <FiFileText size={20} color="navy" />
                      </Box>
                      <VStack align="start" spacing={0}>
                        <Text fontWeight="600" color="navy">{profile.cv_file_name}</Text>
                        {profile.cv_content && (
                          <Text fontSize="sm" color="muted">
                            {[
                              profile.cv_content.experience?.length && `${profile.cv_content.experience.length} experience(s)`,
                              profile.cv_content.education?.length && `${profile.cv_content.education.length} education(s)`,
                              profile.cv_content.certifications?.length && `${profile.cv_content.certifications.length} certification(s)`
                            ].filter(Boolean).join(' • ')}
                          </Text>
                        )}
                        {/* Show warning if file seems too small */}
                        {profile.cv_file_url && (
                          <Text fontSize="xs" color="cardano" fontStyle="italic">
                            {profile.cv_file_name?.toLowerCase().endsWith('.docx') && 
                             'If AI parsing fails, the file may need to be re-uploaded'}
                          </Text>
                        )}
                      </VStack>
                    </HStack>
                    <Flex gap={2} wrap="wrap">
                      <Button
                        size="sm"
                        leftIcon={<FiDownload />}
                        onClick={async () => {
                          if (!profile.cv_file_url) return;
                          const url = await getCVDownloadUrl(profile.cv_file_url);
                          if (url) window.open(url, '_blank', 'noopener');
                        }}
                        bg="navy"
                        color="white"
                        _hover={{ bg: "gray.800" }}
                        borderRadius="lg"
                      >
                        Download
                      </Button>
                      <Button
                        size="sm"
                        leftIcon={<FiRefreshCw />}
                        onClick={async () => {
                          if (!profile.cv_file_url) return;
                          
                          setIsParsing(true);
                          setParseProgress(0);
                          
                          try {
                            // Fetch the file from the URL
                            setParseProgress(20);
                            const blob = await downloadCVFile(profile.cv_file_url);
                            
                            // Determine correct MIME type based on file extension
                            const fileName = profile.cv_file_name || 'cv.pdf';
                            const fileNameLower = fileName.toLowerCase();
                            let mimeType = blob.type;
                            
                            if (fileNameLower.endsWith('.pdf')) {
                              mimeType = 'application/pdf';
                            } else if (fileNameLower.endsWith('.docx')) {
                              mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
                            } else if (fileNameLower.endsWith('.doc')) {
                              mimeType = 'application/msword';
                            }
                            
                            const file = new File([blob], fileName, { type: mimeType });
                            console.log('Created file for re-analysis:', file.name, file.type, file.size);
                            
                            // Parse with AI
                            setParseProgress(40);
                            const parsedData = await parseCVFile(file);
                            setParseProgress(80);
                            
                            // Merge and update profile
                            const profileUpdates = mergeCVDataWithProfile(parsedData, profile);
                            await onUpdateProfile(profileUpdates);
                            setCvContent(profileUpdates.cv_content);
                            setParseProgress(100);
                            
                            toast({
                              title: 'CV re-analyzed successfully!',
                              description: 'Your profile has been updated with the latest AI analysis.',
                              status: 'success',
                              duration: 3000,
                              isClosable: true,
                            });
                          } catch (error) {
                            console.error('Error re-analyzing CV:', error);
                            
                            let errorMessage = 'There was an error analyzing your CV. Please try again.';
                            let errorTitle = 'Re-analysis failed';
                            
                            if (error instanceof Error) {
                              if (error.message.includes('corrupted') || error.message.includes('incomplete')) {
                                errorTitle = 'File appears corrupted';
                                errorMessage = 'Your CV file may be corrupted or incomplete. Please try uploading a fresh copy of your CV using the "Replace" button.';
                              } else if (error.message.includes('password')) {
                                errorTitle = 'Password-protected file';
                                errorMessage = 'Password-protected documents are not supported. Please upload an unprotected version of your CV.';
                              } else if (error.message.includes('API key') || error.message.includes('quota')) {
                                errorTitle = 'AI service error';
                                errorMessage = error.message;
                              }
                            }
                            
                            toast({
                              title: errorTitle,
                              description: errorMessage,
                              status: 'error',
                              duration: 5000,
                              isClosable: true,
                            });
                          } finally {
                            setIsParsing(false);
                            setParseProgress(0);
                          }
                        }}
                        isDisabled={isUploading || isParsing}
                        bg="white"
                        color="navy"
                        border="1px solid"
                        borderColor="line"
                        _hover={{ bg: "gray.50" }}
                        borderRadius="lg"
                      >
                        {isParsing ? 'Analyzing...' : 'Re-analyze with AI'}
                      </Button>
                      <Button
                        size="sm"
                        leftIcon={<FiUpload />}
                        onClick={() => {
                          console.log('Replace button clicked');
                          console.log('fileInputRef.current:', fileInputRef.current);
                          if (fileInputRef.current) {
                            console.log('Triggering file input click');
                            fileInputRef.current.click();
                          } else {
                            console.error('fileInputRef.current is null');
                          }
                        }}
                        isDisabled={isUploading || isParsing}
                        bg="white"
                        color="navy"
                        border="1px solid"
                        borderColor="line"
                        _hover={{ bg: "gray.50" }}
                        borderRadius="lg"
                      >
                        {isParsing ? 'Uploading...' : 'Replace'}
                      </Button>
                      <Button size="sm" variant="outline" leftIcon={<FiTrash2 />} onClick={onRemoveOpen} isDisabled={isUploading || isParsing} borderRadius="lg">
                        Remove
                      </Button>
                    </Flex>
                  </Flex>
                  
                  {/* Show parsing progress if active */}
                  {isParsing && (
                    <Box w="full">
                      <HStack justify="space-between" mb={2}>
                        <Text fontSize="sm" color="navy" fontWeight="500">
                          {parseProgress < 40 ? 'Uploading file...' :
                           parseProgress < 80 ? 'Analyzing CV with AI...' :
                           parseProgress < 100 ? 'Updating profile...' : 'Complete!'}
                        </Text>
                        <Text fontSize="sm" color="muted">{parseProgress}%</Text>
                      </HStack>
                      <Progress value={parseProgress} colorScheme="blackAlpha" size="sm" borderRadius="full" />
                    </Box>
                  )}
                </VStack>
              ) : (
                <Box
                  border="2px dashed"
                  borderColor={isDragging ? "black" : "gray.300"}
                  borderRadius="xl"
                  p={8}
                  textAlign="center"
                  bg={isDragging ? "gray.50" : "white"}
                  transition="all 0.2s"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  cursor="pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {isUploading || isParsing ? (
                    <VStack spacing={4}>
                      <Spinner size="lg" color="navy" />
                      <VStack spacing={2}>
                        <Text fontSize="lg" fontWeight="600" color="navy">
                          {isParsing ? 'Analyzing your CV...' : 'Uploading your CV...'}
                        </Text>
                        <Text fontSize="sm" color="muted">
                          {parseProgress < 40 ? 'Uploading file to server' :
                           parseProgress < 80 ? 'Extracting information with AI' :
                           parseProgress < 100 ? 'Updating your profile' : 'Complete!'}
                        </Text>
                        {isParsing && (
                          <Box w="200px">
                            <Progress value={parseProgress} colorScheme="blackAlpha" size="sm" borderRadius="full" />
                          </Box>
                        )}
                      </VStack>
                    </VStack>
                  ) : (
                    <VStack spacing={4}>
                      <Box
                        p={3}
                        bg="board"
                        borderRadius="full"
                      >
                        <FiUpload size={32} color="navy" />
                      </Box>
                      <VStack spacing={2}>
                        <Text fontSize="lg" fontWeight="600" color="navy">
                          Drop your CV here or click to browse
                        </Text>
                        <Text fontSize="sm" color="muted">
                          Supports PDF, DOC, DOCX (max 5MB)
                        </Text>
                        <HStack spacing={2} mt={2}>
                          <Box
                            px={3}
                            py={1}
                            bg="navy"
                            borderRadius="full"
                          >
                            <HStack spacing={1}>
                              <FiRefreshCw size={12} color="white" />
                              <Text fontSize="xs" color="white" fontWeight="500">
                                AI-Powered
                              </Text>
                            </HStack>
                          </Box>
                          <Text fontSize="xs" color="muted">
                            Automatically extracts and organizes your CV information
                          </Text>
                        </HStack>
                      </VStack>
                    </VStack>
                  )}
                </Box>
              )}
            </Box>
            {/* File input - always rendered so Replace button can access it */}
            <Input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileInputChange}
              display="none"
            />
          </Box>
        )}

        {/* Online CV Creation Section */}
        {isEditing && activeTab === 'create' && (
          <VStack spacing={6} align="stretch">
            {/* Summary Section */}
            <Box
              bg="white"
              borderRadius="xl"
              border="1px solid"
              borderColor="line"
              overflow="hidden"
            >
              <Box p={6} borderBottom="1px solid" borderColor="line">
                <Heading size="md" color="navy" fontWeight="600">Professional Summary</Heading>
              </Box>
              <Box p={6}>
                <Textarea
                  value={cvContent.summary || ''}
                  onChange={(e) => setCvContent({ ...cvContent, summary: e.target.value })}
                  placeholder="Write a brief summary of your professional background and key achievements..."
                  rows={4}
                  borderRadius="lg"
                  border="1px solid"
                  borderColor="line"
                  bg="white"
                  color="navy"
                  _placeholder={{ color: "gray.500" }}
                  _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                />
              </Box>
            </Box>

            {/* Experience Section */}
            <Box
              bg="white"
              borderRadius="xl"
              border="1px solid"
              borderColor="line"
              overflow="hidden"
            >
              <Box p={6} borderBottom="1px solid" borderColor="line">
                <HStack justify="space-between">
                  <Heading size="md" color="navy" fontWeight="600">Work Experience</Heading>
                  <Button 
                    leftIcon={<FiPlus />} 
                    size="sm" 
                    onClick={addExperience}
                    bg="navy"
                    color="white"
                    _hover={{ bg: "gray.800" }}
                    borderRadius="lg"
                  >
                    Add Experience
                  </Button>
                </HStack>
              </Box>
              <Box p={6}>
                <VStack spacing={4} align="stretch">
                  {cvContent.experience?.map((exp) => (
                    <Box key={exp.id} p={4} border="1px solid" borderColor="line" borderRadius="lg" bg="board">
                      <HStack justify="space-between" align="start">
                        <VStack align="start" spacing={1} flex={1}>
                          <Text fontWeight="600" fontSize="lg" color="navy">{exp.title}</Text>
                          <Text color="navy" fontWeight="500">{exp.company}</Text>
                          {exp.location && <Text fontSize="sm" color="muted">{exp.location}</Text>}
                          <Text fontSize="sm" color="muted">
                            {formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate || '')}
                          </Text>
                          <Text fontSize="sm" mt={2} color="navy">{exp.description}</Text>
                        </VStack>
                        <HStack>
                          <IconButton
                            aria-label="Edit experience"
                            icon={<FiEdit2 />}
                            size="sm"
                            onClick={() => editExperience(exp)}
                            bg="white"
                            border="1px solid"
                            borderColor="line"
                            _hover={{ bg: "gray.100" }}
                          />
                          <IconButton
                            aria-label="Delete experience"
                            icon={<FiTrash2 />}
                            size="sm"
                            onClick={() => deleteExperience(exp.id)}
                            bg="white"
                            border="1px solid"
                            borderColor="red.300"
                            color="red.500"
                            _hover={{ bg: "red.50" }}
                          />
                        </HStack>
                      </HStack>
                    </Box>
                  ))}
                  {(!cvContent.experience || cvContent.experience.length === 0) && (
                    <Center py={8}>
                      <Text color="muted">No work experience added yet</Text>
                    </Center>
                  )}
                </VStack>
              </Box>
            </Box>

            {/* Education Section */}
            <Box bg="white" border="1px solid" borderColor="line" borderRadius="lg" overflow="hidden">
              <Box p={6} borderBottom="1px solid" borderColor="line">
                <HStack justify="space-between">
                  <Heading size="md" color="navy">Education</Heading>
                  <Button 
                    leftIcon={<FiPlus />} 
                    size="sm" 
                    onClick={addEducation}
                    bg="navy"
                    color="white"
                    _hover={{ bg: "gray.800" }}
                    borderRadius="lg"
                  >
                    Add Education
                  </Button>
                </HStack>
              </Box>
              <Box p={6}>
                <VStack spacing={4} align="stretch">
                  {cvContent.education?.map((edu) => (
                    <Box key={edu.id} p={4} border="1px solid" borderColor="line" borderRadius="lg" bg="board">
                      <HStack justify="space-between" align="start">
                        <VStack align="start" spacing={1} flex={1}>
                          <Text fontWeight="600" fontSize="lg" color="navy">{edu.degree}</Text>
                          <Text color="navy" fontWeight="500">{edu.institution}</Text>
                          {edu.location && <Text fontSize="sm" color="muted">{edu.location}</Text>}
                          <Text fontSize="sm" color="muted">
                            {formatDate(edu.startDate)} - {edu.current ? 'Present' : formatDate(edu.endDate || '')}
                          </Text>
                          {edu.description && <Text fontSize="sm" mt={2} color="navy">{edu.description}</Text>}
                        </VStack>
                        <HStack>
                          <IconButton
                            aria-label="Edit education"
                            icon={<FiEdit2 />}
                            size="sm"
                            onClick={() => editEducation(edu)}
                            bg="white"
                            border="1px solid"
                            borderColor="line"
                            _hover={{ bg: "gray.100" }}
                          />
                          <IconButton
                            aria-label="Delete education"
                            icon={<FiTrash2 />}
                            size="sm"
                            onClick={() => deleteEducation(edu.id)}
                            bg="white"
                            border="1px solid"
                            borderColor="red.300"
                            color="red.500"
                            _hover={{ bg: "red.50" }}
                          />
                        </HStack>
                      </HStack>
                    </Box>
                  ))}
                  {(!cvContent.education || cvContent.education.length === 0) && (
                    <Center py={8}>
                      <Text color="muted">No education added yet</Text>
                    </Center>
                  )}
                </VStack>
              </Box>
            </Box>

            {/* Certifications Section */}
            <Box bg="white" border="1px solid" borderColor="line" borderRadius="lg" overflow="hidden">
              <Box p={6} borderBottom="1px solid" borderColor="line">
                <HStack justify="space-between">
                  <Heading size="md" color="navy">Certifications</Heading>
                  <Button 
                    leftIcon={<FiPlus />} 
                    size="sm" 
                    onClick={addCertification}
                    bg="navy"
                    color="white"
                    _hover={{ bg: "gray.800" }}
                    borderRadius="lg"
                  >
                    Add Certification
                  </Button>
                </HStack>
              </Box>
              <Box p={6}>
                <VStack spacing={4} align="stretch">
                  {cvContent.certifications?.map((cert) => (
                    <Box key={cert.id} p={4} border="1px solid" borderColor="line" borderRadius="lg" bg="board">
                      <HStack justify="space-between" align="start">
                        <VStack align="start" spacing={1} flex={1}>
                          <Text fontWeight="600" fontSize="lg" color="navy">{cert.name}</Text>
                          <Text color="navy" fontWeight="500">{cert.issuer}</Text>
                          <Text fontSize="sm" color="muted">
                            Issued: {formatDate(cert.date)}
                            {cert.expiryDate && ` • Expires: ${formatDate(cert.expiryDate)}`}
                          </Text>
                          {cert.credentialId && (
                            <Text fontSize="sm" color="muted">ID: {cert.credentialId}</Text>
                          )}
                          {cert.url && (
                            <Link href={cert.url} isExternal color="cardano" fontSize="sm">
                              View Credential <FiExternalLink style={{ display: 'inline' }} />
                            </Link>
                          )}
                        </VStack>
                        <HStack>
                          <IconButton
                            aria-label="Edit certification"
                            icon={<FiEdit2 />}
                            size="sm"
                            onClick={() => editCertification(cert)}
                            bg="white"
                            border="1px solid"
                            borderColor="line"
                            _hover={{ bg: "gray.100" }}
                          />
                          <IconButton
                            aria-label="Delete certification"
                            icon={<FiTrash2 />}
                            size="sm"
                            onClick={() => deleteCertification(cert.id)}
                            bg="white"
                            border="1px solid"
                            borderColor="red.300"
                            color="red.500"
                            _hover={{ bg: "red.50" }}
                          />
                        </HStack>
                      </HStack>
                    </Box>
                  ))}
                  {(!cvContent.certifications || cvContent.certifications.length === 0) && (
                    <Center py={8}>
                      <Text color="muted">No certifications added yet</Text>
                    </Center>
                  )}
                </VStack>
              </Box>
            </Box>

            {/* Save Button */}
            <Button
              leftIcon={<FiSave />}
              bg="navy"
              color="white"
              _hover={{ bg: "gray.800" }}
              size="lg"
              onClick={saveCVContent}
              borderRadius="lg"
            >
              Save CV Content
            </Button>
          </VStack>
        )}

        {/* Display Mode for Online CV */}
        {!isEditing && cvContent && (cvContent.summary || cvContent.experience?.length || cvContent.education?.length || cvContent.certifications?.length) && (
          <VStack spacing={6} align="stretch">
            {cvContent.summary && (
              <Box bg="white" border="1px solid" borderColor="line" borderRadius="lg" overflow="hidden">
                <Box p={6} borderBottom="1px solid" borderColor="line">
                  <Heading size="md" color="navy">Professional Summary</Heading>
                </Box>
                <Box p={6}>
                  <Text color="navy">{cvContent.summary}</Text>
                </Box>
              </Box>
            )}

            {cvContent.experience && cvContent.experience.length > 0 && (
              <Box bg="white" border="1px solid" borderColor="line" borderRadius="lg" overflow="hidden">
                <Box p={6} borderBottom="1px solid" borderColor="line">
                  <Heading size="md" color="navy">Work Experience</Heading>
                </Box>
                <Box p={6}>
                  <VStack spacing={4} align="stretch">
                    {cvContent.experience.map((exp) => (
                      <Box key={exp.id} p={4} border="1px solid" borderColor="line" borderRadius="lg" bg="board">
                        <VStack align="start" spacing={1}>
                          <Text fontWeight="600" fontSize="lg" color="navy">{exp.title}</Text>
                          <Text color="navy" fontWeight="500">{exp.company}</Text>
                          {exp.location && <Text fontSize="sm" color="muted">{exp.location}</Text>}
                          <Text fontSize="sm" color="muted">
                            {formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate || '')}
                          </Text>
                          <Text fontSize="sm" mt={2} color="navy">{exp.description}</Text>
                        </VStack>
                      </Box>
                    ))}
                  </VStack>
                </Box>
              </Box>
            )}

            {cvContent.education && cvContent.education.length > 0 && (
              <Box bg="white" border="1px solid" borderColor="line" borderRadius="lg" overflow="hidden">
                <Box p={6} borderBottom="1px solid" borderColor="line">
                  <Heading size="md" color="navy">Education</Heading>
                </Box>
                <Box p={6}>
                  <VStack spacing={4} align="stretch">
                    {cvContent.education.map((edu) => (
                      <Box key={edu.id} p={4} border="1px solid" borderColor="line" borderRadius="lg" bg="board">
                        <VStack align="start" spacing={1}>
                          <Text fontWeight="600" fontSize="lg" color="navy">{edu.degree}</Text>
                          <Text color="navy" fontWeight="500">{edu.institution}</Text>
                          {edu.location && <Text fontSize="sm" color="muted">{edu.location}</Text>}
                          <Text fontSize="sm" color="muted">
                            {formatDate(edu.startDate)} - {edu.current ? 'Present' : formatDate(edu.endDate || '')}
                          </Text>
                          {edu.description && <Text fontSize="sm" mt={2} color="navy">{edu.description}</Text>}
                        </VStack>
                      </Box>
                    ))}
                  </VStack>
                </Box>
              </Box>
            )}

            {cvContent.certifications && cvContent.certifications.length > 0 && (
              <Box bg="white" border="1px solid" borderColor="line" borderRadius="lg" overflow="hidden">
                <Box p={6} borderBottom="1px solid" borderColor="line">
                  <Heading size="md" color="navy">Certifications</Heading>
                </Box>
                <Box p={6}>
                  <VStack spacing={4} align="stretch">
                    {cvContent.certifications.map((cert) => (
                      <Box key={cert.id} p={4} border="1px solid" borderColor="line" borderRadius="lg" bg="board">
                        <VStack align="start" spacing={1}>
                          <Text fontWeight="600" fontSize="lg" color="navy">{cert.name}</Text>
                          <Text color="navy" fontWeight="500">{cert.issuer}</Text>
                          <Text fontSize="sm" color="muted">
                            Issued: {formatDate(cert.date)}
                            {cert.expiryDate && ` • Expires: ${formatDate(cert.expiryDate)}`}
                          </Text>
                          {cert.credentialId && (
                            <Text fontSize="sm" color="muted">ID: {cert.credentialId}</Text>
                          )}
                          {cert.url && (
                            <Link href={cert.url} isExternal color="cardano" fontSize="sm">
                              View Credential <FiExternalLink style={{ display: 'inline' }} />
                            </Link>
                          )}
                        </VStack>
                      </Box>
                    ))}
                  </VStack>
                </Box>
              </Box>
            )}
          </VStack>
        )}
      </VStack>

      {/* Experience Modal */}
      <Modal isOpen={isExpModalOpen} onClose={onExpModalClose} size="xl">
        <ModalOverlay />
        <ModalContent bg="white">
          <ModalHeader color="navy">
            {editingExp?.title ? 'Edit Experience' : 'Add Experience'}
          </ModalHeader>
          <ModalCloseButton color="navy" />
          <ModalBody>
            <VStack spacing={4}>
              <SimpleGrid columns={2} spacing={4} w="full">
                <FormControl isRequired>
                  <FormLabel color="navy">Job Title</FormLabel>
                  <Input
                    value={editingExp?.title || ''}
                    onChange={(e) => setEditingExp(prev => prev ? { ...prev, title: e.target.value } : null)}
                    placeholder="Software Engineer"
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _placeholder={{ color: "gray.500" }}
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel color="navy">Company</FormLabel>
                  <Input
                    value={editingExp?.company || ''}
                    onChange={(e) => setEditingExp(prev => prev ? { ...prev, company: e.target.value } : null)}
                    placeholder="Tech Corp"
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _placeholder={{ color: "gray.500" }}
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
              </SimpleGrid>
              
              <FormControl>
                <FormLabel color="navy">Location</FormLabel>
                <Input
                  value={editingExp?.location || ''}
                  onChange={(e) => setEditingExp(prev => prev ? { ...prev, location: e.target.value } : null)}
                  placeholder="San Francisco, CA"
                  bg="white"
                  border="1px solid"
                  borderColor="line"
                  color="navy"
                  _placeholder={{ color: "gray.500" }}
                  _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                />
              </FormControl>

              <SimpleGrid columns={2} spacing={4} w="full">
                <FormControl isRequired>
                  <FormLabel color="navy">Start Date</FormLabel>
                  <Input
                    type="date"
                    value={editingExp?.startDate || ''}
                    onChange={(e) => setEditingExp(prev => prev ? { ...prev, startDate: e.target.value } : null)}
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
                <FormControl isRequired={!editingExp?.current}>
                  <FormLabel color="navy">End Date</FormLabel>
                  <Input
                    type="date"
                    value={editingExp?.endDate || ''}
                    onChange={(e) => setEditingExp(prev => prev ? { ...prev, endDate: e.target.value } : null)}
                    isDisabled={editingExp?.current}
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <HStack>
                  <Switch
                    isChecked={editingExp?.current || false}
                    onChange={(e) => setEditingExp(prev => prev ? { ...prev, current: e.target.checked, endDate: e.target.checked ? '' : prev.endDate } : null)}
                    colorScheme="blackAlpha"
                  />
                  <Text color="navy">I currently work here</Text>
                </HStack>
              </FormControl>

              <FormControl isRequired>
                <FormLabel color="navy">Description</FormLabel>
                <Textarea
                  value={editingExp?.description || ''}
                  onChange={(e) => setEditingExp(prev => prev ? { ...prev, description: e.target.value } : null)}
                  placeholder="Describe your responsibilities and achievements..."
                  rows={4}
                  bg="white"
                  border="1px solid"
                  borderColor="line"
                  color="navy"
                  _placeholder={{ color: "gray.500" }}
                  _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button 
              variant="ghost" 
              mr={3} 
              onClick={onExpModalClose}
              color="muted"
              _hover={{ bg: "gray.100" }}
            >
              Cancel
            </Button>
            <Button 
              onClick={saveExperience}
              bg="navy"
              color="white"
              _hover={{ bg: "gray.800" }}
              borderRadius="lg"
            >
              Save
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Education Modal */}
      <Modal isOpen={isEduModalOpen} onClose={onEduModalClose} size="xl">
        <ModalOverlay />
        <ModalContent bg="white">
          <ModalHeader color="navy">
            {editingEdu?.degree ? 'Edit Education' : 'Add Education'}
          </ModalHeader>
          <ModalCloseButton color="navy" />
          <ModalBody>
            <VStack spacing={4}>
              <SimpleGrid columns={2} spacing={4} w="full">
                <FormControl isRequired>
                  <FormLabel color="navy">Degree</FormLabel>
                  <Input
                    value={editingEdu?.degree || ''}
                    onChange={(e) => setEditingEdu(prev => prev ? { ...prev, degree: e.target.value } : null)}
                    placeholder="Bachelor of Science in Computer Science"
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _placeholder={{ color: "gray.500" }}
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel color="navy">Institution</FormLabel>
                  <Input
                    value={editingEdu?.institution || ''}
                    onChange={(e) => setEditingEdu(prev => prev ? { ...prev, institution: e.target.value } : null)}
                    placeholder="University of Technology"
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _placeholder={{ color: "gray.500" }}
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
              </SimpleGrid>
              
              <FormControl>
                <FormLabel color="navy">Location</FormLabel>
                <Input
                  value={editingEdu?.location || ''}
                  onChange={(e) => setEditingEdu(prev => prev ? { ...prev, location: e.target.value } : null)}
                  placeholder="Boston, MA"
                  bg="white"
                  border="1px solid"
                  borderColor="line"
                  color="navy"
                  _placeholder={{ color: "gray.500" }}
                  _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                />
              </FormControl>

              <SimpleGrid columns={2} spacing={4} w="full">
                <FormControl isRequired>
                  <FormLabel color="navy">Start Date</FormLabel>
                  <Input
                    type="date"
                    value={editingEdu?.startDate || ''}
                    onChange={(e) => setEditingEdu(prev => prev ? { ...prev, startDate: e.target.value } : null)}
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
                <FormControl isRequired={!editingEdu?.current}>
                  <FormLabel color="navy">End Date</FormLabel>
                  <Input
                    type="date"
                    value={editingEdu?.endDate || ''}
                    onChange={(e) => setEditingEdu(prev => prev ? { ...prev, endDate: e.target.value } : null)}
                    isDisabled={editingEdu?.current}
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <HStack>
                  <Switch
                    isChecked={editingEdu?.current || false}
                    onChange={(e) => setEditingEdu(prev => prev ? { ...prev, current: e.target.checked, endDate: e.target.checked ? '' : prev.endDate } : null)}
                    colorScheme="blackAlpha"
                  />
                  <Text color="navy">I currently study here</Text>
                </HStack>
              </FormControl>

              <FormControl>
                <FormLabel color="navy">Description</FormLabel>
                <Textarea
                  value={editingEdu?.description || ''}
                  onChange={(e) => setEditingEdu(prev => prev ? { ...prev, description: e.target.value } : null)}
                  placeholder="Additional details about your education..."
                  rows={3}
                  bg="white"
                  border="1px solid"
                  borderColor="line"
                  color="navy"
                  _placeholder={{ color: "gray.500" }}
                  _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button 
              variant="ghost" 
              mr={3} 
              onClick={onEduModalClose}
              color="muted"
              _hover={{ bg: "gray.100" }}
            >
              Cancel
            </Button>
            <Button 
              onClick={saveEducation}
              bg="navy"
              color="white"
              _hover={{ bg: "gray.800" }}
              borderRadius="lg"
            >
              Save
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Certification Modal */}
      <Modal isOpen={isCertModalOpen} onClose={onCertModalClose} size="xl">
        <ModalOverlay />
        <ModalContent bg="white">
          <ModalHeader color="navy">
            {editingCert?.name ? 'Edit Certification' : 'Add Certification'}
          </ModalHeader>
          <ModalCloseButton color="navy" />
          <ModalBody>
            <VStack spacing={4}>
              <SimpleGrid columns={2} spacing={4} w="full">
                <FormControl isRequired>
                  <FormLabel color="navy">Certification Name</FormLabel>
                  <Input
                    value={editingCert?.name || ''}
                    onChange={(e) => setEditingCert(prev => prev ? { ...prev, name: e.target.value } : null)}
                    placeholder="AWS Certified Solutions Architect"
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _placeholder={{ color: "gray.500" }}
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel color="navy">Issuing Organization</FormLabel>
                  <Input
                    value={editingCert?.issuer || ''}
                    onChange={(e) => setEditingCert(prev => prev ? { ...prev, issuer: e.target.value } : null)}
                    placeholder="Amazon Web Services"
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _placeholder={{ color: "gray.500" }}
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
              </SimpleGrid>

              <SimpleGrid columns={2} spacing={4} w="full">
                <FormControl isRequired>
                  <FormLabel color="navy">Issue Date</FormLabel>
                  <Input
                    type="date"
                    value={editingCert?.date || ''}
                    onChange={(e) => setEditingCert(prev => prev ? { ...prev, date: e.target.value } : null)}
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel color="navy">Expiry Date</FormLabel>
                  <Input
                    type="date"
                    value={editingCert?.expiryDate || ''}
                    onChange={(e) => setEditingCert(prev => prev ? { ...prev, expiryDate: e.target.value } : null)}
                    bg="white"
                    border="1px solid"
                    borderColor="line"
                    color="navy"
                    _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                  />
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <FormLabel color="navy">Credential ID</FormLabel>
                <Input
                  value={editingCert?.credentialId || ''}
                  onChange={(e) => setEditingCert(prev => prev ? { ...prev, credentialId: e.target.value } : null)}
                  placeholder="ABC123XYZ"
                  bg="white"
                  border="1px solid"
                  borderColor="line"
                  color="navy"
                  _placeholder={{ color: "gray.500" }}
                  _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                />
              </FormControl>

              <FormControl>
                <FormLabel color="navy">Credential URL</FormLabel>
                <Input
                  value={editingCert?.url || ''}
                  onChange={(e) => setEditingCert(prev => prev ? { ...prev, url: e.target.value } : null)}
                  placeholder="https://www.credly.com/badges/..."
                  bg="white"
                  border="1px solid"
                  borderColor="line"
                  color="navy"
                  _placeholder={{ color: "gray.500" }}
                  _focus={{ borderColor: "black", boxShadow: "0 0 0 1px black" }}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button 
              variant="ghost" 
              mr={3} 
              onClick={onCertModalClose}
              color="muted"
              _hover={{ bg: "gray.100" }}
            >
              Cancel
            </Button>
            <Button 
              onClick={saveCertification}
              bg="navy"
              color="white"
              _hover={{ bg: "gray.800" }}
              borderRadius="lg"
            >
              Save
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <AlertDialog isOpen={isRemoveOpen} onClose={onRemoveClose} leastDestructiveRef={keepRef} isCentered>
        <AlertDialogOverlay>
          <AlertDialogContent mx={4} borderRadius="2xl">
            <AlertDialogHeader color="navy">Remove your CV?</AlertDialogHeader>
            <AlertDialogBody>This deletes the file and everything in your CV section for good. The rest of your profile stays.</AlertDialogBody>
            <AlertDialogFooter gap={3}>
              <Button ref={keepRef} variant="outline" onClick={onRemoveClose} isDisabled={isRemoving}>Keep it</Button>
              <Button onClick={removeCV} isLoading={isRemoving} loadingText="Removing">Remove</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
};

export default CVSection; 