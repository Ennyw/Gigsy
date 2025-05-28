import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Heading,
  HStack,
  Stack,
  Text,
  useToast,
  Link,
  Icon,
  VStack,
  Image,
  Divider,
} from '@chakra-ui/react';
import { FcGoogle } from 'react-icons/fc';
import { FaDiscord } from 'react-icons/fa';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';

const SignupPage: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signInWithGoogle, signInWithDiscord, signInWithCardanoWallet, currentUser } = useAuth();
  const { installedWallets } = useWallet();
  const toast = useToast();

  // If user is already logged in, redirect to profile page
  if (currentUser) {
    return <Navigate to="/profile" />;
  }

  const handleGoogleSignup = async () => {
    try {
      setIsSubmitting(true);
      const { error } = await signInWithGoogle();
      
      if (error) throw error;
      
      // No need for success message or redirect here as the OAuth flow 
      // will handle the redirect back to your application
    } catch (error) {
      console.error('Google signup error:', error);
      toast({
        title: 'Google signup failed',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      setIsSubmitting(false);
    }
  };

  const handleDiscordSignup = async () => {
    try {
      setIsSubmitting(true);
      const { error } = await signInWithDiscord();
      
      if (error) throw error;
      
      // No need for success message or redirect here as the OAuth flow 
      // will handle the redirect back to your application
    } catch (error) {
      console.error('Discord signup error:', error);
      toast({
        title: 'Discord signup failed',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      setIsSubmitting(false);
    }
  };

  const handleCardanoSignup = async (walletName: string) => {
    try {
      setIsSubmitting(true);
      const { error } = await signInWithCardanoWallet(walletName);
      
      if (error) throw error;

      toast({
        title: 'Account created successfully',
        description: `Welcome to Gigsy! You're now signed in with ${walletName}`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      
    } catch (error) {
      console.error('Cardano signup error:', error);
      toast({
        title: 'Cardano wallet signup failed',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      setIsSubmitting(false);
    }
  };

  return (
    <Box bg="rgba(0, 0, 0, 0.02)" py={20} minH="calc(100vh - 140px)">
      <Container maxW="md">
        <Box
          bg="white"
          p={10}
          borderRadius="20px"
          boxShadow="0 10px 40px rgba(0, 0, 0, 0.1)"
          border="1px solid"
          borderColor="rgba(0, 0, 0, 0.05)"
        >
          <VStack spacing={8}>
            {/* Header */}
            <VStack spacing={3} textAlign="center">
              <Heading 
                as="h1" 
                fontSize="28px"
                fontWeight="700"
                color="black"
                letterSpacing="-0.5px"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                Create your account
              </Heading>
              <Text 
                color="rgba(0, 0, 0, 0.6)" 
                fontSize="16px"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                Join the community and start building
              </Text>
            </VStack>
            
            {/* Authentication Buttons */}
            <VStack spacing={4} w="full">
              {/* Social Auth */}
              <Button
                onClick={handleGoogleSignup}
                isLoading={isSubmitting}
                loadingText="Connecting..."
                w="full"
                h="52px"
                bg="white"
                border="1px solid"
                borderColor="rgba(0, 0, 0, 0.1)"
                borderRadius="12px"
                fontSize="16px"
                fontWeight="500"
                fontFamily="system-ui, -apple-system, sans-serif"
                color="black"
                leftIcon={<Icon as={FcGoogle} boxSize={6} />}
                _hover={{
                  bg: 'rgba(0, 0, 0, 0.02)',
                  borderColor: 'rgba(0, 0, 0, 0.2)',
                  transform: 'translateY(-1px)',
                }}
                _active={{
                  transform: 'translateY(0)',
                }}
                transition="all 0.2s ease"
              >
                Continue with Google
              </Button>
              
              <Button
                onClick={handleDiscordSignup}
                isLoading={isSubmitting}
                loadingText="Connecting..."
                w="full"
                h="52px"
                bg="#5865F2"
                color="white"
                borderRadius="12px"
                fontSize="16px"
                fontWeight="500"
                fontFamily="system-ui, -apple-system, sans-serif"
                leftIcon={<Icon as={FaDiscord} boxSize={6} />}
                _hover={{
                  bg: '#4752C4',
                  transform: 'translateY(-1px)',
                }}
                _active={{
                  transform: 'translateY(0)',
                }}
                transition="all 0.2s ease"
              >
                Continue with Discord
              </Button>

              {/* Cardano Wallets */}
              {installedWallets.length > 0 && (
                <>
                  <HStack w="full" my={2}>
                    <Divider />
                    <Text 
                      fontSize="14px" 
                      color="rgba(0, 0, 0, 0.5)" 
                      whiteSpace="nowrap"
                      fontFamily="system-ui, -apple-system, sans-serif"
                    >
                      or with your Cardano wallet
                    </Text>
                    <Divider />
                  </HStack>

                  {installedWallets.map((wallet) => (
                    <Button
                      key={wallet.name}
                      onClick={() => handleCardanoSignup(wallet.name)}
                      isLoading={isSubmitting}
                      loadingText="Connecting..."
                      w="full"
                      h="52px"
                      bg="white"
                      border="1px solid"
                      borderColor="rgba(0, 0, 0, 0.1)"
                      borderRadius="12px"
                      fontSize="16px"
                      fontWeight="500"
                      fontFamily="system-ui, -apple-system, sans-serif"
                      color="black"
                      leftIcon={<Image src={wallet.icon} boxSize={6} alt={wallet.displayName} />}
                      _hover={{
                        bg: 'rgba(0, 0, 0, 0.02)',
                        borderColor: 'rgba(0, 0, 0, 0.2)',
                        transform: 'translateY(-1px)',
                      }}
                      _active={{
                        transform: 'translateY(0)',
                      }}
                      transition="all 0.2s ease"
                    >
                      Continue with {wallet.displayName}
                    </Button>
                  ))}
                </>
              )}
            </VStack>
            
            {/* Footer */}
            <HStack spacing={1} justify="center" pt={4}>
              <Text 
                fontSize="15px" 
                color="rgba(0, 0, 0, 0.6)"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                Already have an account?
              </Text>
              <Link
                as={RouterLink}
                to="/auth/login"
                fontSize="15px"
                fontWeight="600"
                color="black"
                fontFamily="system-ui, -apple-system, sans-serif"
                _hover={{ textDecoration: "underline" }}
              >
                Sign in
              </Link>
            </HStack>
          </VStack>
        </Box>
      </Container>
    </Box>
  );
};

export default SignupPage; 