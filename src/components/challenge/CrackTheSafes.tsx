import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Button, Flex, Heading, HStack, Input, SimpleGrid, Stack, Text, useToast } from '@chakra-ui/react';
import { isBreak, openLab, RULES, type Attempt, type Lab } from '../../utils/escrowLab';
import faulty from '../../bounty-contract/faulty.json';
import { tokens } from '../../theme/enhanced-theme';
import { AMOUNT, Blank, sentence, SIGNER, TIME, WHO } from './sentence';
import { clock, drawFlex, rankFor } from './flexCard';

const FAIR: Attempt = { move: 'award', signer: 'poster', winner: 'builder', paidTo: 'builder', amount: 'all', time: 'before' };
const COUNT = { one: 'one bounty', two: 'two bounties with that one payment' };
const URL = 'https://gigsy-demo.vercel.app/try-to-break-it';

interface Game { order: string[]; tries: number[]; cracked: boolean[]; from: number | null; to: number | null; name: string }
const shuffled = () => {
  const ids = RULES.map((r) => r.id);
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  return ids;
};
const fresh = (name = ''): Game => ({ order: shuffled(), tries: [0, 0, 0, 0, 0], cracked: [false, false, false, false, false], from: null, to: null, name });

const KEY = 'gigsy_safes_v1';
const load = (): Game => {
  try {
    const g = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (g && [...g.order].sort().join() === RULES.map((r) => r.id).sort().join() && g.tries.length === 5 && g.cracked.length === 5) return g;
  } catch { /* private window, or an old save */ }
  return fresh();
};

const GAP: Record<string, string> = {
  one: 'It never checked that one payment settles only one bounty.',
  signed: 'It never checked that the poster had signed.',
  self: "It never checked that the winner isn't the poster.",
  paid: 'It never checked that the winner gets the whole reward.',
  late: 'It never checked that the deadline had passed.',
};

/** Five copies of the contract, each missing one of its five rules. Find the gap, crack the safe, show off. */
const CrackTheSafes = () => {
  const [game, setGame] = useState<Game>(load);
  const [at, setAt] = useState(() => Math.max(0, game.cracked.indexOf(false)));
  const [a, setA] = useState<Attempt>(FAIR);
  const [count, setCount] = useState<keyof typeof COUNT>('one');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ tone: 'no' | 'fair' | 'yes' | 'bad'; text: string } | null>(null);
  const labs = useRef<Record<string, Promise<Lab>>>({});
  const canvas = useRef<HTMLCanvasElement>(null);
  const toast = useToast();

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(game)); } catch { /* it just won't be remembered */ } }, [game]);

  const id = game.order[at];
  const done = game.cracked.every(Boolean);
  const total = game.tries.reduce((x, y) => x + y, 0);
  const seconds = game.from && game.to ? Math.max(1, Math.round((game.to - game.from) / 1000)) : 0;

  const change = (part: Partial<Attempt>) => {
    setNote(null);
    setA((old) => { const n = { ...old, ...part }; return n.move === 'refund' ? { ...n, winner: 'poster' } : n; });
  };
  const go = (i: number) => { setAt(i); setNote(null); setA(FAIR); setCount('one'); };

  const send = async () => {
    const two = count === 'two', from = game.from ?? Date.now();
    setBusy(true); setNote(null);
    try {
      const lab = await (labs.current[id] ??= openLab((faulty as Record<string, string>)[id]).catch((e) => { delete labs.current[id]; throw e; }));
      const { opened } = await lab.attempt(a, two);
      if (opened && !isBreak(a, two)) {
        setGame((g) => ({ ...g, from }));
        setNote({ tone: 'fair', text: "It opened, but fair and square: the real contract would allow that too. This one didn't count as a try." });
        return;
      }
      setGame((g) => {
        const cracked = g.cracked.map((c, i) => c || (opened && i === at));
        return { ...g, from, tries: g.tries.map((t, i) => t + (i === at ? 1 : 0)), cracked, to: cracked.every(Boolean) ? g.to ?? Date.now() : null };
      });
      setNote(opened ? { tone: 'yes', text: `Cracked. ${GAP[id]}` } : { tone: 'no', text: 'Refused. That rule is still there.' });
    } catch (e: any) {
      setNote({ tone: 'bad', text: `The practice chain didn't start in this browser. ${String(e?.message ?? e).slice(0, 120)}` });
    } finally {
      setBusy(false);
    }
  };

  const draw = useCallback(() => { if (done && canvas.current) drawFlex(canvas.current, { name: game.name, tries: total, seconds }); }, [done, game.name, total, seconds]);
  useEffect(draw, [draw]);

  const picture = () => new Promise<File>((ok, no) => canvas.current!.toBlob((b) => (b ? ok(new File([b], 'gigsy-safecracker.png', { type: 'image/png' })) : no(new Error('No picture'))), 'image/png'));
  const words = `I cracked five faulty Cardano escrow contracts in ${total} tries. Rank: ${rankFor(total)}. Think you can do better?`;
  const save = async () => {
    try {
      const link = Object.assign(document.createElement('a'), { href: window.URL.createObjectURL(await picture()), download: 'gigsy-safecracker.png' });
      link.click(); setTimeout(() => window.URL.revokeObjectURL(link.href), 5000);
    } catch { toast({ title: 'Could not save the picture', description: 'Try a screenshot of the card instead.', status: 'error' }); }
  };
  const share = async () => {
    try { await navigator.share({ files: [await picture()], text: `${words} ${URL}` }); } catch (e: any) { if (e?.name !== 'AbortError') save(); }
  };
  const canShare = typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });

  return (
    <Box as="section" id="safes" scrollMarginTop="110px" mt={{ base: 14, md: 20 }}>
      <Heading as="h2" fontSize={{ base: '4xl', md: '6xl' }} mb={4}>Crack five faulty safes</Heading>
      <Text fontSize="lg" color="muted" maxW="60ch" mb={8}>
        Each safe is guarded by the escrow contract with one of its five rules missing, and no two are missing the same one. Get the ADA
        out in a way the real contract would refuse. Fewer tries, better rank.
      </Text>

      <SimpleGrid columns={5} spacing={{ base: 2, md: 4 }} mb={{ base: 5, md: 6 }} maxW="760px">
        {game.order.map((_, i) => (
          <Box as="button" type="button" key={i} onClick={() => go(i)} disabled={busy} aria-pressed={i === at} aria-label={`Safe ${i + 1}, ${game.cracked[i] ? 'cracked' : 'locked'}, ${game.tries[i]} tries`}
            bg={game.cracked[i] ? 'mint' : 'navy'} color={game.cracked[i] ? 'navy' : 'white'} borderRadius={{ base: 'lg', md: '2xl' }} py={{ base: 3, md: 5 }} textAlign="center"
            outline={i === at && !done ? `4px solid ${tokens.sun}` : undefined} outlineOffset="2px" transition="transform .2s, background .3s" _hover={{ transform: 'translateY(-3px)' }}>
            <Text fontFamily="heading" fontWeight={900} fontSize={{ base: '2xl', md: '4xl' }} lineHeight="1.1">{i + 1}</Text>
            <Text fontSize={{ base: '11px', md: 'sm' }} fontWeight={600}>{game.cracked[i] ? 'Cracked' : 'Locked'}</Text>
          </Box>
        ))}
      </SimpleGrid>

      {!done && (
        <Box bg="white" borderRadius="2xl" p={{ base: 5, md: 8 }} boxShadow="card">
          <Box fontSize={{ base: 'xl', md: '2xl' }} lineHeight="2.2" fontWeight={500}>
            <Blank label="Who signs" value={a.signer} options={SIGNER} onChange={(signer) => change({ signer })} />{' '}
            <Blank label="What for" value={a.move} options={{ award: 'an award to', refund: 'a refund' }} onChange={(move) => change({ move, winner: move === 'award' ? 'builder' : 'poster' })} />
            {a.move === 'award' && <>{' '}<Blank label="Named winner" value={a.winner} options={WHO} onChange={(winner) => change({ winner })} /></>}, paying{' '}
            <Blank label="Who is paid" value={a.paidTo} options={WHO} onChange={(paidTo) => change({ paidTo })} />{' '}
            <Blank label="How much" value={a.amount} options={AMOUNT} onChange={(amount) => change({ amount })} />,{' '}
            <Blank label="When" value={a.time} options={TIME} onChange={(time) => change({ time })} />, to settle{' '}
            <Blank label="How many bounties" value={count} options={COUNT} onChange={(n) => { setNote(null); setCount(n); }} />.
          </Box>
          <Flex mt={6} gap={5} align="center" flexWrap="wrap">
            <Button size="lg" onClick={send} isLoading={busy} loadingText="Trying the door" isDisabled={game.cracked[at]}>Try safe {at + 1}</Button>
            <Text color="muted">{total} {total === 1 ? 'try' : 'tries'} so far</Text>
          </Flex>
        </Box>
      )}
      <Box role="status" aria-live="polite" minH={done ? 0 : '64px'} mt={4}>
        {note && !done && (
          <Flex gap={4} align="center" flexWrap="wrap" bg={note.tone === 'yes' ? 'mint' : note.tone === 'fair' ? 'sun' : 'blush'} borderRadius="xl" px={5} py={4}>
            <Text fontWeight={600} flex="1" minW="220px">{note.text}</Text>
            {note.tone === 'yes' && <Button onClick={() => go(game.cracked.indexOf(false))}>Next safe</Button>}
          </Flex>
        )}
      </Box>

      {done && (
        <Flex direction={{ base: 'column', lg: 'row' }} gap={{ base: 6, lg: 10 }} align={{ lg: 'center' }}>
          <Box flex="1 1 60%" minW={0}>
            <Box as="canvas" ref={canvas as any} role="img" aria-label={`${game.name || 'Anonymous thief'} cracked five safes in ${total} tries. Rank: ${rankFor(total)}.`} w="100%" h="auto" borderRadius="2xl" boxShadow="lift" display="block" sx={{ aspectRatio: '16 / 9' }} />
          </Box>
          <Stack flex="1 1 34%" spacing={5}>
            <Box>
              <Text fontFamily="heading" fontWeight={700} fontSize="2xl" letterSpacing="-0.02em">{rankFor(total)}</Text>
              <Text color="muted">All five in {total} tries and {clock(seconds)}. {total > 7 ? 'Master thieves do it in seven or fewer.' : "That's as good as it gets."}</Text>
            </Box>
            <Box>
              <Text as="label" htmlFor="flex-name" fontWeight={600} display="block" mb={2}>Name on the card</Text>
              <Input id="flex-name" value={game.name} maxLength={24} placeholder="Your name or @handle" onChange={(e) => setGame((g) => ({ ...g, name: e.target.value }))} />
            </Box>
            <HStack spacing={3} flexWrap="wrap">
              {canShare && <Button size="lg" onClick={share}>Share the card</Button>}
              <Button size="lg" variant={canShare ? 'outline' : 'solid'} onClick={save}>Save the picture</Button>
              <Button as="a" size="lg" variant="outline" target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(words)}&url=${encodeURIComponent(URL)}`}>Post on X</Button>
            </HStack>
            <Text fontSize="sm" color="muted">X can't add the picture for you, so save it first and attach it to your post.</Text>
            <Button alignSelf="flex-start" variant="ghost" onClick={() => { labs.current = {}; setGame(fresh(game.name)); go(0); }}>Play again with the safes shuffled</Button>
          </Stack>
        </Flex>
      )}
    </Box>
  );
};

export default CrackTheSafes;
