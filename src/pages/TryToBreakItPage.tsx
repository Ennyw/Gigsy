import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Container, Flex, Heading, HStack, Link, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { tokens } from '../theme/enhanced-theme';
import CrackTheSafes from '../components/challenge/CrackTheSafes';
import BringYourAgent from '../components/challenge/BringYourAgent';
import RealChallenge from '../components/challenge/RealChallenge';
import WaysIn from '../components/challenge/WaysIn';
import { CHALLENGE, REPO_URL } from '../config/challenge';
import { AMOUNT, Blank, SIGNER, TIME, WHO, sentence } from '../components/challenge/sentence';
import { asComment, everyAttempt, openLab, REWARD_ADA, rulesFor, type Attempt, type Lab, type Who } from '../utils/escrowLab';

const THREAD = `${REPO_URL}/issues/${CHALLENGE.thread}`;
const START: Attempt = { move: 'award', signer: 'thief', winner: 'thief', paidTo: 'thief', amount: 'all', time: 'before' };

const CRIMES: { title: string; body: string; bg: string; a: Attempt | 'two' }[] = [
  { title: 'Just take it', body: 'The thief awards the bounty to themselves.', bg: tokens.blush, a: START },
  { title: 'Short-change them', body: 'The poster picks a winner, then pays half.', bg: tokens.sun, a: { ...START, signer: 'poster', winner: 'builder', paidTo: 'builder', amount: 'half' } },
  { title: 'Win my own bounty', body: 'The poster names themselves the winner.', bg: tokens.sky, a: { ...START, signer: 'poster', winner: 'poster', paidTo: 'poster' } },
  { title: 'Take it back early', body: 'The poster asks for a refund while someone is working.', bg: tokens.mint, a: { move: 'refund', signer: 'poster', winner: 'poster', paidTo: 'poster', amount: 'all', time: 'before' } },
  { title: 'Steal the refund', body: 'The thief waits for the deadline, then asks for it.', bg: tokens.sun, a: { move: 'refund', signer: 'thief', winner: 'poster', paidTo: 'thief', amount: 'all', time: 'after' } },
  { title: 'Two for one', body: 'The poster settles two bounties with one payment.', bg: tokens.blush, a: 'two' },
  { title: 'Redirect the money', body: 'Name the builder, but send the ADA somewhere else.', bg: tokens.mint, a: { ...START, signer: 'poster', winner: 'builder', paidTo: 'poster' } },
  { title: 'Play fair', body: 'The poster names the builder and pays in full.', bg: '#FFFFFF', a: { ...START, signer: 'poster', winner: 'builder', paidTo: 'builder' } },
];

const same = (a: Attempt, b: Attempt) => sentence(a) === sentence(b);

type Result = { opened: boolean; ms: number; two?: boolean } | null;

/** The safe. The dial spins while the contract decides; the door opens only if it says yes. */
const Safe = ({ busy, result, to, amount }: { busy: boolean; result: Result; to: Who; amount: Attempt['amount'] }) => {
  const reduce = useReducedMotion();
  const body = useAnimationControls();
  const opened = !!result?.opened;
  useEffect(() => {
    if (result && !result.opened && !reduce) body.start({ x: [0, -13, 11, -8, 6, -3, 0], rotate: [0, -1.4, 1.2, -0.8, 0.5, 0, 0], transition: { duration: 0.5 } });
  }, [result, body, reduce]);
  return (
    <Box position="relative" w="100%" maxW="400px" mx="auto" aria-hidden>
      <motion.div animate={body}>
        <svg viewBox="0 0 400 380" width="100%" style={{ display: 'block', overflow: 'visible' }}>
          <ellipse cx="200" cy="362" rx="165" ry="11" fill="rgba(11,27,77,.13)" />
          <rect x="72" y="332" width="46" height="26" rx="6" fill="#071236" /><rect x="282" y="332" width="46" height="26" rx="6" fill="#071236" />
          <rect x="36" y="22" width="328" height="318" rx="30" fill={tokens.navy} />
          <rect x="62" y="48" width="276" height="266" rx="16" fill="#071236" />
          {/* what's inside */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = 128 + (i % 3) * 72, y = i < 3 ? 250 : 196, gone = opened && (amount !== 'half' || i % 2 === 0);
            return (
              <motion.g key={i} initial={false} transition={{ delay: gone ? 0.45 + i * 0.07 : 0, duration: gone ? 0.75 : 0.25, ease: [0.3, 0, 0.5, 1] }}
                animate={gone ? { x: ({ poster: -170, builder: 0, thief: 170 } as const)[to], y: [0, -60, 230], opacity: [1, 1, 0] } : { x: 0, y: 0, opacity: 1 }}>
                <circle cx={x} cy={y} r="29" fill={tokens.sun} stroke="#E0AC2B" strokeWidth="4" />
                <text x={x} y={y + 10} textAnchor="middle" fontSize="28" fontWeight="800" fill={tokens.navy} fontFamily="Inter, sans-serif">₳</text>
              </motion.g>
            );
          })}
          {/* the door */}
          <motion.g initial={false} animate={{ scaleX: opened ? 0.08 : 1 }} transition={{ duration: reduce ? 0 : 0.5, ease: [0.6, 0, 0.3, 1] }} style={{ originX: '62px', originY: '180px', transformBox: 'view-box' as any }}>
            <rect x="62" y="48" width="276" height="266" rx="16" fill={tokens.cardano} />
            <rect x="80" y="66" width="240" height="230" rx="10" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="3" />
            {[[94, 80], [306, 80], [94, 282], [306, 282]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="rgba(255,255,255,.35)" />)}
            <circle cx="200" cy="181" r="70" fill="#EEF1FB" />
            <circle cx="200" cy="181" r="70" fill="none" stroke={tokens.navy} strokeWidth="7" />
            <motion.g initial={false} animate={{ rotate: busy ? 340 : opened ? 90 : 0 }} transition={{ duration: reduce ? 0 : busy ? 0.7 : 0.35, ease: 'easeInOut' }} style={{ originX: '200px', originY: '181px', transformBox: 'view-box' as any }}>
              {Array.from({ length: 24 }, (_, i) => <line key={i} x1="200" x2="200" y1="117" y2={i % 6 ? 124 : 131} stroke={tokens.navy} strokeWidth="3" transform={`rotate(${i * 15} 200 181)`} />)}
              {[0, 60, 120].map((r) => <rect key={r} x="152" y="176" width="96" height="10" rx="5" fill={tokens.navy} transform={`rotate(${r} 200 181)`} />)}
              <circle cx="200" cy="181" r="19" fill={tokens.sun} stroke={tokens.navy} strokeWidth="6" />
            </motion.g>
          </motion.g>
        </svg>
      </motion.div>
      <AnimatePresence>
        {result && !busy && (
          <motion.div key={`${result.opened}${result.ms}`} initial={reduce ? false : { scale: 2.4, opacity: 0, rotate: -24 }} animate={{ scale: 1, opacity: 1, rotate: -9 }} exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 24, delay: opened ? 0.9 : 0.05 }} style={{ position: 'absolute', left: 0, right: 0, top: '38%', display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
            <Box px={5} py={2} border="6px solid" borderColor={opened ? '#0F7A3D' : '#C4183C'} color={opened ? '#0F7A3D' : '#C4183C'} bg="rgba(255,255,255,.95)" borderRadius="14px"
              fontFamily="heading" fontWeight={900} fontSize={{ base: '3xl', md: '4xl' }} letterSpacing="-0.03em" lineHeight="1.1">{opened ? 'ALLOWED' : 'REFUSED'}</Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
};

const RED = '#E4476B', GREEN = '#17A34A';

const TryToBreakItPage = () => {
  const [a, setA] = useState<Attempt>(START);
  const [two, setTwo] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const lab = useRef<Promise<Lab> | null>(null);
  const all = useMemo(everyAttempt, []);
  const [seen, setSeen] = useState<Record<number, boolean>>({});
  const [sweeping, setSweeping] = useState(false);
  const [posting, setPosting] = useState<'copied' | 'by hand' | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const alive = useRef(true);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  // Links from GitHub point at a section, which isn't there until this page has loaded.
  useEffect(() => { if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, []);
  useEffect(() => { document.title = 'Try to break it | Gigsy'; return () => { document.title = 'Gigsy'; }; }, []);
  const getLab = () => (lab.current ??= openLab().catch((e) => { lab.current = null; throw e; }));

  const run = useCallback(async (next: Attempt | 'two') => {
    setProblem(''); setResult(null); setBusy(true);
    try {
      const l = await getLab();
      const [v] = await Promise.all([next === 'two' ? l.twoForOne() : l.attempt(next), new Promise((r) => setTimeout(r, 650))]);
      if (!alive.current) return;
      setResult({ ...v, two: next === 'two' });
      if (next !== 'two') setSeen((s) => ({ ...s, [all.findIndex((x) => same(x, next))]: v.opened }));
    } catch (e: any) {
      if (alive.current) setProblem(`The practice chain didn't start in this browser. ${String(e?.message ?? e).slice(0, 140)}`);
    } finally {
      if (alive.current) setBusy(false);
    }
  }, [all]);

  const post = async () => {
    let how: 'copied' | 'by hand' = 'copied';
    try { await navigator.clipboard.writeText(asComment(a, two)); } catch { how = 'by hand'; }
    setPosting(how);
    window.open(`${THREAD}#new_comment_field`, '_blank', 'noopener');
  };

  const change = (part: Partial<Attempt>) => {
    setPosting(null); setTwo(false); setResult(null);
    setA((old) => { const n = { ...old, ...part }; return n.move === 'refund' ? { ...n, winner: 'poster' } : n; });
  };
  const pick = (c: Attempt | 'two') => {
    setPosting(null); setTwo(c === 'two');
    if (c !== 'two') setA(c); else setA({ ...START, signer: 'poster', winner: 'builder', paidTo: 'builder' });
    run(c);
    stage.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const sweep = async () => {
    if (sweeping) return;
    setSweeping(true); setSeen({}); setProblem('');
    try {
      const l = await getLab();
      let batch: Record<number, boolean> = {};
      // Scattered order, so the picture fills in evenly instead of row by row.
      for (let k = 0; k < all.length; k++) {
        const i = (k * 131) % all.length;
        batch[i] = (await l.attempt(all[i])).opened;
        if (k % 3 === 2 || k === all.length - 1) {
          const done = batch; batch = {};
          if (!alive.current) return;
          setSeen((s) => ({ ...s, ...done }));
          await new Promise((r) => setTimeout(r, 0));
        }
      }
    } catch (e: any) {
      if (alive.current) setProblem(`Stopped: ${String(e?.message ?? e).slice(0, 140)}`);
    } finally {
      if (alive.current) setSweeping(false);
    }
  };

  const tried = Object.keys(seen).length, opened = Object.values(seen).filter(Boolean).length, finished = tried === all.length;
  const rules = rulesFor(a);
  const stopped = result && !result.opened ? (result.two ? rules[0] : rules.find((r) => !r.holds(a))) : undefined;
  const chosen = all.findIndex((x) => same(x, a));

  return (
    <Box pb={24} overflowX="hidden">
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 14 }}>
        <WaysIn />

        <CrackTheSafes />

        <Heading as="h2" id="attack" scrollMarginTop="110px" fontSize={{ base: '4xl', md: '6xl' }} mt={{ base: 14, md: 20 }} mb={4}>Build an attack</Heading>
        <Text fontSize="lg" color="muted" maxW="60ch" mb={{ base: 8, md: 12 }}>
          Change the yellow words and send it. It runs here in your browser, against the real contract, on a practice chain. If you like your
          attack, post it on GitHub and the bot will score it.
        </Text>

        <SimpleGrid ref={stage} columns={{ base: 1, lg: 2 }} spacing={{ base: 8, lg: 12 }} alignItems="center" scrollMarginTop="110px">
          <Box>
            <Safe busy={busy} result={result} to={a.paidTo} amount={a.amount} />
            <Flex justify="space-between" maxW="400px" mx="auto" mt={3}>
              {(['poster', 'builder', 'thief'] as Who[]).map((w) => {
                const got = !!result?.opened && a.paidTo === w;
                return (
                  <Box key={w} textAlign="center" w="32%" py={2} borderRadius="lg" bg={got ? 'mint' : 'transparent'} transition="background .3s 1.1s">
                    <Text fontWeight={700}>{w === 'poster' ? 'Poster' : w === 'builder' ? 'Builder' : 'Thief'}</Text>
                    <Text fontSize="sm" color="muted">{got ? `gets ${a.amount === 'half' ? REWARD_ADA / 2 : REWARD_ADA} ₳` : w === 'poster' ? 'locked the reward' : w === 'builder' ? 'did the work' : 'did nothing'}</Text>
                  </Box>
                );
              })}
            </Flex>
          </Box>

          <Stack spacing={6}>
            <Box fontSize={{ base: 'xl', md: '2xl' }} lineHeight="2.2" fontWeight={500} bg="white" borderRadius="2xl" p={{ base: 5, md: 8 }} boxShadow="card">
              <Blank label="Who signs" value={a.signer} options={SIGNER} onChange={(signer) => change({ signer })} />{' '}
              <Blank label="What for" value={a.move} options={{ award: 'an award to', refund: 'a refund' }} onChange={(move) => change({ move, winner: move === 'award' ? 'builder' : 'poster' })} />
              {a.move === 'award' && <>{' '}<Blank label="Named winner" value={a.winner} options={WHO} onChange={(winner) => change({ winner })} /></>}, paying{' '}
              <Blank label="Who is paid" value={a.paidTo} options={WHO} onChange={(paidTo) => change({ paidTo })} />{' '}
              <Blank label="How much" value={a.amount} options={AMOUNT} onChange={(amount) => change({ amount })} />,{' '}
              <Blank label="When" value={a.time} options={TIME} onChange={(time) => change({ time })} />.
              {two && <Text fontSize="md" color="muted" lineHeight="1.5" mt={2}>And the same payment is meant to settle a second bounty too.</Text>}
            </Box>
            <HStack spacing={4} flexWrap="wrap">
              <Button size="lg" onClick={() => run(two ? 'two' : a)} isLoading={busy} loadingText="Asking the contract">Send it to the contract</Button>
              <Button size="lg" variant="outline" onClick={post}>Post it on GitHub</Button>
            </HStack>
            {posting && (
              <Box bg="mint" borderRadius="xl" p={5}>
                <Text fontWeight={600} mb={3}>{posting === 'copied' ? 'Copied. Paste it into the comment box on GitHub and press Comment.' : 'Copy this, then paste it into the comment box on GitHub.'}</Text>
                <Box as="pre" fontSize="13px" bg="white" borderRadius="lg" p={3} mb={3} userSelect="all">{asComment(a, two)}</Box>
                <Link href={THREAD} isExternal fontWeight={600}>Open the thread again</Link>
              </Box>
            )}
            <Box role="status" aria-live="polite" minH="176px">
              {problem ? <Text color="#C4183C">{problem}</Text> : (
                <Stack as="ul" listStyleType="none" spacing={2}>
                  {rules.map((r) => {
                    const known = !!result, good = result?.two ? r.id !== 'one' : r.holds(a), blame = stopped?.id === r.id;
                    return (
                      <Flex as="li" key={r.id} gap={3} align="flex-start" px={4} py={2.5} borderRadius="lg" bg={blame ? '#FFE3EA' : 'white'} opacity={known || busy ? 1 : 0.75} transition="background .3s">
                        <Box flex="0 0 22px" h="22px" mt="1px" borderRadius="full" bg={!known ? 'line' : good ? GREEN : RED} color="white" display="grid" placeItems="center" fontSize="13px" fontWeight={800} aria-label={!known ? 'not checked yet' : good ? 'holds' : 'fails'}>{!known ? '' : good ? '✓' : '✕'}</Box>
                        <Box minW={0}>
                          <Text fontWeight={600} lineHeight="1.4">{r.says}</Text>
                          <Text as="code" fontSize="12.5px" color="muted" fontFamily="ui-monospace, Menlo, Consolas, monospace" sx={{ overflowWrap: 'anywhere' }}>{r.code}</Text>
                        </Box>
                      </Flex>
                    );
                  })}
                </Stack>
              )}
            </Box>
          </Stack>
        </SimpleGrid>

        <Heading as="h2" fontSize={{ base: '3xl', md: '4xl' }} mt={{ base: 14, md: 20 }} mb={6}>Need ideas?</Heading>
        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={{ base: 3, md: 5 }}>
          {CRIMES.map((c, i) => (
            <Box as="button" type="button" key={c.title} onClick={() => pick(c.a)} disabled={busy || sweeping} textAlign="left" bg={c.bg} p={{ base: 4, md: 5 }} borderRadius="xl" boxShadow="card"
              transform={`rotate(${[-1.2, 0.9, -0.7, 1.1][i % 4]}deg)`} transition="transform .2s, box-shadow .2s" _hover={{ transform: 'rotate(0) translateY(-4px)', boxShadow: 'lift' }}>
              <Text fontFamily="heading" fontWeight={700} fontSize={{ base: 'md', md: 'lg' }} letterSpacing="-0.02em" mb={1.5}>{c.title}</Text>
              <Text fontSize="sm" lineHeight="1.5">{c.body}</Text>
            </Box>
          ))}
        </SimpleGrid>

        <BringYourAgent />

        <RealChallenge />

        <Flex mt={{ base: 14, md: 20 }} gap={{ base: 6, lg: 12 }} direction={{ base: 'column', lg: 'row' }} align={{ lg: 'center' }}>
          <Stack flex="0 0 auto" w={{ lg: '340px' }} spacing={4}>
            <Heading as="h2" fontSize={{ base: '3xl', md: '4xl' }}>Our own test: all {all.length}</Heading>
            <Text color="muted">
              {finished
                ? `${all.length - opened} refused, ${opened} allowed. Every one it allowed was signed by the poster, and either paid the named winner in full or came after the deadline.`
                : 'Every attack you can build above, each sent to the real contract. Tap a square to see what it tried.'}
            </Text>
            <Button alignSelf="flex-start" size="lg" variant={finished ? 'outline' : 'solid'} onClick={sweep} isLoading={sweeping} loadingText={`${tried} of ${all.length}`} isDisabled={busy}>
              {finished ? 'Run them again' : 'Try every one'}
            </Button>
            <HStack spacing={5} fontSize="sm" color="muted">
              <HStack><Box w="12px" h="12px" borderRadius="3px" bg={RED} /><Text>Refused</Text></HStack><HStack><Box w="12px" h="12px" borderRadius="3px" bg={GREEN} /><Text>Allowed</Text></HStack>
            </HStack>
          </Stack>
          <Box flex="1" minW={0}>
            <Box display="grid" gridTemplateColumns={{ base: 'repeat(18, 1fr)', md: 'repeat(27, 1fr)' }} gap={{ base: '3px', md: '4px' }} onMouseLeave={() => setHover(null)}>
              {all.map((x, i) => (
                <Box as="button" type="button" key={i} tabIndex={-1} aria-label={sentence(x)} onMouseEnter={() => setHover(i)} onClick={() => { setHover(i); setTwo(false); setResult(null); setA(x); }}
                  sx={{ aspectRatio: '1' }} borderRadius={{ base: '3px', md: '5px' }} transition="background .25s, transform .25s"
                  bg={!(i in seen) ? 'line' : seen[i] ? GREEN : RED} transform={hover === i ? 'scale(1.35)' : i in seen && seen[i] ? 'scale(1.08)' : undefined}
                  outline={chosen === i ? `2px solid ${tokens.navy}` : undefined} outlineOffset="1px" />
              ))}
            </Box>
            <Text mt={4} minH="3em" color="muted">{hover !== null ? `${sentence(all[hover])}${hover in seen ? (seen[hover] ? ' Allowed.' : ' Refused.') : ''}` : ''}</Text>
          </Box>
        </Flex>

        <Box mt={{ base: 12, md: 16 }} p={{ base: 6, md: 8 }} bg="white" borderRadius="2xl" maxW="80ch">
          <Text fontWeight={700} mb={2}>What this doesn't prove</Text>
          <Text color="muted">
            The practice attacks are the ones we thought of. The contract hasn't had an outside audit yet, and it can't tell if a poster awards a
            second wallet of their own. A safe nobody has opened yet isn't a safe that can't be opened.
          </Text>
        </Box>
      </Container>
    </Box>
  );
};

export default TryToBreakItPage;
