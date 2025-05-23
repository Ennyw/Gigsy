import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Box, Text, Flex, Progress, Image } from '@chakra-ui/react';

const ProfileLoadingStatus = () => {
  const { currentUser, userProfile, loading, profileLoading } = useAuth();
  const [loadingPhase, setLoadingPhase] = useState(0);
  const [dots, setDots] = useState('');
  const animationComplete = useRef(false);
  const phaseIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const loadingMessages = [
    'Connecting to blockchain',
    'Fetching profile data',
    'Preparing your Gigsy experience',
    'Almost there'
  ];

  // Create animated dots
  useEffect(() => {
    if (profileLoading || loading) {
      const dotsInterval = setInterval(() => {
        setDots(prev => prev.length < 3 ? prev + '.' : '');
      }, 400);
      return () => clearInterval(dotsInterval);
    }
  }, [profileLoading, loading]);

  // Progress through loading phases only once
  useEffect(() => {
    // Reset animation state if we start loading again
    if (!profileLoading && !loading) {
      return;
    }

    // Don't restart the animation if it's already completed a full cycle
    if (animationComplete.current) return;

    let currentPhase = 0;
    phaseIntervalRef.current = setInterval(() => {
      if (currentPhase < loadingMessages.length - 1) {
        currentPhase += 1;
        setLoadingPhase(currentPhase);
      } else {
        // Final phase reached, mark animation as complete
        animationComplete.current = true;
        if (phaseIntervalRef.current) {
          clearInterval(phaseIntervalRef.current);
        }
      }
    }, 3000); // Slightly slower transitions
    
    return () => {
      if (phaseIntervalRef.current) {
        clearInterval(phaseIntervalRef.current);
      }
    };
  }, [profileLoading, loading, loadingMessages.length]);

  // Reset animation state when loading actually finishes
  useEffect(() => {
    if (!profileLoading && !loading) {
      // Reset for next loading cycle
      setLoadingPhase(0);
      animationComplete.current = false;
    }
  }, [profileLoading, loading]);

  const getStatusMessage = () => {
    if (loading) return 'Initializing';
    
    if (!currentUser) return 'Not signed in';
    
    if (profileLoading) {
      return loadingMessages[loadingPhase];
    }
    
    if (userProfile) return userProfile.username || 'Welcome back!';
    
    return 'Profile ready';
  };

  // Only render anything if we have a user
  if (!currentUser && !loading) return null;

  return (
    <Box minW="180px">
      {(loading || profileLoading) ? (
        <Box>
          <Flex mb={1}>
            <Text fontSize="xs" fontWeight="500" color="gray.700">
              {getStatusMessage()}
            </Text>
            <Text fontSize="xs" fontWeight="500" color="gray.700" minW="18px" textAlign="left">
              {dots}
            </Text>
          </Flex>
          <Progress 
            size="xs" 
            value={(loadingPhase + 1) * 25} 
            colorScheme="blackAlpha" 
            borderRadius="full" 
            bg="gray.100"
          />
        </Box>
      ) : (
        <Flex align="center" gap={2}>
          {userProfile?.avatar_url && (
            <Image 
              src={userProfile.avatar_url} 
              alt="Profile" 
              boxSize="24px"
              borderRadius="full"
              objectFit="cover"
            />
          )}
          <Text fontSize="sm" fontWeight="500">
            {getStatusMessage()}
          </Text>
        </Flex>
      )}
    </Box>
  );
};

export default ProfileLoadingStatus;