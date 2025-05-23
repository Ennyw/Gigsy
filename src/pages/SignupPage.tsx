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
import { FiUserPlus } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const SignupPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signUp, signInWithGoogle, currentUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // If user is already logged in, redirect to profile page
  if (currentUser) {
    return <Navigate to="/profile" />;
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!email || !password || !confirmPassword || !username) {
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
    
    if (password !== confirmPassword) {
      toast({
        title: 'Error',
        description: 'Passwords do not match',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      const { error } = await signUp(email, password);
      
      if (error) throw error;
      
      // Success message
      toast({
        title: 'Account created',
        description: 'Check your email to verify your account',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Redirect to login page
      navigate('/auth/login');
    } catch (error) {
      console.error('Signup error:', error);
      toast({
        title: 'Signup failed',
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
                Create an account
              </Heading>
              <Text color="gray.600" fontSize="md">
                Join the community and start building
              </Text>
            </Stack>
            
            <form onSubmit={handleSignup}>
              <Stack spacing={4}>
                <FormControl id="username" isRequired>
                  <FormLabel>Username</FormLabel>
                  <Input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    size="md"
                  />
                </FormControl>
                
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
                    placeholder="Create a password"
                    size="md"
                  />
                </FormControl>
                
                <FormControl id="confirmPassword" isRequired>
                  <FormLabel>Confirm Password</FormLabel>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    size="md"
                  />
                </FormControl>
                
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
                  loadingText="Creating account"
                  leftIcon={<FiUserPlus />}
                  mt={2}
                >
                  Sign up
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
                onClick={handleGoogleSignup}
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
                Already have an account?
              </Text>
              <Link
                as={RouterLink}
                to="/auth/login"
                fontSize="md"
                fontWeight="semibold"
                color="black"
                _hover={{ textDecoration: "underline" }}
              >
                Log in
              </Link>
            </HStack>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

export default SignupPage; 