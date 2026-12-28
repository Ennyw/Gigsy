import React, { useEffect, useState } from 'react';
import { Box, Button, Flex, Heading, Link, SimpleGrid, Text, useClipboard, type TextProps } from '@chakra-ui/react';
import { REPO_URL } from '../../config/challenge';

/** Sets the tab's title, and goes to the section a link asked for once the page is there. */
export const useChallengePage = (title: string) => {
  useEffect(() => { document.title = `${title} | Gigsy`; return () => { document.title = 'Gigsy'; }; }, [title]);
  useEffect(() => { if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, []);
};

/** Said near the top of every challenge page, so nobody thinks they're competing for money. */
export const NoRealMoney = (props: TextProps) => (
  <Text display="inline-block" bg="blush" color="navy" fontWeight={600} borderRadius="2xl" px={5} py={3} {...props}>
    Just for fun. This runs on Preprod, Cardano's test network, so there's no real money to win.
  </Text>
);

export const Panel = ({ title, children, bg = 'white' }: { title: string; children: React.ReactNode; bg?: string }) => (
  <Box bg={bg} borderRadius="2xl" p={{ base: 6, md: 8 }}>
    <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} mb={4}>{title}</Heading>
    {children}
  </Box>
);

export const Face = ({ login, size = 28 }: { login: string; size?: number }) => (
  <Box as="img" src={`https://github.com/${login}.png?size=${size * 2}`} alt="" w={`${size}px`} h={`${size}px`} borderRadius="full" bg="line" flex="0 0 auto" />
);

export const Steps = ({ steps }: { steps: { title: string; body: React.ReactNode }[] }) => (
  <SimpleGrid as="ol" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={{ base: 4, md: 6 }}>
    {steps.map((s, i) => (
      <Box as="li" key={s.title} bg={['mint', 'sun', 'sky'][i]} borderRadius="2xl" p={{ base: 5, md: 7 }}>
        <Text fontFamily="heading" fontWeight={900} fontSize="4xl" lineHeight="1" mb={3}>{i + 1}</Text>
        <Heading as="h2" fontSize="2xl" color="navy" mb={2}>{s.title}</Heading>
        <Text lineHeight="1.5">{s.body}</Text>
      </Box>
    ))}
  </SimpleGrid>
);

/** How to begin: a prompt for an AI agent, or the commands to do it yourself. */
export const StartHere = ({ prompt, commands, needs, guide, dark }: { prompt: string; commands: string; needs: string; guide: string; dark?: boolean }) => {
  const [mine, setMine] = useState(false);
  const text = mine ? commands : prompt;
  const { onCopy, hasCopied, setValue } = useClipboard(text);
  const tab = (on: boolean) => (dark ? on ? { bg: 'white', color: 'navy', _hover: { bg: 'white' } } : { bg: 'transparent', color: 'white', borderColor: 'whiteAlpha.600', _hover: { borderColor: 'white', bg: 'whiteAlpha.200' } } : {});
  useEffect(() => setValue(text), [text, setValue]);
  return (
    <Box as="section" id="start" scrollMarginTop="190px" mt={{ base: 14, md: 20 }}>
      <Heading as="h2" fontSize={{ base: '4xl', md: '6xl' }} mb={6} color={dark ? 'white' : undefined}>Start here</Heading>
      <Flex gap={3} mb={5} flexWrap="wrap" role="group" aria-label="How you want to work">
        <Button size="lg" variant={mine ? 'outline' : 'solid'} aria-pressed={!mine} {...tab(!mine)} onClick={() => setMine(false)}>Bring your AI</Button>
        <Button size="lg" variant={mine ? 'solid' : 'outline'} aria-pressed={mine} {...tab(mine)} onClick={() => setMine(true)}>Do it yourself</Button>
      </Flex>
      <Box bg={dark ? '#14286A' : 'navy'} color="white" borderRadius="2xl" p={{ base: 5, md: 8 }}>
        <Text mb={5} maxW="62ch" opacity={0.9}>{mine ? 'Run these wherever you keep your projects.' : 'Paste this into Claude Code, Codex or any coding agent. It sets everything up, tests its ideas on your computer, and posts nothing until you say so.'}</Text>
        <Box as="pre" fontSize={{ base: '12.5px', md: '14px' }} lineHeight="1.7" whiteSpace="pre-wrap" sx={{ overflowWrap: 'anywhere' }} fontFamily="ui-monospace, Menlo, Consolas, monospace" mb={6}>{text}</Box>
        <Flex align="center" gap={5} flexWrap="wrap">
          <Button size="lg" bg="sun" color="navy" _hover={{ bg: 'white' }} onClick={onCopy}>{hasCopied ? 'Copied' : mine ? 'Copy the commands' : 'Copy the prompt'}</Button>
          <Text opacity={0.85} fontSize="sm">{needs}</Text>
        </Flex>
      </Box>
      <Text color={dark ? 'whiteAlpha.900' : 'muted'} mt={4}>The full guide is <Link href={`${REPO_URL}/blob/main/${guide}`} isExternal color={dark ? 'white' : undefined} textDecoration="underline">{guide}</Link>.</Text>
    </Box>
  );
};

/** The big yellow button. */
export const TakeIt = (props: React.ComponentProps<typeof Button>) => <Button size="lg" bg="sun" color="navy" _hover={{ bg: 'white' }} {...props} />;
