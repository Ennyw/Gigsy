import React from 'react';
import { Button, Container, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';

const NotFoundPage = () => (
  <Container maxW="1160px" px={{ base: 4, md: 6 }} py={{ base: 16, md: 24 }}>
    <Stack spacing={6} maxW="36rem">
      <Heading as="h1" fontSize={{ base: '4xl', md: '5xl' }} sx={{ fontStretch: '125%' }}>
        This page does not exist.
      </Heading>
      <Text fontSize="lg">
        The link may be old, or the post it pointed to was closed or removed.
      </Text>
      <HStack spacing={3}>
        <Button as={RouterLink} to="/challenges">See the challenges</Button>
        <Button as={RouterLink} to="/" variant="outline">Go to the home page</Button>
      </HStack>
    </Stack>
  </Container>
);

export default NotFoundPage;
