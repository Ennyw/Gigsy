import React, { useEffect } from 'react';
import { Box, Button, Code, Container, Flex, Heading, Link, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import AgentPrompt from '../components/challenge/AgentPrompt';
import { CHEAPER, REPO_URL } from '../config/challenge';
import { useCheaper } from '../utils/cheaperBoard';

const TODAY = CHEAPER.today, SIZE = 1193 * 44; // lovelace: what its bytes cost, and the rest is running it
const ada = (lovelace: number) => `${(lovelace / 1e6).toFixed(4)} ₳`;
const less = (lovelace: number) => `${((1 - lovelace / TODAY) * 100).toFixed(1)}%`;

const PROMPT = `Help me make the Gigsy escrow cheaper, an open challenge on GitHub.
It's a small Cardano contract in Aiken. Today it adds ${ada(TODAY)} to the fee of every award.
Most of that is its size, so smaller compiled code helps most.

In a new folder, run:
  git clone ${REPO_URL}
  cd Gigsy
  npm ci
  cp -r bounty/bounty my-escrow

Read CHEAPER.md first. Its rules are required.
Edit only my-escrow/validators/escrow.ak. After each change, run:
  aiken build my-escrow
  npm run cheaper -- my-escrow/plutus.json
Keep every safety check. A cheaper contract that isn't safe doesn't count.
Tell me each result and what you changed, including what failed.

Only when I say so, post my entry:
  gh issue comment ${CHEAPER.thread || '<thread>'} --repo Ennyw/Gigsy --body-file my-entry.txt`;

const Bar = ({ label, value, parts }: { label: React.ReactNode; value: number; parts: { n: number; bg: string; says?: string }[] }) => (
  <Box>
    <Flex justify="space-between" align="baseline" gap={4} mb={2}>
      <Text fontWeight={600}>{label}</Text>
      <Text fontFamily="heading" fontWeight={900} fontSize={{ base: 'xl', md: '3xl' }} color="navy" whiteSpace="nowrap">{ada(value)}</Text>
    </Flex>
    <Flex h={{ base: '44px', md: '56px' }} w={`${(value / TODAY) * 100}%`} borderRadius="xl" overflow="hidden">
      {parts.map((p) => (
        <Flex key={p.bg} w={`${(p.n / value) * 100}%`} bg={p.bg} color={p.bg === 'cardano' ? 'white' : 'navy'} align="center" px={{ base: 3, md: 4 }} fontWeight={600} fontSize={{ base: 'sm', md: 'md' }} whiteSpace="nowrap" overflow="hidden">{p.says}</Flex>
      ))}
    </Flex>
  </Box>
);

const STEPS = [
  { title: 'Change it', body: 'Copy the contract and rewrite it to be smaller or quicker. Aiken, or anything that compiles to Plutus V3.', bg: 'mint' },
  { title: 'Check it', body: 'One command on your own computer tells you if it is still safe, and what it costs.', bg: 'sun' },
  { title: 'Post it', body: 'Paste it on GitHub. A bot judges it again in a minute or two and puts you on the board.', bg: 'sky' },
];

const MakeItCheaperPage = () => {
  const board = useCheaper();
  const open = !!CHEAPER.thread, thread = `${REPO_URL}/issues/${CHEAPER.thread}`;
  const record = board?.records[board.records.length - 1];
  useEffect(() => { document.title = 'Make it cheaper | Gigsy'; return () => { document.title = 'Gigsy'; }; }, []);
  useEffect(() => { if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, []);

  return (
    <Box pb={24} overflowX="hidden">
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 14 }}>
        <Heading as="h1" fontSize={{ base: '4xl', md: '7xl' }} mb={4}>Make it cheaper</Heading>
        <Text fontSize={{ base: 'lg', md: 'xl' }} color="muted" maxW="58ch" mb={{ base: 8, md: 10 }}>
          Every time a bounty is awarded, our escrow contract adds a little to the fee. Shrink that number, and keep the contract just as safe.
        </Text>

        <Stack spacing={6} bg="white" borderRadius="2xl" p={{ base: 5, md: 8 }} mb={{ base: 8, md: 10 }}>
          <Bar label="Today's contract" value={TODAY} parts={[{ n: SIZE, bg: 'cardano', says: 'Size' }, { n: TODAY - SIZE, bg: 'sky', says: 'Time' }]} />
          {record ? (
            <Bar label={<Flex as="span" align="center" gap={3}><Box as="img" src={`https://github.com/${record.login}.png?size=64`} alt="" w="32px" h="32px" borderRadius="full" bg="line" /><Link href={record.url} isExternal>♛ {record.login}</Link></Flex>} value={record.award} parts={[{ n: record.award, bg: 'sun', says: `${less(record.award)} cheaper` }]} />
          ) : (
            <Text color="muted">{open ? "Nobody has beaten it yet. The first safe contract that does takes the record." : 'This challenge opens soon.'}</Text>
          )}
        </Stack>

        <SimpleGrid as="ol" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={{ base: 4, md: 6 }} mb={6}>
          {STEPS.map((s, i) => (
            <Box as="li" key={s.title} bg={s.bg} borderRadius="2xl" p={{ base: 5, md: 7 }}>
              <Text fontFamily="heading" fontWeight={900} fontSize="4xl" lineHeight="1" mb={3}>{i + 1}</Text>
              <Heading as="h2" fontSize="2xl" color="navy" mb={2}>{s.title}</Heading>
              <Text lineHeight="1.5">{s.body}</Text>
            </Box>
          ))}
        </SimpleGrid>
        <Flex gap={3} flexWrap="wrap">
          <Button as="a" href="#agent" size="lg">Get your AI to do it</Button>
          <Button as="a" href={`${REPO_URL}/blob/main/CHEAPER.md`} target="_blank" rel="noreferrer" size="lg" variant="outline">Do it by hand</Button>
          {open && <Button as="a" href={thread} target="_blank" rel="noreferrer" size="lg" variant="outline">Post an entry</Button>}
        </Flex>

        <AgentPrompt
          prompt={PROMPT}
          intro="Paste this into Claude Code, Codex or any coding agent. It rewrites the contract, checks that every version is still safe, and posts nothing until you say so."
          needs="Needs git, Node 24 and Aiken 1.1.24. The GitHub CLI is only for posting."
          guide="CHEAPER.md"
        />

        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }} mt={{ base: 14, md: 20 }} alignItems="start">
          <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }}>
            <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} mb={4}>Leaderboard</Heading>
            {board?.entries.length ? (
              <Stack as="ol" listStyleType="none" spacing={0}>
                {board.entries.slice(0, 10).map((e, i) => (
                  <Flex as="li" key={e.login} align="center" gap={4} py={2.5} borderTop={i ? '1px solid' : undefined} borderColor="line">
                    <Text fontFamily="heading" fontWeight={900} w="1.6em">{i ? i + 1 : '♛'}</Text>
                    <Box as="img" src={`https://github.com/${e.login}.png?size=56`} alt="" w="28px" h="28px" borderRadius="full" bg="line" />
                    <Link href={e.url} isExternal flex="1" minW={0} noOfLines={1}>{e.login}</Link>
                    <Text fontWeight={600} whiteSpace="nowrap">{ada(e.award)}</Text>
                    <Text color="muted" fontSize="sm" w="4em" textAlign="right">{less(e.award)}</Text>
                  </Flex>
                ))}
              </Stack>
            ) : <Text color="muted">Nobody is on it yet, so first place is free.</Text>}
          </Box>
          <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }}>
            <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} mb={4}>How it's judged</Heading>
            <Stack as="ul" pl={5} spacing={3} lineHeight="1.55">
              <li><b>Safe first.</b> It has to give the same answer as today's contract to more than 250 transactions, including every attack you can build in <Link as={RouterLink} to="/try-to-break-it" textDecoration="underline">the other challenge</Link>. One wrong answer and it doesn't score.</li>
              <li><b>Then cheap.</b> The score is what it adds to the fee of an award. Refunds can't cost more than they do now.</li>
              <li><b>Beat the record by 1%</b> or more to take the crown. Everyone keeps their best score on the board.</li>
              <li>Only the compiled contract is judged, so run <Code>npm run cheaper</Code> as often as you like before you post.</li>
              <li>Passing isn't a security audit. Please don't use an entry with real ADA. There's no money prize.</li>
            </Stack>
          </Box>
        </SimpleGrid>
      </Container>
    </Box>
  );
};

export default MakeItCheaperPage;
