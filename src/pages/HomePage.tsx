import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Link,
  SimpleGrid,
  Stack,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { getBounties, getPlatformStats, Bounty, PlatformStats } from '../supabase/content';
import { bountyReward, bountyToItem, formatAdaAmount } from '../components/bounty/bountyItem';
import { CHALLENGES_ONLY } from '../config/focus';
import PinCard, { LedgerItem } from '../components/listing/PinCard';
import { CardBoard } from '../components/listing/ListingPage';
import { tokens } from '../theme/enhanced-theme';
import { useLockedEscrows } from '../utils/escrowCheck';

const ex = (id: string, title: string, subtitle: string, amount: string): LedgerItem =>
  ({ id, href: '/bounties', title, subtitle, when: '', amount, searchText: '' });

// Fill the board while there are not enough real open bounties. Each one
// carries an "Example" chip so nobody mistakes it for a live bounty.
const EXAMPLES: LedgerItem[] = [
  ex('ex-1', 'Property tests for a Plutus V3 validator', 'A DeFi team', '250 ₳'),
  ex('ex-2', 'Design a wallet onboarding flow', 'A wallet team', '400 ₳'),
  ex('ex-3', 'Write docs for a CIP-30 SDK', 'A tooling team', '120 ₳'),
  ex('ex-4', 'Indexer for CIP-68 metadata', 'An infra team', '600 ₳'),
  ex('ex-5', 'Logo for a stake pool', 'A stake pool operator', '80 ₳'),
  ex('ex-6', 'Translate a dApp into Spanish', 'A DEX team', '90 ₳'),
  ex('ex-7', 'Fix a Lucid fee bug', 'An NFT studio', '150 ₳'),
  ex('ex-8', 'Explainer video on staking', 'A community fund', '300 ₳'),
  ex('ex-9', 'Audit a minting policy', 'A launchpad', '900 ₳'),
  ex('ex-10', 'Discord bot for DRep votes', 'A governance group', '200 ₳'),
  ex('ex-11', 'Landing page for a DAO', 'A DAO', '350 ₳'),
];

interface Slot { left: string; top: string; rotate: number; bg: string; size: 'md' | 'sm'; xl?: boolean }

// Where cards are pinned around the headline. The headline owns the middle
// band (about 34% to 60% of the height); slots marked xl only appear on wide
// screens, where there is room beside it.
const SLOTS: Slot[] = [
  { left: '1.5%', top: '3%', rotate: -7, bg: tokens.sun, size: 'md' },
  { left: 'calc(99% - 220px)', top: '1%', rotate: 6, bg: tokens.sky, size: 'md' },
  { left: '1%', top: '66%', rotate: 5, bg: tokens.blush, size: 'md' },
  { left: 'calc(99.5% - 220px)', top: '64%', rotate: -5, bg: tokens.mint, size: 'md' },
  { left: 'calc(50% - 90px)', top: '0%', rotate: -3, bg: '#FFFFFF', size: 'sm' },
  { left: '22.5%', top: '7%', rotate: 4, bg: tokens.mint, size: 'sm' },
  { left: 'calc(79% - 180px)', top: '5%', rotate: -4, bg: tokens.blush, size: 'sm' },
  { left: '0%', top: '36%', rotate: 3, bg: tokens.sky, size: 'sm', xl: true },
  { left: 'calc(100% - 180px)', top: '35%', rotate: -6, bg: tokens.sun, size: 'sm', xl: true },
  { left: '15%', top: '76%', rotate: -4, bg: '#FFFFFF', size: 'sm', xl: true },
  { left: 'calc(85% - 180px)', top: '78%', rotate: 5, bg: tokens.sky, size: 'sm', xl: true },
];

const STEPS = [
  {
    title: 'The poster locks the reward',
    body: 'Publishing a paid bounty sends its ADA to the Gigsy escrow script, with a refund deadline. Anyone can check it on-chain.',
    bg: tokens.sun,
  },
  {
    title: 'You do the work',
    body: 'The reward cannot move while you work. The poster can only award it, or wait until the deadline to take it back.',
    bg: tokens.sky,
  },
  {
    title: 'The script pays you',
    body: 'When you are awarded, the script releases the funds only if your address receives the full amount.',
    bg: tokens.mint,
  },
];

const MORE = [
  { title: 'Projects', to: '/projects', body: 'Longer engagements with teams building on Cardano.', bg: tokens.blush },
  { title: 'Grants', to: '/grants', body: 'Funding programmes for ecosystem and public-good work.', bg: tokens.sky },
  { title: 'Hackathons', to: '/hackathons', body: 'Upcoming events with their tracks and prizes.', bg: tokens.sun },
];

const INTRO = CHALLENGES_ONLY
  ? "Bounties are coming soon, once the escrow is ready to hold them. For now, try to break it."
  : 'Rewards can be locked on-chain before you start, so the money is there when you finish.';

const MotionBox = motion(Box);

/** Something pinned to the hero board: it drops in on load and can be dragged. */
const Pinned = ({ left, top, rotate, width, index, boardRef, children, label }: {
  left: string; top: string; rotate: number; width: string; index: number;
  boardRef: React.RefObject<HTMLDivElement>; children: React.ReactNode; label?: string;
}) => {
  const reduce = useReducedMotion();
  const dragged = useRef(false);
  const [z, setZ] = useState(2);
  return (
    <MotionBox
      position="absolute"
      left={left}
      top={top}
      w={width}
      zIndex={z}
      cursor="grab"
      aria-label={label}
      drag
      dragMomentum={false}
      dragConstraints={boardRef}
      dragElastic={0.08}
      whileHover={reduce ? undefined : { rotate: rotate + (rotate >= 0 ? 2 : -2), scale: 1.02 }}
      whileDrag={{ scale: 1.06, rotate: 0, cursor: 'grabbing' }}
      onDragStart={() => { dragged.current = true; setZ(40 + index); }}
      onDragEnd={() => { setTimeout(() => { dragged.current = false; }, 0); }}
      onClickCapture={(e: React.MouseEvent) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); } }}
      onDragStartCapture={(e: React.DragEvent) => e.preventDefault()}
      initial={reduce ? false : { opacity: 0, y: -70, rotate: rotate * 2.5 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{ delay: reduce ? 0 : 0.1 + index * 0.06, type: 'spring', stiffness: 260, damping: 17 }}
    >
      {children}
    </MotionBox>
  );
};

/** A strip of tape across the top of a card. */
const Tape = ({ tilt }: { tilt: number }) => (
  <Box
    position="absolute"
    top="-11px"
    left="50%"
    w="64px"
    h="22px"
    bg="rgba(255,255,255,0.65)"
    border="1px solid rgba(11,27,77,0.06)"
    transform={`translateX(-50%) rotate(${tilt}deg)`}
    zIndex={1}
    pointerEvents="none"
  />
);

/** "bounty" sits on a swipe of highlighter that paints in on load. */
const Highlight = ({ children }: { children: React.ReactNode }) => {
  const reduce = useReducedMotion();
  return (
    <Box as="span" position="relative" display="inline-block" whiteSpace="nowrap">
      <MotionBox
        as="span"
        aria-hidden
        position="absolute"
        left="-0.08em"
        right="-0.12em"
        top="52%"
        h="0.42em"
        bg="sun"
        borderRadius="0.12em 0.3em 0.18em 0.35em"
        style={{ originX: 0, rotate: -2 }}
        initial={reduce ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.75, duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
        zIndex={-1}
      />
      {children}
    </Box>
  );
};

/** "ADA" gets a quick hand-drawn loop around it, drawn just after the highlight. */
const Circled = ({ children }: { children: React.ReactNode }) => {
  const reduce = useReducedMotion();
  return (
    <Box as="span" position="relative" display="inline-block" whiteSpace="nowrap">
      {children}
      <Box
        as="svg"
        aria-hidden
        viewBox="0 0 200 80"
        preserveAspectRatio="none"
        position="absolute"
        left="-14%"
        top="-12%"
        w="128%"
        h="128%"
        overflow="visible"
        pointerEvents="none"
      >
        <motion.path
          d="M24 46 C16 18 118 4 178 22 C206 31 198 66 122 73 C62 79 6 68 12 42 C16 26 64 12 116 11"
          fill="none"
          stroke={tokens.navy}
          strokeWidth={3.2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.2, duration: 0.7, ease: 'easeInOut' }}
        />
      </Box>
    </Box>
  );
};

const HeadlineText = ({ stacked }: { stacked?: boolean }) => (
  <>
    Pick a <Highlight>bounty.</Highlight>{stacked ? <br /> : ' '}Get paid in <Circled>ADA.</Circled>
  </>
);

// Escrow total is read from the chain (everything at the script), not the database.
const statsSentence = (s: PlatformStats, lockedAda: number) => {
  const parts = [`${s.openBounties} open ${s.openBounties === 1 ? 'bounty' : 'bounties'}`];
  if (lockedAda > 0) parts.push(`${formatAdaAmount(lockedAda)} in escrow`);
  parts.push(`${s.builders} ${s.builders === 1 ? 'builder' : 'builders'}`);
  return parts.join(', ');
};

const HomePage = () => {
  const location = useLocation();
  const boardRef = useRef<HTMLDivElement>(null);
  // Only mount the draggable board when it is visible: framer measures the
  // drag bounds on mount, and a hidden board measures as zero.
  const width = useBreakpointValue({ base: 'narrow', lg: 'wide', xl: 'xl' }, { ssr: false });
  const wide = width === 'wide' || width === 'xl';
  const [bounties, setBounties] = useState<Bounty[] | null>(null);
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    getBounties({ status: 'open', limit: 11 }).then(setBounties).catch(() => setBounties([]));
    getPlatformStats().then(setStats).catch(() => setStats(null));
  }, []);

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [location.hash]);

  const locked = useLockedEscrows();
  // Only locks that pass the full check (amount, terms, deadline) count.
  const lockedAda = useMemo(() => (bounties ?? [])
    .filter((b) => b.status === 'open' && bountyReward(b, locked ?? null).escrowed)
    .reduce((sum, b) => sum + Number(b.contract_amount ?? 0), 0), [bounties, locked]);
  const real = useMemo(() => (bounties ?? []).map((b) => bountyToItem(b, locked ?? null)), [bounties, locked]);
  const example = bounties !== null && real.length === 0;
  const slots = SLOTS.filter((sl) => width === 'xl' || !sl.xl);
  // Real bounties first, then labelled examples to fill the rest of the board.
  const boardItems = [...real, ...EXAMPLES].slice(0, slots.length);
  const isExample = (item: LedgerItem) => item.id.startsWith('ex-');

  const ctas = (
    <HStack spacing={3} justify="center" flexWrap="wrap">
      {CHALLENGES_ONLY
        ? <Button as={RouterLink} to="/challenges/new" size="lg">Post a challenge</Button>
        : <><Button as={RouterLink} to="/bounties" size="lg">Browse bounties</Button><Button as={RouterLink} to="/post-bounty" size="lg" variant="outline">Post a bounty</Button></>}
      <Button as={RouterLink} to="/challenges" size="lg" iconSpacing={3} bg="sun" color="navy" _hover={{ bg: 'navy', color: 'white' }}
        leftIcon={<Box as="span" w="10px" h="10px" borderRadius="full" bg="#D6204A" sx={{
          '@keyframes live': { '0%': { boxShadow: '0 0 0 0 rgba(214,32,74,.55)' }, '70%, 100%': { boxShadow: '0 0 0 9px rgba(214,32,74,0)' } },
          animation: 'live 1.8s ease-out infinite',
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }} />}>Live challenges</Button>
    </HStack>
  );

  return (
    <Box overflowX="hidden">
      {/* Hero: desktop board */}
      {wide ? (
      <Box ref={boardRef} position="relative" h="760px" maxW="1440px" mx="auto">
        <Heading
          as="h1"
          position="absolute"
          left="50%"
          top="46%"
          transform="translate(-50%, -50%)"
          textAlign="center"
          w="100%"
          px={8}
          fontSize={{ lg: '7xl', '2xl': '8xl' }}
          lineHeight="0.95"
          letterSpacing="-0.045em"
          pointerEvents="none"
          zIndex={30}
          sx={{ isolation: 'isolate' }}
        >
          <HeadlineText stacked />
        </Heading>
        {bounties !== null && boardItems.map((item, i) => {
          const sl = slots[i];
          return (
            <Pinned key={item.id} left={sl.left} top={sl.top} rotate={sl.rotate} width={sl.size === 'sm' ? '180px' : '220px'} index={i} boardRef={boardRef}>
              <Tape tilt={-sl.rotate} />
              <Box sx={{ '& > a': { bg: isExample(item) ? sl.bg : undefined } }}>
                <PinCard item={item} example={isExample(item)} size={sl.size} />
              </Box>
            </Pinned>
          );
        })}
        <Stack position="absolute" left="50%" bottom="24px" transform="translateX(-50%)" align="center" spacing={5} zIndex={30} w="min(560px, 90%)" textAlign="center">
          <Text fontSize="lg" color="muted">
            {INTRO}
          </Text>
          {ctas}
          <Text fontSize="sm" color="muted">
            {stats && !example ? `${statsSentence(stats, lockedAda)}. ` : ''}{boardItems.some((x) => isExample(x) || x.tag === 'Sample') ? `Cards marked ${boardItems.some(isExample) ? 'Example' : 'Sample'} are made up. ` : ''}Drag the cards around.
          </Text>
        </Stack>
      </Box>

      ) : (
      <>
      {/* Hero: mobile */}
      <Stack spacing={6} px={4} pt={{ base: 8, md: 14 }} pb={4} textAlign="center" maxW="44rem" mx="auto">
        <Heading as="h1" fontSize={{ base: '2.6rem', sm: '5xl', md: '7xl' }} lineHeight="0.95" letterSpacing="-0.045em" sx={{ isolation: 'isolate' }}><HeadlineText stacked /></Heading>
        <Text fontSize="md" color="muted">{INTRO}</Text>
        {ctas}
      </Stack>
      <Flex gap={4} overflowX="auto" px={4} py={8} sx={{ scrollSnapType: 'x mandatory' }}>
        {boardItems.slice(0, 7).map((item, i) => (
          <Box key={item.id} flex={{ base: '0 0 72%', md: '0 0 40%' }} pt={3} sx={{ scrollSnapAlign: 'center', '& > a': { bg: isExample(item) ? SLOTS[i].bg : undefined } }}>
            <PinCard item={item} example={isExample(item)} rotate={SLOTS[i].rotate / 2} />
          </Box>
        ))}
      </Flex>

      </>
      )}

      {/* Latest bounties, when there are more than the board holds */}
      {real.length > SLOTS.length && (
        <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 10, md: 16 }}>
          <Flex justify="space-between" align="baseline" mb={8}>
            <Heading as="h2" fontSize={{ base: '3xl', md: '4xl' }}>Fresh on the board</Heading>
            <Link as={RouterLink} to="/bounties" fontWeight={600}>All bounties</Link>
          </Flex>
          <CardBoard items={real.slice(SLOTS.length)} />
        </Container>
      )}

      {/* How escrow works */}
      <Container id="escrow" maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 12, md: 16 }} scrollMarginTop="120px">
        <Heading as="h2" fontSize={{ base: '3xl', md: '5xl' }} mb={4}>How escrow works</Heading>
        <Text fontSize="lg" color="muted" maxW="56ch" mb={10}>
          A small Plutus V3 script holds each reward and checks every payout itself. It hasn't been audited, and people have
          been invited to break it, so it only holds test ADA.
        </Text>
        <SimpleGrid as="ol" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={6}>
          {STEPS.map((step, i) => (
            <Stack as="li" key={step.title} bg={step.bg} p={7} borderRadius="2xl" spacing={3} transform={`rotate(${[-1, 0.8, -0.6][i]}deg)`}>
              <Text fontFamily="heading" fontWeight={900} fontSize="5xl" lineHeight="1" color="navy">{i + 1}</Text>
              <Text fontFamily="heading" fontWeight={700} fontSize="xl" letterSpacing="-0.02em">{step.title}</Text>
              <Text lineHeight="1.6">{step.body}</Text>
            </Stack>
          ))}
        </SimpleGrid>
        <Flex mt={10} gap={4} align="center" flexWrap="wrap">
          <Button as={RouterLink} to="/round-2" size="lg">See how it held up</Button>
          <Text color="muted">Two people broke the first version. Then we asked everybody to find a hole in the new one, or make it cheaper.</Text>
        </Flex>
      </Container>

      {/* More than bounties */}
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 14, md: 24 }}>
        <Heading as="h2" fontSize={{ base: '3xl', md: '5xl' }} mb={10}>More ways to work on Cardano</Heading>
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
          {MORE.map((m) => (
            <Stack
              key={m.to}
              as={RouterLink}
              to={m.to}
              bg="white"
              p={7}
              borderRadius="2xl"
              spacing={3}
              borderTop="10px solid"
              borderColor={m.bg}
              _hover={{ boxShadow: 'card', textDecoration: 'none' }}
            >
              <Text fontFamily="heading" fontWeight={700} fontSize="2xl" color="cardano" letterSpacing="-0.03em">{m.title}</Text>
              <Text color="muted">{m.body}</Text>
            </Stack>
          ))}
        </SimpleGrid>
      </Container>

      {/* For posters */}
      <Container maxW="1200px" px={{ base: 4, md: 8 }} pt={{ base: 14, md: 24 }}>
        <Stack bg="cardano" color="white" p={{ base: 8, md: 14 }} borderRadius="3xl" spacing={6} align={{ base: 'flex-start', md: 'center' }} textAlign={{ base: 'left', md: 'center' }}>
          <Heading as="h2" color="white" fontSize={{ base: '3xl', md: '5xl' }}>Got work that needs doing?</Heading>
          <Text fontSize="lg" maxW="50ch" opacity={0.9}>
            Describe it, set a reward of 2 ADA or more and a deadline, and sign one transaction. Builders see the locked
            amount on your card.
          </Text>
          {CHALLENGES_ONLY ? <Button size="lg" bg="sun" color="navy" isDisabled _disabled={{ opacity: 1, cursor: 'default' }}>Coming soon</Button> : <Button as={RouterLink} to="/post-bounty" size="lg" bg="sun" color="navy" _hover={{ bg: 'white' }}>
            Post a bounty
          </Button>}
        </Stack>
      </Container>
    </Box>
  );
};

export default HomePage;
