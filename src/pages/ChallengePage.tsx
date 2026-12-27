import React, { useState } from 'react';
import { Box, Button, Center, Container, Flex, FormControl, FormLabel, Grid, Heading, Input, Link, Spinner, Stack, Text } from '@chakra-ui/react';
import { Link as To, useParams } from 'react-router-dom';
import { Face, useChallengePage } from '../components/challenge/parts';
import { COLOUR, NetTag, upForGrabs, YourOwnRisk } from '../components/challenge/community';
import { REPO_URL } from '../config/challenge';
import { dayOf, useCommunity, useDetails, type Community, type Details } from '../utils/community';
import { explorer, hasEnded, safeLink } from '../utils/communityForm';

const Words = ({ title, children }: { title: string; children: string }) => (
  <Box><Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} color="navy" mb={3}>{title}</Heading><Text fontSize="lg" lineHeight="1.6" whiteSpace="pre-wrap" sx={{ overflowWrap: 'anywhere' }} maxW="62ch">{children}</Text></Box>
);

/** Writes the comment that enters someone, and opens the place to paste it. */
const EnterHere = ({ c }: { c: Community }) => {
  const [proof, setProof] = useState(''), [said, setSaid] = useState('');
  const thread = `${REPO_URL}/issues/${c.n}`;
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = proof.trim();
    if (!safeLink(p) && !/^[0-9a-f]{64}$/i.test(p)) { setSaid('Use a full link that starts with https://, or a transaction hash.'); return; }
    window.open(`${thread}#new_comment_field`, '_blank', 'noopener');
    try { await navigator.clipboard.writeText(`/enter ${p}`); setSaid('Copied. Paste it as a comment on GitHub, and a bot adds you here.'); } catch { setSaid(`Comment this on GitHub: /enter ${p}`); }
  };
  return (
    <Box bg="navy" color="white" borderRadius="2xl" p={{ base: 6, md: 8 }} position={{ lg: 'sticky' }} top="110px">
      <Heading as="h2" color="white" fontSize="3xl" mb={3}>{c.prize ? 'Take it' : 'Have a go'}</Heading>
      {c.prize && <Text lineHeight="1.6" mb={5}>Be the first to get the ADA out of <Link href={`${explorer(c.net)}/tx/${c.prize.ref.slice(0, 64)}`} isExternal color="sun" textDecoration="underline">the contract</Link>. Put <Box as="code" color="sun">github:your-name</Box> in the transaction's message, so the bot knows it was you.</Text>}
      <form onSubmit={go}>
        <FormControl>
          <FormLabel fontWeight={600}>{c.prize ? 'Or show how far you got' : 'Show what you did'}</FormLabel>
          <Input size="lg" fontSize="16px" color="navy" value={proof} onChange={(e) => setProof(e.target.value)} placeholder="A link or a transaction hash" />
        </FormControl>
        <Button type="submit" size="lg" w="100%" mt={4} bg="sun" color="navy" _hover={{ bg: 'white' }}>Enter on GitHub</Button>
      </form>
      <Text role="status" mt={4} opacity={0.9} lineHeight="1.5">{said || <>Or talk about it <Link href={thread} isExternal color="sun" textDecoration="underline">in its thread</Link>.</>}</Text>
    </Box>
  );
};

const Whole = ({ c, d }: { c: Community; d: Details | null | undefined }) => {
  const over = c.status !== 'open' || hasEnded(c.ends);
  return (
    <Box bg={c.kind === 'Anything' ? 'board' : COLOUR[c.kind]} color="navy" mb="-1px" minH="90vh">
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 14 }} pb={{ base: 14, md: 24 }}>
        <Flex gap={3} align="center" flexWrap="wrap" mb={{ base: 6, md: 8 }}>
          <Link as={To} to="/challenges#yours" color="navy" fontWeight={600} mr={2}>← Challenges</Link><Text fontWeight={600}>{c.kind}</Text><NetTag net={c.net} />
        </Flex>
        <Heading as="h1" color="navy" lineHeight="1.02" letterSpacing="-0.04em" fontSize={c.title.length > 40 ? 'clamp(32px, 5.6vw, 76px)' : 'clamp(38px, 8.2vw, 112px)'} sx={{ overflowWrap: 'anywhere' }} mb={{ base: 7, md: 9 }}>{c.title}</Heading>
        <Flex gap={{ base: 5, md: 12 }} flexWrap="wrap" align="center" mb={{ base: 10, md: 16 }} fontSize="lg">
          <Flex align="center" gap={3}><Face login={c.by} size={44} /><Box><Text fontSize="sm">Set by</Text><Link href={`https://github.com/${c.by}`} isExternal color="navy" fontWeight={600}>{c.by}</Link></Box></Flex>
          <Box><Text fontSize="sm">{c.prize ? 'Up for grabs' : c.offer ? `Promised by ${c.by}` : 'Up for grabs'}</Text><Text fontWeight={600}>{upForGrabs(c)}</Text></Box>
          {c.ends && <Box><Text fontSize="sm">{hasEnded(c.ends) ? 'Ended' : 'Last day'}</Text><Text fontWeight={600}>{dayOf(c.ends)}</Text></Box>}
        </Flex>
        {c.winner && (
          <Flex bg="navy" color="white" borderRadius="2xl" p={{ base: 6, md: 9 }} mb={{ base: 10, md: 14 }} gap={{ base: 4, md: 7 }} align="center" flexWrap="wrap">
            <Face login={c.winner} size={84} />
            <Box minW={0}><Heading as="h2" color="sun" fontSize={{ base: '3xl', md: '6xl' }} sx={{ overflowWrap: 'anywhere' }}>{c.winner} won</Heading>{c.proof && <Link href={c.proof} isExternal color="white" textDecoration="underline" display="inline-block" mt={3}>See the transaction</Link>}</Box>
          </Flex>
        )}
        <Grid templateColumns={{ base: '1fr', lg: '1fr 380px' }} gap={{ base: 10, lg: 16 }} alignItems="start">
          <Stack spacing={{ base: 9, md: 12 }} minW={0}>
            <Words title="What to do">{d?.what || c.what}</Words>
            {d?.win && <Words title="How to win">{d.win}</Words>}
            {(d?.link || d?.target) && <Flex gap={3} flexWrap="wrap">{d.link && <Button as="a" href={d.link} target="_blank" rel="noreferrer nofollow ugc" size="lg" variant="outline" maxW="100%"><Text as="span" noOfLines={1}>{new URL(d.link).hostname.replace(/^www\./, '')}</Text></Button>}{d.target && <Button as="a" href={d.target} target="_blank" rel="noreferrer" size="lg" variant="outline">See it on the blockchain</Button>}</Flex>}
            {!over && <Box display={{ lg: 'none' }}><EnterHere c={c} /></Box>}
            <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }} border={c.kind === 'Anything' ? '1px solid' : undefined} borderColor="line">
              <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} mb={3}>Entries</Heading>
              {d === undefined ? <Spinner label="Loading" /> : d === null ? <Text fontSize="lg">GitHub isn't answering. <Link href={`${REPO_URL}/issues/${c.n}`} isExternal textDecoration="underline">See them there</Link>.</Text> : d.entries.length ? (
                <Stack as="ol" listStyleType="none" spacing={0}>
                  {d.entries.map((e, i) => (
                    <Flex as="li" key={e.by} align="center" gap={3} py={4} borderTop={i ? '1px solid' : undefined} borderColor="line">
                      <Face login={e.by} size={36} />
                      <Box flex="1" minW={0}><Text fontWeight={600}>{e.by === c.winner && '♛ '}{e.by}</Text>{e.note && <Text sx={{ overflowWrap: 'anywhere' }}>{e.note}</Text>}</Box>
                      <Link href={e.link} isExternal rel="noreferrer nofollow ugc" textDecoration="underline" whiteSpace="nowrap">{new URL(e.link).hostname.endsWith('cexplorer.io') ? 'Transaction' : 'See it'}</Link>
                    </Flex>
                  ))}
                </Stack>
              ) : <Text fontSize="lg">{over ? 'Nobody entered.' : 'Nobody yet. Go first.'}</Text>}
            </Box>
            <YourOwnRisk />
          </Stack>
          {over ? <Button as={To} to="/challenges/new" size="lg" justifySelf="start">Post your own</Button> : <Box display={{ base: 'none', lg: 'block' }} h="100%"><EnterHere c={c} /></Box>}
        </Grid>
      </Container>
    </Box>
  );
};

const ChallengePage = () => {
  const { number } = useParams(), all = useCommunity(), c = all?.find((x) => String(x.n) === number), d = useDetails(c);
  useChallengePage(c?.title ?? 'Challenge');
  if (all === undefined) return <Center minH="80vh"><Spinner size="xl" color="cardano" label="Loading" /></Center>;
  if (!c) return (
    <Center minH="70vh" flexDirection="column" gap={6} px={4} textAlign="center">
      <Heading as="h1" fontSize="4xl">{all ? "This one isn't up" : "GitHub isn't answering"}</Heading>
      <Text fontSize="lg" maxW="46ch">{all ? 'New challenges take about a minute to appear. Otherwise, whoever set it may have closed it.' : 'Challenges are kept there. Try again in a minute.'}</Text>
      <Button as={To} to="/challenges" size="lg">All challenges</Button>
    </Center>
  );
  return <Whole c={c} d={d} />;
};

export default ChallengePage;
