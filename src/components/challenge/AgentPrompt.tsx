import React from 'react';
import { Box, Button, Flex, Heading, Link, Text, useClipboard } from '@chakra-ui/react';
import { REPO_URL } from '../../config/challenge';

/** One prompt to paste into a coding agent. `guide` is the file in the repo that holds the rules it follows. */
const AgentPrompt = ({ prompt, intro, needs, guide }: { prompt: string; intro: string; needs: string; guide: string }) => {
  const { onCopy, hasCopied } = useClipboard(prompt);
  return (
    <Box as="section" id="agent" scrollMarginTop="110px" mt={{ base: 14, md: 20 }}>
      <Heading as="h2" fontSize={{ base: '4xl', md: '6xl' }} mb={4}>Bring your AI</Heading>
      <Text fontSize="lg" color="muted" maxW="60ch" mb={8}>{intro}</Text>
      <Box bg="navy" color="white" borderRadius="2xl" p={{ base: 5, md: 8 }}>
        <Box as="pre" fontSize={{ base: '12.5px', md: '14px' }} lineHeight="1.7" whiteSpace="pre-wrap" sx={{ overflowWrap: 'anywhere' }} fontFamily="ui-monospace, Menlo, Consolas, monospace" mb={6}>{prompt}</Box>
        <Flex align="center" gap={5} flexWrap="wrap">
          <Button size="lg" bg="sun" color="navy" _hover={{ bg: 'white' }} onClick={onCopy}>{hasCopied ? 'Copied' : 'Copy the prompt'}</Button>
          <Text opacity={0.85} fontSize="sm">{needs}</Text>
        </Flex>
      </Box>
      <Text color="muted" mt={4}>Your agent follows <Link href={`${REPO_URL}/blob/main/${guide}`} isExternal textDecoration="underline">{guide}</Link>: the rules, the format, and what it mustn't do.</Text>
    </Box>
  );
};

export default AgentPrompt;
