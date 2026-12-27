import React, { useRef, useState } from 'react';
import { Box, Button, Collapse, Container, Flex, FormControl, FormErrorMessage, FormHelperText, FormLabel, Grid, Heading, Input, Text, Textarea } from '@chakra-ui/react';
import { useChallengePage } from '../components/challenge/parts';
import { ChallengeCard, COLOUR, YourOwnRisk } from '../components/challenge/community';
import { BLANK, issueLink, KINDS, LONGEST, NETS, problemsWith, today, type Draft, type Kind } from '../utils/communityForm';

const IDEAS: Record<Kind, { title: string; what: string; win: string }> = {
  'Break it': { title: 'Get past my vault', what: 'My contract should only open with two signatures. Open it with one.', win: 'The first person to open it wins.' },
  'Make it better': { title: 'Shrink my auction', what: 'It does the job, but it costs too much to run. Make it smaller without breaking a test.', win: 'Fewest bytes on the last day.' },
  'Build it': { title: 'One-button NFT mint', what: 'Build a page where anyone can mint a test NFT with one press.', win: 'The one my nan could use.' },
  'Find it': { title: 'Follow the clues', what: 'I hid five words in five transactions. Find the first one at the address below.', win: 'The first person to post the sentence.' },
  Anything: { title: 'Write the missing guide', what: 'Write the guide I needed when I started with Aiken. Short, clear, and the code has to run.', win: "The one I'd send to a friend." },
};

const Pick = ({ on, children, ...p }: { on: boolean; children: React.ReactNode; onClick: () => void }) => (
  <Button size="lg" h="48px" px={5} aria-pressed={on} bg={on ? 'navy' : 'transparent'} color={on ? 'white' : 'navy'} border="2px solid" borderColor="navy" _hover={{ bg: on ? 'navy' : 'whiteAlpha.700' }} {...p}>{children}</Button>
);

const PostChallengePage = () => {
  useChallengePage('Post a challenge');
  const [d, setD] = useState<Draft>(BLANK), [locked, setLocked] = useState(false), [more, setMore] = useState(false), [tried, setTried] = useState(false), [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const draft: Draft = { ...d, prize: locked ? d.prize : '', offer: locked ? '' : d.offer };
  const wrong = problemsWith(draft);
  if (locked && !draft.prize) wrong.prize ??= 'Paste the transaction that locked it.';
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => { setSent(false); setD((o) => ({ ...o, [k]: e.target.value })); };
  const real = d.net === 'Mainnet', idea = IDEAS[d.kind], coin = real ? 'ADA' : 'test ADA';
  const bad = (k: keyof Draft) => tried && !!wrong[k];

  const post = (e: React.FormEvent) => {
    e.preventDefault(); setTried(true);
    if (Object.keys(wrong).length) {
      if (wrong.link || wrong.target || wrong.ends) setMore(true);
      setTimeout(() => (form.current?.querySelector('[aria-invalid=true]') as HTMLElement | null)?.focus(), 60);
      return;
    }
    window.open(issueLink(draft), '_blank', 'noopener'); setSent(true);
  };
  const line = (k: keyof Draft, label: string, help?: React.ReactNode, input?: React.ReactNode) => (
    <FormControl isInvalid={bad(k)}>
      <FormLabel fontWeight={600} fontSize="lg">{label}</FormLabel>
      {input ?? <Input size="lg" value={d[k]} onChange={set(k)} />}
      {help && !bad(k) && <FormHelperText color="navy" lineHeight="1.5">{help}</FormHelperText>}
      <FormErrorMessage color="navy" fontWeight={600}>{wrong[k]}</FormErrorMessage>
    </FormControl>
  );

  return (
    <Box bg={d.kind === 'Anything' ? 'board' : COLOUR[d.kind]} color="navy" transition="background .5s" mb="-1px" minH="90vh" sx={{ 'input, textarea': { fontSize: '17px' } }}>
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 14 }} pb={{ base: 14, md: 24 }}>
        <Heading as="h1" fontSize="lg" color="navy" mb={5}>Post a challenge</Heading>
        <form ref={form} onSubmit={post} noValidate>
          <Flex gap={2} flexWrap="wrap" role="group" aria-label="What kind of challenge is it?" mb={{ base: 7, md: 10 }}>
            {KINDS.map((k) => <Pick key={k} on={d.kind === k} onClick={() => setD((o) => ({ ...o, kind: k }))}>{k}</Pick>)}
          </Flex>
          <FormControl isInvalid={bad('title')} mb={{ base: 8, md: 12 }}>
            <FormLabel srOnly>Its name</FormLabel>
            <Textarea value={d.title} rows={2} maxLength={LONGEST.title} placeholder={idea.title} variant="unstyled" borderRadius="0" resize="none" p={0} fontFamily="heading" fontWeight={900} letterSpacing="-0.04em" lineHeight="1.02" color="navy" _placeholder={{ color: 'navy', opacity: 0.35 }}
              onChange={(e) => set('title')({ target: { value: e.target.value.replace(/\n/g, ' ') } })} sx={{ '&&': { fontSize: 'clamp(38px, 8.2vw, 112px)' }, fieldSizing: 'content', overflow: 'hidden' }} />
            <FormErrorMessage color="navy" fontWeight={600}>{wrong.title}</FormErrorMessage>
          </FormControl>

          <Grid templateColumns={{ base: '1fr', lg: '1fr 360px' }} gap={{ base: 10, lg: 16 }} alignItems="start">
            <Flex direction="column" gap={8} minW={0}>
              {line('what', 'What do people have to do?', undefined, <Textarea rows={5} value={d.what} onChange={set('what')} placeholder={idea.what} />)}
              {d.kind === 'Break it' && <Text mt={-5} lineHeight="1.5" fontSize="sm">Only ask people to break something of your own.</Text>}

              <Box>
                <Text fontWeight={600} fontSize="lg" mb={3}>Which network is it on?</Text>
                <Flex gap={2} flexWrap="wrap" role="group" aria-label="Network">{NETS.map((n) => <Pick key={n} on={d.net === n} onClick={() => setD((o) => ({ ...o, net: n }))}>{n === 'Preprod' ? 'Preprod, for fun' : 'Mainnet, real money'}</Pick>)}</Flex>
                <Collapse in={real}><Box bg="navy" color="white" borderRadius="2xl" p={5} mt={4}><Text lineHeight="1.6">Real money is between you and the winner. Gigsy doesn't hold it, and can't get it back for anyone. Because of that, a person looks at mainnet challenges before they go up. Check your own local rules on prizes too.</Text></Box></Collapse>
              </Box>

              <Box>
                <Text fontWeight={600} fontSize="lg" mb={3}>Who decides the winner?</Text>
                <Flex gap={2} flexWrap="wrap" role="group" aria-label="Who decides"><Pick on={!locked} onClick={() => setLocked(false)}>I do</Pick><Pick on={locked} onClick={() => setLocked(true)}>The blockchain does</Pick></Flex>
                <Text mt={3} lineHeight="1.6" maxW="60ch">{locked ? `Lock ${coin} in a contract of your own. The first person to take it wins, and a bot watches for it.` : "People enter by showing what they did. When you're ready, you pick one."}</Text>
              </Box>
              {locked ? line('prize', `The ${coin} you locked`, <>The transaction hash, then # and the output number.{real && ' Put github:your-name in that transaction\'s message, to show you put it up yourself.'} {real && <b>Don't use Gigsy's own escrow with real ADA. It's been broken, and isn't fixed yet.</b>}</>, <Input size="lg" value={d.prize} onChange={set('prize')} placeholder="10b38e2b…#0" />)
                : line('offer', 'What do they win?', real ? 'You pay it yourself. The page will say you promised it.' : 'Leave it empty for bragging rights.', <Input size="lg" value={d.offer} onChange={set('offer')} placeholder={real ? '50 ADA' : 'Bragging rights'} maxLength={LONGEST.offer} />)}
              {line('win', 'How does someone win?', undefined, <Textarea rows={3} value={d.win} onChange={set('win')} placeholder={locked ? 'Take the ADA out without my signature.' : idea.win} />)}

              <Box>
                <Button variant="link" color="navy" textDecoration="underline" size="lg" px={0} h="auto" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Hide the extras' : 'Add a link, an address or a last day'}</Button>
                <Collapse in={more} style={{ overflow: 'visible' }}>
                  <Flex direction="column" gap={6} pt={6}>
                    {line('link', 'Code or website', undefined, <Input size="lg" type="url" value={d.link} onChange={set('link')} placeholder="https://" />)}
                    {line('target', 'Where is it on the blockchain?', 'An address or a transaction hash.', <Input size="lg" value={d.target} onChange={set('target')} placeholder={real ? 'addr1…' : 'addr_test1…'} />)}
                    {line('ends', 'Last day', undefined, <Input size="lg" type="date" min={today()} value={d.ends} onChange={set('ends')} maxW="260px" />)}
                  </Flex>
                </Collapse>
              </Box>

              <Box>
                <Button type="submit" size="lg" h="64px" px={9} fontSize="lg">{sent ? 'Open GitHub again' : 'Finish on GitHub'}</Button>
                <Text mt={4} role="status" lineHeight="1.6" maxW="56ch" fontWeight={sent ? 600 : 400}>{sent ? 'Tick the two boxes there and press Create. It shows up on Gigsy about a minute later.' : tried && Object.keys(wrong).length ? 'Something above needs changing first.' : "Everything will be filled in. You'll need a free GitHub account, because that's where people enter."}</Text>
              </Box>
            </Flex>
            <Box position={{ lg: 'sticky' }} top="110px">
              <Text fontWeight={600} mb={3}>How it'll look</Text>
              <Box border="3px solid" borderColor="navy" borderRadius="27px">
                <ChallengeCard c={{ title: d.title.trim() || idea.title, by: 'you', kind: d.kind, net: d.net, prize: null, offer: locked ? `Your locked ${coin}` : d.offer.trim() || null, entries: 0, who: [], status: 'open', winner: null, ends: null }} />
              </Box>
              <YourOwnRisk mt={5} />
            </Box>
          </Grid>
        </form>
      </Container>
    </Box>
  );
};

export default PostChallengePage;
