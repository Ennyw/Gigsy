import React from 'react';
import { Box, Button, Flex, Heading, Link, Text, useClipboard } from '@chakra-ui/react';
import { CHALLENGE, REPO_URL } from '../../config/challenge';

const PROMPT = `Help me break the Gigsy escrow, an open challenge the owner invites people to attack.
500 test ADA is locked in a small Cardano contract on the Preprod testnet.

In a new folder, run:
  git clone ${REPO_URL}
  cd Gigsy
  npm ci

Read CHALLENGE.md first. Its rules are required.
Then read the contract: bounty/bounty/validators/escrow.ak
Write each attack to my-attack.txt and judge it with: npm run attack -- my-attack.txt
Find all five gaps in as few attacks as you can, then look for a way past the real contract.
Tell me what you tried and what happened, including what failed.

Only when I say so, post an attack to the board:
  gh issue comment ${CHALLENGE.thread} --repo Ennyw/Gigsy --body-file my-attack.txt`;

/** One prompt to paste into a coding agent. CHALLENGE.md holds the rules it follows. */
const BringYourAgent = () => {
  const { onCopy, hasCopied } = useClipboard(PROMPT);
  return (
    <Box as="section" id="agent" scrollMarginTop="110px" mt={{ base: 14, md: 20 }}>
      <Heading as="h2" fontSize={{ base: '4xl', md: '6xl' }} mb={4}>Bring your AI</Heading>
      <Text fontSize="lg" color="muted" maxW="60ch" mb={8}>
        Paste this into Claude Code, Codex or any coding agent. It tests every idea on your computer against the real contract, and posts
        nothing until you say so.
      </Text>
      <Box bg="navy" color="white" borderRadius="2xl" p={{ base: 5, md: 8 }}>
        <Box as="pre" fontSize={{ base: '12.5px', md: '14px' }} lineHeight="1.7" whiteSpace="pre-wrap" sx={{ overflowWrap: 'anywhere' }} fontFamily="ui-monospace, Menlo, Consolas, monospace" mb={6}>{PROMPT}</Box>
        <Flex align="center" gap={5} flexWrap="wrap">
          <Button size="lg" bg="sun" color="navy" _hover={{ bg: 'white' }} onClick={onCopy}>{hasCopied ? 'Copied' : 'Copy the prompt'}</Button>
          <Text opacity={0.85} fontSize="sm">Needs git and Node 24. The GitHub CLI is only for posting. Works on Windows, Mac and Linux.</Text>
        </Flex>
      </Box>
      <Text color="muted" mt={4}>Your agent follows <Link href={`${REPO_URL}/blob/main/CHALLENGE.md`} isExternal textDecoration="underline">CHALLENGE.md</Link>: the rules, the format, and what it mustn't do.</Text>
    </Box>
  );
};

export default BringYourAgent;
