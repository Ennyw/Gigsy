import React from 'react';
import { Box, Button, Container, Flex, Heading, Text, VStack, Image } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { FiArrowLeft, FiHome } from 'react-icons/fi';

const NotFoundPage = () => {
  return (
    <Container maxW="container.xl" py={24}>
      <Flex
        direction={{ base: 'column', md: 'row' }}
        align="center"
        justify="center"
        textAlign={{ base: 'center', md: 'left' }}
        gap={10}
      >
        <Box maxW={{ base: '100%', md: '50%' }} order={{ base: 2, md: 1 }}>
          <Heading
            as="h1"
            size="3xl"
            bgGradient="linear(to-r, brand.400, secondary.400)"
            bgClip="text"
            mb={4}
          >
            404
          </Heading>
          <Heading as="h2" size="xl" mb={6}>
            Page Not Found
          </Heading>
          <Text fontSize="lg" color="gray.600" mb={10}>
            Sorry, we couldn't find the page you're looking for. It might have been moved or
            doesn't exist.
          </Text>
          <VStack spacing={4} align={{ base: 'center', md: 'flex-start' }}>
            <Button
              as={RouterLink}
              to="/"
              colorScheme="brand"
              leftIcon={<FiHome />}
              size="lg"
              w={{ base: 'full', md: 'auto' }}
            >
              Back to Home
            </Button>
            <Button
              as={RouterLink}
              to="/jobs"
              variant="outline"
              leftIcon={<FiArrowLeft />}
              size="lg"
              w={{ base: 'full', md: 'auto' }}
            >
              Browse Bounties
            </Button>
          </VStack>
        </Box>

        <Flex
          align="center"
          justify="center"
          maxW={{ base: '80%', md: '40%' }}
          order={{ base: 1, md: 2 }}
          mb={{ base: 10, md: 0 }}
        >
          <Image
            src="https://images.unsplash.com/photo-1634942537034-2531766767d1?w=600"
            alt="Page not found"
            borderRadius="xl"
            shadow="2xl"
          />
        </Flex>
      </Flex>
    </Container>
  );
};

export default NotFoundPage; 