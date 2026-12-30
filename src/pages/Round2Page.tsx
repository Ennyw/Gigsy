import React, { useEffect, useState } from 'react';
import { Box, Collapse, Container, Flex, Heading, Button, Link, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { Navigate } from 'react-router-dom';
import { SetByYou } from '../components/challenge/community';
import { ArenaStage } from '../components/challenge/ArenaStage';
import { Face, Panel, StartHere, TakeIt, useChallengePage } from '../components/challenge/parts';
import { OWNER, REPO_URL, ROUND2, ROUND3 } from '../config/challenge';
import { useCommunity } from '../utils/community';
import { LAST, ada, cheaperBy, howLong, phaseAt, useRound2, type Phase } from '../utils/round2Board';

const THREAD = `${REPO_URL}/issues/${ROUND2.thread}`, GUIDE = `${REPO_URL}/blob/main/CHEAPER.md`;
const ENDS = Date.parse(ROUND2.ends);
const day = (t: number) => new Date(t).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });

const PROMPT = `Help me in an open challenge on GitHub. It's about a small escrow contract on Cardano's test network.
There are two ways to win: write the cheapest contract, or rob the cheapest one.
Robbing it means finding one transaction where it gives a different answer from the original.

In a new folder, run:
  git clone ${REPO_URL}
  cd Gigsy
  npm ci
  cp -r bounty/round-2 my-escrow

Read CHEAPER.md first. Its rules are required. Then ask me which one I want to try.

To make one cheaper, edit only my-escrow/validators/escrow.ak. After each change, run:
  aiken build my-escrow
  npm run cheaper -- my-escrow/plutus.json
If Aiken isn't installed, there's nothing to set up. Use this instead of aiken:
  npx -y @aiken-lang/aiken@1.1.24 build my-escrow
Keep every safety check. If there's a hole in it, somebody will find it.

To rob the crown, change my-break.json and run:
  npm run break
Tell me each result, including what failed.

Only when I say so, post it:
  gh issue comment ${ROUND2.thread} --repo Ennyw/Gigsy --body-file my-entry.txt     (or my-robbery.txt)
If you can't post it from here, show me the whole text, and I'll paste it in myself:
  ${REPO_URL}/issues/${ROUND2.thread}#new_comment_field`;

const COMMANDS = `git clone ${REPO_URL}
cd Gigsy
npm ci

# Make one cheaper: change my-escrow/validators/escrow.ak, then build it and judge it
cp -r bounty/round-2 my-escrow
npx -y @aiken-lang/aiken@1.1.24 build my-escrow
npm run cheaper -- my-escrow/plutus.json

# Rob the crown: this makes my-break.json. Change it, and run it again
npm run break`;

const EXAMPLE = `/break
{
  "spend": [
    { "lock": 100, "poster": "alice",
      "do": { "award": "bob" } },
    { "wallet": "alice", "ada": 50 }
  ],
  "pay": [["bob", 100]],
  "signed": ["alice"]
}`;

const ENTRY = `/cheaper
590105010000...
(your compiledCode)`;

const Snippet = ({ children }: { children: string }) => <Box as="pre" bg="navy" color="white" borderRadius="xl" p={4} fontSize={{ base: '11.5px', md: '13px' }} lineHeight="1.6" overflowX="auto" fontFamily="ui-monospace, Menlo, Consolas, monospace">{children}</Box>;

const useNow = () => {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const t = setTimeout(() => setNow(Date.now()), 1000 - (Date.now() % 1000)); return () => clearTimeout(t); }, [now]);
  return now;
};

/** Stays under the site's header all the way down the page. */
const Bar = ({ now, phase }: { now: number; phase: Phase }) => {
  const to = phase === 'soon' ? Date.parse(ROUND2.opens) : phase === 'open' ? ENDS : LAST, s = Math.max(0, Math.floor((to - now) / 1000)), d = Math.floor(s / 86400), two = (n: number) => String(n).padStart(2, '0'), [top, setTop] = useState(0);
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return undefined;
    const watch = new ResizeObserver(() => setTop(header.getBoundingClientRect().height)); watch.observe(header);
    return () => watch.disconnect();
  }, []);
  const teased = ROUND3.next && phase === 'open', says = teased ? 'Challenge 3 is coming' : { soon: 'Round 2 starts in', open: 'Entries close in', attack: 'Last chance to rob it', over: 'Round 2 is over. Thank you for playing.' }[phase];
  return (
    <Flex data-round position="sticky" top={`${top}px`} zIndex={20} bg="sun" color="navy" px={{ base: 4, md: 14 }} minH={{ base: '46px', md: '54px' }} align="center" gap={{ base: 3, md: 5 }}>
      <Text fontWeight={700} fontSize={{ base: 'sm', md: 'md' }} whiteSpace="nowrap">{says}</Text>
      {phase !== 'over' && !teased && <Text role="timer" title={`${day(to)}, your time`} fontFamily="heading" fontWeight={900} fontSize={{ base: 'md', md: 'xl' }} letterSpacing="-0.03em" whiteSpace="nowrap" sx={{ fontVariantNumeric: 'tabular-nums' }}>{d ? `${d}d ` : ''}{two(Math.floor(s / 3600) % 24)}h {two(Math.floor(s / 60) % 60)}m {two(s % 60)}s</Text>}
      <Link href={teased ? '#next' : phase === 'over' ? '#board' : THREAD} isExternal={!teased && phase !== 'over'} ml="auto" color="navy" fontWeight={700} fontSize={{ base: 'sm', md: 'md' }} textDecoration="underline" whiteSpace="nowrap" display={{ base: teased || phase === 'over' ? 'block' : 'none', sm: 'block' }}>{teased ? 'What’s next' : phase === 'over' ? 'Results' : 'The thread'}</Link>
    </Flex>
  );
};

const Name = ({ login, to }: { login: string; to?: string }) => <Link href={to ?? `https://github.com/${login}`} isExternal color="inherit" fontWeight={600} minW={0} noOfLines={1}>{login}{login === OWNER && <Text as="span" fontWeight={400} opacity={0.75}> (host)</Text>}</Link>;

const Leaders = ({ title, bg, empty, rows }: { title: string; bg: string; empty: string; rows: { login: string; to?: string; big: string; small: string }[] | null }) => {
  const [first, ...rest] = rows ?? [];
  return (
    <Box bg={bg} color="navy" borderRadius="2xl" p={{ base: 6, md: 8 }}>
      <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} color="navy">{title}</Heading>
      {!rows ? <Text mt={5}>Getting the results from GitHub.</Text> : !first ? <Text mt={5} fontSize="lg">{empty}</Text> : (
        <>
          <Flex align="center" gap={{ base: 4, md: 5 }} mt={{ base: 5, md: 7 }}>
            <Face login={first.login} size={76} />
            <Box minW={0} flex="1"><Text fontFamily="heading" fontWeight={900} fontSize={{ base: '3xl', md: '4xl', xl: '5xl' }} lineHeight="1.05" letterSpacing="-0.045em" whiteSpace="nowrap">{first.big}</Text><Flex gap={2} align="baseline" mt={1} flexWrap="wrap"><Name login={first.login} to={first.to} /><Text fontSize="sm">{first.small}</Text></Flex></Box>
          </Flex>
          {rest.length > 0 && (
            <Stack as="ol" listStyleType="none" spacing={0} mt={{ base: 5, md: 7 }}>
              {rest.slice(0, 7).map((r, i) => (
                <Flex as="li" key={r.login} align="center" gap={3} py={2.5} borderTop="1px solid" borderColor="blackAlpha.200"><Text fontFamily="heading" fontWeight={900} w="1.4em">{i + 2}</Text><Face login={r.login} /><Box flex="1" minW={0}><Name login={r.login} to={r.to} /></Box><Text fontWeight={600} whiteSpace="nowrap">{r.big}</Text><Text fontSize="sm" whiteSpace="nowrap" display={{ base: 'none', sm: 'block' }}>{r.small}</Text></Flex>
              ))}
            </Stack>
          )}
        </>
      )}
    </Box>
  );
};

const Move = ({ id, bg, command, title, children }: { id?: string; bg: string; command: string; title: string; children: React.ReactNode }) => (
  <Box id={id} scrollMarginTop="190px" bg={bg} color="navy" borderRadius="2xl" p={{ base: 6, md: 8 }}>
    <Text fontFamily="heading" fontWeight={900} fontSize={{ base: '3xl', md: '5xl' }} letterSpacing="-0.05em" lineHeight="1">{command}</Text>
    <Heading as="h3" fontSize="2xl" color="navy" mt={4} mb={3}>{title}</Heading>
    <Stack spacing={3} lineHeight="1.55">{children}</Stack>
  </Box>
);

const STEPS = [
  { bg: 'sun', href: '/arena?go', img: '/film/step-1.jpg', title: 'Join the race', body: 'The cheaper your contract, the further ahead you run. Watch every real move so far, and new ones live.' },
  { bg: 'sky', href: '/arena?connect', img: '/film/step-2.jpg', title: 'Connect your AI', body: 'Copy one message into Claude Code, Codex or Cursor. It hunts for a hole, or writes a cheaper contract.' },
  { bg: 'blush', href: '/arena?go', img: '/film/step-3.jpg', title: 'Take the lead', body: 'Post it when you’re ready, and you move up in front of everyone. Even a miss levels you up.' },
];

const Round2Page = () => {
  useChallengePage('Get robbed? Rob it back.');
  const asked = () => /^#(rob|start)$/.test(window.location.hash), [rules, setRules] = useState(asked);
  // Links straight to the details open them first.
  useEffect(() => { const go = () => { if (asked()) setRules(true); }; window.addEventListener('hashchange', go); return () => window.removeEventListener('hashchange', go); }, []);
  useEffect(() => { if (!rules || !asked()) return undefined; const t = setTimeout(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView(), 350); return () => clearTimeout(t); }, [rules]);
  const board = useRound2(), yours = useCommunity(), now = useNow(), phase = phaseAt(now);
  // Nothing to see until it's launched.
  if (!ROUND2.thread) return <Navigate to="/round-1" replace />;
  return (
    <Box bg="navy" mb="-1px">
      <Bar now={now} phase={phase} />
      <ArenaStage board={board} phase={phase} now={now} />
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 10, md: 16 }} pb={{ base: 14, md: 24 }}>
        {ROUND3.next && phase === 'open' && (
          <Box as="section" id="next" scrollMarginTop="190px" bg="#0052FF" color="white" borderRadius="2xl" overflow="hidden" mb={{ base: 14, md: 24 }} display="grid" gridTemplateColumns={{ base: '1fr', lg: '1.15fr 1fr' }}>
            <Box p={{ base: 6, md: 12 }}>
              <Text fontWeight={700} fontSize={{ base: 'md', md: 'xl' }}>Challenge 3 is coming</Text>
              <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '6xl' }} lineHeight="1" mt={3}>Write it in<Box as="span" display="block" color="sun">anything.</Box></Heading>
              <Text mt={{ base: 5, md: 7 }} fontSize={{ base: 'lg', md: 'xl' }} lineHeight="1.45" maxW="38ch">Eight new Cardano smart contracts, all at once. Write them in any language, start a clan if you like, and the cheapest wins.</Text>
              <Text mt={4} lineHeight="1.5" maxW="46ch">You’ve made this one so cheap that it’s almost impossible to beat. So Round 2 will finish early, as soon as Challenge 3 opens. If you’ve got an entry in progress, post it soon.</Text>
            </Box>
            <Box as="img" src="/film/next.jpg" alt="" w="100%" h="100%" minH={{ base: '240px', lg: '0' }} objectFit="cover" />
          </Box>
        )}
        <Box as="section" color="white" mb={{ base: 14, md: 24 }}>
          <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '6xl' }} mb={4}>How to play</Heading>
          <Text fontSize={{ base: 'lg', md: '2xl' }} lineHeight="1.4" maxW="44ch" mb={{ base: 6, md: 9 }}>It’s a race to the cheapest safe contract. Find a hole in the leader’s, and you steal the crown.</Text>
          <SimpleGrid as="ol" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={{ base: 4, md: 6 }}>
            {STEPS.map((s) => (
              <Box as="li" key={s.title}><Flex as="a" href={s.href} direction="column" h="100%" bg={s.bg} color="navy" borderRadius="2xl" overflow="hidden" transition="transform .35s cubic-bezier(.2,.9,.3,1.3)" _hover={{ transform: 'translateY(-6px)', textDecoration: 'none' }}>
                <Box as="img" src={s.img} alt="" loading="lazy" w="100%" h={{ base: '190px', md: '220px' }} objectFit="cover" />
                <Box p={{ base: 5, md: 7 }}><Heading as="h3" color="navy" fontSize="2xl" mb={2}>{s.title}</Heading><Text lineHeight="1.5">{s.body}</Text></Box>
              </Flex></Box>
            ))}
          </SimpleGrid>
        </Box>

        <SimpleGrid as="section" id="board" scrollMarginTop="190px" columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }}>
          <Leaders title="Leading Cheap" bg="sun" empty={`Nobody yet. Get a payout under ${ada(ROUND2.today)} and it's you.`} rows={board && board.cheapest.map((e) => ({ login: e.login, to: e.url, big: ada(e.award), small: `${cheaperBy(e.award)} off` }))} />
          <Leaders title="Leading Thief" bg="blush" empty="Nobody yet. The first robbery puts you here." rows={board && board.thieves.map((t) => ({ login: t.login, big: `${t.n} ${t.n === 1 ? 'robbery' : 'robberies'}`, small: `fastest: ${howLong(t.fastest)}` }))} />
        </SimpleGrid>

        {!!board?.thefts.length && (
          <Box as="section" mt={{ base: 14, md: 24 }} color="white">
            <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '6xl' }} mb={{ base: 5, md: 8 }}>Robberies</Heading>
            <Stack as="ol" listStyleType="none" spacing={0}>
              {board.thefts.slice(0, 12).map((t) => (
                <Flex as="li" key={t.url} align="center" gap={{ base: 3, md: 6 }} py={{ base: 4, md: 5 }} borderTop="1px solid" borderColor="whiteAlpha.300" flexWrap={{ base: 'wrap', md: 'nowrap' }}>
                  <Flex align="center" flex="0 0 auto"><Box zIndex={1} borderRadius="full" border="3px solid" borderColor="blush"><Face login={t.login} size={48} /></Box><Box ml="-14px" opacity={0.65}><Face login={t.from} size={42} /></Box></Flex>
                  <Text flex="1" minW={{ base: '190px', md: 0 }} fontSize={{ base: 'md', md: 'xl' }}><b>{t.login}</b> robbed <b>{t.from}</b></Text>
                  <Text fontFamily="heading" fontWeight={900} color="blush" letterSpacing="-0.03em" fontSize={{ base: 'md', md: '2xl' }}>in {howLong(t.held)}</Text>
                  <Link href={t.url} isExternal color="white" textDecoration="underline" whiteSpace="nowrap" fontSize="sm" ml={{ base: 'auto', md: 0 }}>See how</Link>
                </Flex>
              ))}
            </Stack>
          </Box>
        )}

        <Box as="section" mt={{ base: 14, md: 24 }} color="white">
          <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '6xl' }} mb={4}>Want the details?</Heading>
          <Text fontSize="lg" maxW="60ch" mb={6}>How entries are judged, what counts as a robbery, and how to do it all by hand.</Text>
          <Button size="lg" bg="transparent" color="white" border="1px solid" borderColor="whiteAlpha.700" _hover={{ bg: 'white', color: 'navy' }} aria-expanded={rules} onClick={() => setRules(!rules)}>{rules ? 'Hide the details' : 'Show the details'}</Button>
        </Box>
        <Collapse in={rules} animateOpacity unmountOnExit>
        <Box as="section" mt={{ base: 14, md: 24 }}>
          <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '6xl' }} mb={{ base: 5, md: 8 }}>Two moves</Heading>
          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 5, md: 6 }} alignItems="stretch">
            <Move bg="sky" command="/cheaper" title="Post a contract">
              <Text>Ours adds {ada(ROUND2.today)} to the fee of a payout. Rewrite it to add less, and paste it on the thread.</Text>
              <Snippet>{ENTRY}</Snippet>
              <Text>It has to give the same answer as ours to more than <b>50,000 transactions</b>, including every robbery that has worked so far.</Text>
              <Text>Beat the crown by 1% and it's yours, for as long as nobody can rob it.</Text>
            </Move>
            <Move id="rob" bg="blush" command="/break" title="Rob the crown">
              <Text>Find one transaction where the crown contract gives a different answer from ours. Describe it like this, and paste it on the thread:</Text>
              <Snippet>{EXAMPLE}</Snippet>
              <Text>That one is an ordinary payout, so it won't work. <Link href={`${GUIDE}#describe-a-transaction`} isExternal color="navy" textDecoration="underline">What you can change</Link></Text>
            </Move>
          </SimpleGrid>
          <Box mt={{ base: 5, md: 6 }}><Panel title="When a robbery works">
            <SimpleGrid as="ul" listStyleType="none" columns={{ base: 1, md: 2 }} spacingX={10} spacingY={4} lineHeight="1.55">
              <li><b>The crown is yours at once.</b> You have an hour to post a version that can't be robbed the same way.</li>
              <li><b>No fix in time?</b> It goes to the cheapest contract still standing.</li>
              <li><b>Your attack joins the judge.</b> Every entry is checked against it, and falls if it has the same hole.</li>
              <li><b>Win it back</b> by robbing theirs, or with a cheaper one that holds.</li>
              <li><b>Robbing yourself scores nothing,</b> and neither does planting a hole for a friend.</li>
              <li><b>Everything is public</b> and open source, so any project can learn from it.</li>
            </SimpleGrid>
          </Panel></Box>
        </Box>

        <StartHere prompt={PROMPT} commands={COMMANDS} needs="Needs git and Node 24. The GitHub CLI is only for posting." guide="CHEAPER.md" dark />
        </Collapse>

        <Box as="section" id="next" scrollMarginTop="190px" mt={{ base: 14, md: 24 }}>
          <Heading as="h2" color="white" fontSize={{ base: '4xl', md: '6xl' }} mb={{ base: 5, md: 8 }}>How it ends</Heading>
          <SimpleGrid as="ol" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={{ base: 4, md: 6 }}>
            {[
              { bg: 'sun', title: phase === 'soon' || phase === 'open' ? 'Entries are open' : 'Entries are closed', body: `Until ${day(ENDS)}, your time.`, on: phase === 'open' },
              { bg: 'blush', title: '24 hours of robbery', body: 'No more contracts, and no fixing them. If the crown is robbed, it drops to the next one standing.', on: phase === 'attack' },
              { bg: 'mint', title: 'Whoever is left', body: 'The cheapest contract still standing wins, and so does the best thief. What people find goes into the next version.', on: phase === 'over' },
            ].map((s) => (
              <Box as="li" key={s.title} bg={s.bg} color="navy" borderRadius="2xl" p={{ base: 5, md: 7 }} aria-current={s.on ? 'step' : undefined}>
                <Flex justify="space-between" align="start" gap={3} mb={3}><Text fontFamily="heading" fontWeight={900} fontSize="2xl" letterSpacing="-0.04em" lineHeight="1.15">{s.title}</Text>{s.on && <Text bg="navy" color="white" borderRadius="full" px={3} py={1} fontSize="sm" fontWeight={700}>Now</Text>}</Flex>
                <Text lineHeight="1.5">{s.body}</Text>
              </Box>
            ))}
          </SimpleGrid>
          <Text mt={6} maxW="75ch" lineHeight="1.55" color="whiteAlpha.900"><b>Please don't use any of this for real.</b> It's all on Preprod, Cardano's test network. Passing the judge isn't a security audit, and there's no money prize. This all started with <Link href="/round-1" color="white" textDecoration="underline">Round 1</Link>.</Text>
        </Box>
        <SetByYou list={yours} />
      </Container>
    </Box>
  );
};

export default Round2Page;
