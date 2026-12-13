import React, { useEffect, useState } from 'react';
import { Box, Container, Heading, Spinner, Text, VStack } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { takeNext } from '../utils/afterSignIn';
import supabase from '../supabase/supabaseConfig';

const AuthCallbackPage: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Get the URL hash and extract parameters
        const hash = window.location.hash;
        
        if (hash) {
          // Process the callback for hash-based redirects
          const { data, error } = await supabase.auth.getSession();
          
          if (error) throw error;
          
          if (data?.session) {
            // Success, navigate to profile
            navigate(takeNext(), { replace: true });
          }
        } else {
          // Process the callback for code-based redirects
          const { data, error } = await supabase.auth.getSession();
          
          if (error) throw error;
          
          if (data?.session) {
            // Success, navigate to profile
            navigate(takeNext(), { replace: true });
          } else {
            // No session found but no error either, probably still processing
            setTimeout(() => {
              navigate('/auth/login');
            }, 2000);
          }
        }
      } catch (err) {
        console.error('Error during auth callback:', err);
        setError(err instanceof Error ? err.message : 'An unexpected error occurred');
        
        // Redirect to login after showing error
        setTimeout(() => {
          navigate('/auth/login');
        }, 3000);
      }
    };

    handleAuthCallback();
  }, [navigate]);

  return (
    <Box bg="background.secondary" py={16} minH="calc(100vh - 140px)">
      <Container maxW="md" textAlign="center">
        <VStack spacing={6}>
          {error ? (
            <>
              <Heading size="lg" color="red.500">Authentication Error</Heading>
              <Text>{error}</Text>
              <Text>Redirecting to login page...</Text>
            </>
          ) : (
            <>
              <Heading size="lg">Completing Authentication</Heading>
              <Spinner size="xl" color="black" thickness="4px" />
              <Text>Please wait while we log you in...</Text>
            </>
          )}
        </VStack>
      </Container>
    </Box>
  );
};

export default AuthCallbackPage; 