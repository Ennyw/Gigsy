import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Flex,
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  VStack,
  Text,
  Progress,
  HStack,
  Badge,
  Card,
  CardBody,
  Heading,
  Divider,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
} from '@chakra-ui/react';

interface ProfileSkeletonProps {
  message?: string;
  isCached?: boolean;
}

const ProfileSkeleton: React.FC<ProfileSkeletonProps> = ({ message, isCached = false }) => {
  const [loadingPhase, setLoadingPhase] = useState(0);
  const [progressValue, setProgressValue] = useState(0);
  const [dots, setDots] = useState('');
  const animationComplete = useRef(false);
  const phaseIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const loadingMessages = isCached ? [
    'Loading cached profile',
    'Preparing your dashboard',
    'Almost there'
  ] : [
    'Connecting to blockchain',
    'Fetching profile data',
    'Preparing your Gigsy experience',
    'Almost there'
  ];

  // Create animated dots
  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots(prev => prev.length < 3 ? prev + '.' : '');
    }, 400);
    return () => clearInterval(dotsInterval);
  }, []);

  // Progress through loading phases only once
  useEffect(() => {
    // Don't restart the animation if it's already completed a full cycle
    if (animationComplete.current) return;

    let currentPhase = 0;
    const phaseTime = isCached ? 1000 : 3000;
    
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
    }, phaseTime);
    
    return () => {
      if (phaseIntervalRef.current) {
        clearInterval(phaseIntervalRef.current);
      }
    };
  }, [loadingMessages.length, isCached]);

  // Animated progress bar
  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgressValue(prev => {
        // Calculate target based on current phase
        const targetValue = ((loadingPhase + 1) / loadingMessages.length) * 100;
        
        // Smoother animation with exponential approach
        const remaining = targetValue - prev;
        const step = Math.max(0.5, remaining * (isCached ? 0.2 : 0.1));
        
        if (Math.abs(remaining) < 0.5) return targetValue;
        return prev + step;
      });
    }, 50);
    
    return () => clearInterval(progressInterval);
  }, [loadingPhase, loadingMessages.length, isCached]);

  const colorScheme = isCached ? "blue" : "purple";

  return (
    <Container maxW="container.lg" py={8}>
      {/* Loading message */}
      <Box 
        position="relative" 
        bg="whiteAlpha.900" 
        borderRadius="md" 
        p={4} 
        maxW="500px" 
        mx="auto" 
        boxShadow="md" 
        borderWidth="1px"
        mb={8}
      >
        <HStack mb={2} justify="space-between">
          <Text fontWeight="bold" color={`${colorScheme}.600`}>
            {loadingMessages[loadingPhase]}
            <Text as="span" ml={1}>
              {dots}
            </Text>
          </Text>
          <Badge colorScheme={colorScheme} variant="subtle">
            Phase {loadingPhase + 1}/{loadingMessages.length}
          </Badge>
        </HStack>
        <Progress 
          value={progressValue} 
          colorScheme={colorScheme}
          hasStripe
          isAnimated
          height="4px"
          borderRadius="full"
        />
        <Text fontSize="sm" mt={3} color="gray.600">
          {message || (isCached ? "Loading from local cache..." : "Please wait while we load your personalized profile...")}
        </Text>
      </Box>

      {/* Profile Card */}
      <Card 
        bg="white" 
        boxShadow="md" 
        borderRadius="xl" 
        overflow="hidden"
        p={0}
        mb={8}
      >
        {/* Banner Image Skeleton */}
        <Skeleton height="160px" width="100%" />
        
        {/* Profile Information Section */}
        <Box px={6} pb={6}>
          {/* Avatar positioned overlapping the banner */}
          <Flex 
            position="relative" 
            mt="-60px" 
            mb="4"
            direction={{ base: 'column', md: 'row' }}
            align={{ base: 'center', md: 'flex-end' }}
          >
            <Box position="relative">
              <SkeletonCircle 
                size="120px" 
                startColor="purple.100" 
                endColor="blue.300"
                border="4px solid white"
                boxShadow="md"
              />
            </Box>

            <Box ml={{ md: 6 }} mt={{ base: 4, md: 0 }} flex="1">
              <Flex 
                justify={{ base: 'center', md: 'space-between' }} 
                align="center"
                direction={{ base: 'column', md: 'row' }}
              >
                <VStack align={{ base: 'center', md: 'start' }} spacing={1}>
                  <Skeleton height="38px" width="180px" />
                  <Skeleton height="20px" width="150px" />
                </VStack>

                <Skeleton height="36px" width="120px" mt={{ base: 4, md: 0 }} />
              </Flex>
            </Box>
          </Flex>

          <Box mt={8}>
            <VStack align="start" spacing={8} divider={<Divider borderColor="gray.200" />} width="100%">
              {/* About section skeleton */}
              <Box width="100%">
                <Skeleton height="24px" width="80px" mb={4} />
                <SkeletonText mt={2} noOfLines={4} spacing={4} skeletonHeight="4" />
              </Box>
              
              {/* Skills section skeleton */}
              <Box width="100%">
                <Skeleton height="24px" width="80px" mb={4} />
                <Flex gap={2} flexWrap="wrap">
                  {[1, 2, 3, 4].map(i => (
                    <Skeleton key={i} height="28px" width="80px" borderRadius="full" />
                  ))}
                </Flex>
              </Box>
            </VStack>
          </Box>
        </Box>
      </Card>
            
      {/* Activity Tabs Skeleton */}
      <Card bg="white" boxShadow="md" borderRadius="xl">
        <CardBody>
          <Tabs colorScheme="gray">
            <TabList>
              <Tab><Skeleton height="20px" width="100px" /></Tab>
              <Tab><Skeleton height="20px" width="100px" /></Tab>
              <Tab><Skeleton height="20px" width="100px" /></Tab>
            </TabList>
            
            <TabPanels>
              <TabPanel>
                <Box py={4} textAlign="center">
                  <Skeleton height="20px" width="250px" mx="auto" />
                  <Skeleton height="36px" width="150px" mx="auto" mt={4} />
                </Box>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </CardBody>
      </Card>
    </Container>
  );
};

export default ProfileSkeleton; 