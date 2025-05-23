import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Divider,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Input,
  Stack,
  Text,
  useToast,
  Link,
  Icon,
} from '@chakra-ui/react';
import { FiMail, FiLock, FiUserPlus, FiLogIn } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn, signInWithGoogle, currentUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // If user is already logged in, redirect to profile page
  if (currentUser) {
    return <Navigate to="/profile" />;
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      const { error } = await signIn(email, password);
      
      if (error) throw error;
      
      // Success message
      toast({
        title: 'Success',
        description: 'You have been logged in',
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Redirect to profile
      navigate('/profile');
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: 'Login failed',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setIsSubmitting(true);
      const { error } = await signInWithGoogle();
      
      if (error) throw error;
      
      // No need for success message or redirect here as the OAuth flow 
      // will handle the redirect back to your application
    } catch (error) {
      console.error('Google login error:', error);
      toast({
        title: 'Google login failed',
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
    <Box bg="background.secondary" py={10} minH="calc(100vh - 140px)">
      <Container maxW="md">
        <Box
          bg="white"
          p={8}
          borderRadius="lg"
          boxShadow="md"
          border="1px solid"
          borderColor="gray.100"
        >
          <Stack spacing={6}>
            <Stack spacing={2} align="center" textAlign="center">
              <Heading as="h1" size="lg">
                Log in to your account
              </Heading>
              <Text color="gray.600" fontSize="md">
                Welcome back! Please enter your details.
              </Text>
            </Stack>
            
            <form onSubmit={handleEmailLogin}>
              <Stack spacing={4}>
                <FormControl id="email" isRequired>
                  <FormLabel>Email</FormLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    size="md"
                  />
                </FormControl>
                
                <FormControl id="password" isRequired>
                  <FormLabel>Password</FormLabel>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    size="md"
                  />
                </FormControl>
                
                <Box textAlign="right">
                  <Link
                    as={RouterLink}
                    to="/auth/forgot-password"
                    fontSize="sm"
                    color="black"
                    fontWeight="medium"
                  >
                    Forgot password?
                  </Link>
                </Box>
                
                <Button
                  type="submit"
                  width="full"
                  colorScheme="blackAlpha"
                  bg="black"
                  color="white"
                  _hover={{ bg: "gray.800" }}
                  size="lg"
                  fontSize="md"
                  isLoading={isSubmitting}
                  loadingText="Logging in"
                  leftIcon={<FiLogIn />}
                >
                  Log in
                </Button>
              </Stack>
            </form>

            <Stack spacing={4}>
              <HStack>
                <Divider />
                <Text fontSize="sm" color="gray.500" whiteSpace="nowrap">
                  or continue with
                </Text>
                <Divider />
              </HStack>
              
              <Button
                width="full"
                variant="outline"
                leftIcon={<Icon as={FcGoogle} boxSize={5} />}
                onClick={handleGoogleLogin}
                isLoading={isSubmitting}
                loadingText="Connecting"
                borderColor="gray.300"
                size="lg"
              >
                Google
              </Button>
            </Stack>
            
            <HStack spacing={1} justify="center">
              <Text fontSize="md" color="gray.600">
                Don't have an account?
              </Text>
              <Link
                as={RouterLink}
                to="/auth/signup"
                fontSize="md"
                fontWeight="semibold"
                color="black"
                _hover={{ textDecoration: "underline" }}
              >
                Sign up
              </Link>
            </HStack>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

export default LoginPage; 