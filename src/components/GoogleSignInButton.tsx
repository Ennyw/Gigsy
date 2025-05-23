import React from 'react';
import { Button, Icon, Text, HStack, useToast } from '@chakra-ui/react';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface GoogleSignInButtonProps {
  onSuccess?: () => void;
  redirectTo?: string;
  text?: string;
  variant?: string;
  size?: string;
  width?: string;
}

const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onSuccess,
  redirectTo = '/profile',
  text = 'Sign in with Google',
  variant = 'outline',
  size = 'md',
  width = 'full',
}) => {
  const { signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSignIn = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        toast({
          title: 'Signed in successfully',
          description: `Welcome ${user.displayName || 'to Gigsy'}!`,
          status: 'success',
          duration: 5000,
          isClosable: true,
          position: 'top-right',
        });
        if (onSuccess) {
          onSuccess();
        } else if (redirectTo) {
          navigate(redirectTo);
        }
      }
    } catch (error) {
      console.error('Error signing in with Google:', error);
      toast({
        title: 'Authentication failed',
        description: 'Could not sign in with Google. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    }
  };

  return (
    <Button
      variant={variant}
      onClick={handleSignIn}
      w={width}
      size={size}
      borderRadius="md"
      boxShadow="sm"
      _hover={{ transform: 'translateY(-1px)', boxShadow: 'md' }}
      transition="all 0.2s"
    >
      <HStack spacing={2}>
        <Icon as={FcGoogle} boxSize={5} />
        <Text>{text}</Text>
      </HStack>
    </Button>
  );
};

export default GoogleSignInButton; 