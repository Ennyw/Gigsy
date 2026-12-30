import React, { useEffect, useState } from 'react';
import { Box, Container, Flex, Heading, Link, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { SetByYou } from '../components/challenge/community';
import { Stage } from '../components/challenge/ArenaStage';
import { Face, StartHere, useChallengePage } from '../components/challenge/parts';
import { REPO_URL, ROUND3 } from '../config/challenge';
import { useCommunity } from '../utils/community';
import { COUNT, ENDS, nextDrop, num, useRound3, type Racer3 } from '../utils/round3Board';

const THREAD = `${REPO_URL}/issues/${ROUND3.thread}`;
const PROMPT = `Help me in an open challenge on GitHub. There are eight small Cardano smart contracts to write.
I can use any language that compiles to Plutus V3. Whoever's version is cheapest to run holds its crown.

In a new folder, run:
  git clone ${REPO_URL}
  cd Gigsy
  npm ci
  npm run any

That lists the contracts, once they're open. Read ANY-LANGUAGE.md first. Its rules are required.
Then ask me which language I want to use: Aiken, Python, TypeScript, Rust, or anything else you can get working.

Start with the warm-up. It isn't scored, and there are working examples in bounty/round-3/starters.
  npm run any -- warm-up my-contract.txt
Then show me what the eight contracts do, and ask which I want. Write it, test it, and make it cheaper:
  npm run any -- 1 my-contract.txt
Keep every safety check, and tell me each result, including what failed.

Only when I say so, put the language and the source in my-entry.txt, and post it:
  gh issue comment ${ROUND3.thread} --repo Ennyw/Gigsy --body-file my-entry.txt
If you can't post it from here, show me the whole text, and I'll paste it in myself:
  ${REPO_URL}/issues/${ROUND3.thread}#new_comment_field`;

const COMMANDS = `git clone ${REPO_URL}
cd Gigsy
npm ci

# See what's open
npm run any

# Test yours, whatever language it came from
npm run any -- warm-up my-contract.txt`;

const useNow = () => {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const t = setTimeout(() => setNow(Date.now()), 1000 - (Date.now() % 1000)); return () => clearTimeout(t); }, [now]);
  return now;
};
const two = (n: number) => String(n).padStart(2, '0');

/** Counts down to the contracts opening, then to the end. */
const Bar = ({ now }: { now: number }) => {
  const next = nextDrop(now), over = now >= ENDS, s = Math.max(0, Math.floor(((next ?? ENDS) - now) / 1000)), d = Math.floor(s / 86400), [top, setTop] = useState(0);
  useEffect(() => {
    const header = document.querySelector('header'); if (!header) return undefined;
    const watch = new ResizeObserver(() => setTop(header.getBoundingClientRect().height)); watch.observe(header); return () => watch.disconnect();
  }, []);
  return (
    <Flex data-round position="sticky" top={`${top}px`} zIndex={20} bg="sun" color="navy" px={{ base: 4, md: 14 }} minH={{ base: '46px', md: '54px' }} align="center" gap={{ base: 3, md: 5 }}>
      <Text fontWeight={700} fontSize={{ base: 'sm', md: 'md' }} whiteSpace="nowrap">{over ? 'It’s over. Thank you for playing.' : next ? 'All eight open in' : 'It ends in'}</Text>
      {!over && <Text role="timer" fontFamily="heading" fontWeight={900} fontSize={{ base: 'md', md: 'xl' }} letterSpacing="-0.03em" whiteSpace="nowrap" sx={{ fontVariantNumeric: 'tabular-nums' }}>{d ? `${d}d ` : ''}{two(Math.floor(s / 3600) % 24)}h {two(Math.floor(s / 60) % 60)}m {two(s % 60)}s</Text>}
      <Link href={THREAD} isExternal ml="auto" color="navy" fontWeight={700} fontSize={{ base: 'sm', md: 'md' }} textDecoration="underline" whiteSpace="nowrap" display={{ base: 'none', sm: 'block' }}>The thread</Link>
    </Flex>
  );
};

const Table = ({ title, bg, empty, rows, people }: { title: string; bg: string; empty: string; rows: Racer3[] | null; people?: Record<string, string> }) => (
  <Box bg={bg} color="navy" borderRadius="2xl" p={{ base: 6, md: 8 }}>
    <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} color="navy">{title}</Heading>
    {!rows ? <Text mt={5}>Getting the results from GitHub.</Text> : !rows.length ? <Text mt={5} fontSize="lg" lineHeight="1.5">{empty}</Text> : (
      <Stack as="ol" listStyleType="none" spacing={0} mt={{ base: 4, md: 6 }}>
        {rows.slice(0, 8).map((r, i) => (
          <Flex as="li" key={r.name} align="center" gap={3} py={3} borderTop={i ? '1px solid' : undefined} borderColor="blackAlpha.200">
            <Text fontFamily="heading" fontWeight={900} fontSize={i ? 'md' : '2xl'} w="1.4em">{i + 1}</Text>
            {people && <Face login={r.name} size={i ? 34 : 52} />}
            <Box flex="1" minW={0}>
              {people ? <Link href={`https://github.com/${r.name}`} isExternal color="inherit" fontWeight={700} noOfLines={1}>{r.name}</Link> : <Text fontWeight={700} noOfLines={1}>{r.name}</Text>}
              <Text fontSize="sm">{people ? <>{people[r.name.toLowerCase()] ?? `${r.done} finished`}, <Link href={`/win/${r.name}`} color="navy" textDecoration="underline">show it off</Link></> : `${r.members} ${r.members === 1 ? 'member' : 'members'}`}</Text>
            </Box>
            <Text fontFamily="heading" fontWeight={900} fontSize={i ? 'md' : { base: '2xl', md: '3xl' }} letterSpacing="-0.04em" whiteSpace="nowrap">{num(r.total)}</Text>
          </Flex>
        ))}
      </Stack>
    )}
  </Box>
);

const TINTS = ['sun', 'sky', 'mint', 'blush'];
const STEPS = [
  { bg: 'sun', title: 'Pick a language', body: 'Rust, Python, TypeScript, Aiken, or one you made up. If it compiles for Cardano, it counts. The first to finish in a new one claims it.' },
  { bg: 'sky', title: 'Pick a contract', body: 'All eight open together, and nobody can see them early. Do one, or do them all. Bring your AI if you like. It can write the code.' },
  { bg: 'mint', title: 'Make it cheaper', body: 'The cheapest version of each contract holds its crown. The less all of yours cost, the further ahead you run.' },
];

const Round3Page = () => {
  useChallengePage('Write it in anything');
  const board = useRound3(), yours = useCommunity(), now = useNow(), next = nextDrop(now), over = now >= ENDS, best = board?.players[0], leads = best && best.total < board.start ? best : undefined;
  return (
    <Box bg="navy" mb="-1px">
      <Bar now={now} />
      <Stage title="Write it in" hot="anything." over={over} second="Connect your AI" who={leads?.name}
        says={leads ? <>{over ? 'won' : 'leads'}, at <b>{num(leads.total)}</b> lovelace for {board!.levels.length} {board!.levels.length === 1 ? 'contract' : 'contracts'}.</> : 'Eight Cardano smart contracts. Any language. Cheapest wins.'} />
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 10, md: 16 }} pb={{ base: 14, md: 24 }}>
        {now < Date.parse(ROUND3.opens) && (
          <Flex as="section" bg="#0052FF" color="white" borderRadius="2xl" p={{ base: 6, md: 10 }} gap={{ base: 6, md: 10 }} mb={{ base: 14, md: 24 }} direction={{ base: 'column', md: 'row' }} align={{ md: 'center' }}>
            <Box flex="1"><Heading as="h2" color="white" fontSize={{ base: '3xl', md: '5xl' }}>Get ready now</Heading><Text mt={4} fontSize={{ base: 'md', md: 'lg' }} lineHeight="1.5" maxW="56ch">Get your language working on the <Link href="#start" color="white" textDecoration="underline">warm-up</Link>, or start a clan on <Link href={THREAD} isExternal color="white" textDecoration="underline">the thread</Link>. Then you’re ready when all eight open.</Text></Box>
            <Box flex="1"><Text fontWeight={700} fontSize={{ base: 'lg', md: 'xl' }}>Still playing Round 2?</Text><Text mt={2} lineHeight="1.5" maxW="52ch">You made that one so cheap that it’s almost impossible to beat, so it closes early, when this opens. <Link href="/round-2" color="white" textDecoration="underline">Get your last entry in</Link>.</Text></Box>
          </Flex>
        )}
        <Box as="section" color="white" mb={{ base: 14, md: 24 }}>
          <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '6xl' }} mb={{ base: 6, md: 9 }}>How to play</Heading>
          <SimpleGrid as="ol" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={{ base: 4, md: 6 }}>
            {STEPS.map((s) => <Box as="li" key={s.title} bg={s.bg} color="navy" borderRadius="2xl" p={{ base: 6, md: 8 }}><Heading as="h3" color="navy" fontSize={{ base: '2xl', md: '3xl' }} mb={3}>{s.title}</Heading><Text lineHeight="1.5" fontSize={{ md: 'lg' }}>{s.body}</Text></Box>)}
          </SimpleGrid>
        </Box>

        <Box as="section" id="contracts" scrollMarginTop="190px" color="white" mb={{ base: 14, md: 24 }}>
          <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '6xl' }} mb={{ base: 6, md: 9 }}>The contracts</Heading>
          <SimpleGrid columns={{ base: 2, lg: 4 }} spacing={{ base: 3, md: 5 }}>
            {Array.from({ length: COUNT }, (_, i) => {
              const l = board?.levels[i], c = l && board!.crowns[l.id];
              return l ? (
                <Flex key={i} direction="column" bg={TINTS[i % 4]} color="navy" borderRadius="2xl" p={{ base: 4, md: 6 }} minH="250px">
                  <Heading as="h3" color="navy" fontSize={{ base: 'lg', md: '2xl' }}>{l.name}</Heading><Text mt={2} lineHeight="1.45">{l.does}</Text>
                  <Flex mt="auto" pt={5} align="center" gap={3}>{c ? <><Face login={c.login} size={38} /><Box minW={0}><Link href={c.url} isExternal color="navy" fontWeight={700} noOfLines={1}>{c.login}</Link><Text fontSize="sm">{num(c.cost)}{c.lang ? ` in ${c.lang}` : ''}</Text><Link href={`/win/${c.login}/${l.id}`} color="navy" fontSize="sm" fontWeight={700} textDecoration="underline" display="inline-block" py={1}>Show it off</Link></Box></> : <Text fontWeight={700}>No crown yet. Beat {num(l.par)}</Text>}</Flex>
                </Flex>
              ) : (
                <Flex key={i} direction="column" bg="#14286A" borderRadius="2xl" p={{ base: 4, md: 6 }} minH={{ base: '150px', md: '250px' }}>
                  <Heading as="h3" color="white" fontSize="2xl">{i + 1}</Heading><Text mt="auto" pt={5} color="whiteAlpha.900">{now < Date.parse(ROUND3.opens) ? 'Locked' : 'Opening now'}</Text>
                </Flex>
              );
            })}
          </SimpleGrid>
        </Box>

        <SimpleGrid as="section" id="board" scrollMarginTop="190px" columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }}>
          <Table title="The race" bg="white" empty="Nobody yet. The first contract that works puts you here." rows={board && board.players} people={board?.clanOf ?? {}} />
          <Table title="Clans" bg="blush" empty="Clans are optional. Start one by posting /clan and a name on the thread. Its score is the best its members have for each contract, so a small one can beat a big one." rows={board && board.clans} />
        </SimpleGrid>

        {!!board?.firsts.length && (
          <Box as="section" mt={{ base: 14, md: 24 }} color="white">
            <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '6xl' }} mb={{ base: 5, md: 8 }}>Languages so far</Heading>
            <Flex as="ul" listStyleType="none" gap={3} flexWrap="wrap">{board.firsts.map((f) => <Flex as="li" key={f.lang} align="center" gap={3} bg="#14286A" borderRadius="xl" pl={3} pr={5} py={3}><Face login={f.login} size={36} /><Box><Text fontWeight={700}>{f.lang}</Text><Text fontSize="sm">first by {f.login}</Text></Box></Flex>)}</Flex>
          </Box>
        )}

        <StartHere prompt={PROMPT} commands={COMMANDS} needs="Needs git and Node 24. The GitHub CLI is only for posting." guide="ANY-LANGUAGE.md" dark />
        <Text mt={{ base: 10, md: 14 }} maxW="75ch" lineHeight="1.55" color="whiteAlpha.900"><b>Please don't use any of this for real.</b> It's all on Preprod, Cardano's test network. Passing the judge isn't a security audit, and there's no money prize. Before this came <Link href="/round-1" color="white" textDecoration="underline">Round 1</Link> and <Link href="/round-2" color="white" textDecoration="underline">Round 2</Link>.</Text>
        <SetByYou list={yours} />
      </Container>
    </Box>
  );
};

export default Round3Page;
