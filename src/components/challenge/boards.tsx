import React from 'react';
import { Box, Flex, Link, Stack, Text } from '@chakra-ui/react';
import { Face } from './parts';
import { CHALLENGE, CHEAPER, OWNER, REPO_URL } from '../../config/challenge';
import type { Break } from '../../utils/challengeBoard';
import { ada, cheaperBy, type CheaperBoard as Board } from '../../utils/cheaperBoard';

const Place = ({ n, crown = n === 1, children, note }: { n: number; crown?: boolean; children: React.ReactNode; note?: React.ReactNode }) => (
  <Box as="li" py={3} borderTop={n > 1 ? '1px solid' : undefined} borderColor="line">
    <Flex align="center" gap={{ base: 3, md: 4 }}>
      <Text fontFamily="heading" fontWeight={900} w="1.6em" flex="0 0 auto" aria-label={crown ? `Number ${n}, holds the record` : `Number ${n}`}>{crown ? '♛' : n}</Text>
      {children}
    </Flex>
    {note && <Text pl={{ base: '2.4em', md: '2.6em' }} mt={1}>{note}</Text>}
  </Box>
);

/** Before the results arrive, or if GitHub can't be reached. */
const Waiting = ({ thread }: { thread: number }) => (
  <Text fontSize="lg" color="muted">Getting the results from <Link href={`${REPO_URL}/issues/${thread}`} isExternal textDecoration="underline">GitHub</Link>.</Text>
);

/** Everyone who has broken the escrow, first one first. */
export const BreakBoard = ({ breaks }: { breaks: Break[] | null }) => !breaks ? <Waiting thread={CHALLENGE.thread} /> : breaks.length ? (
  <Stack as="ol" listStyleType="none" spacing={0}>
    {breaks.map((b, i) => (
      <Place key={b.proof} n={i + 1} note={<>{b.how} <Link href={b.proof} isExternal textDecoration="underline">See the transaction</Link>{b.writeup ? <> or <Link href={b.writeup} isExternal textDecoration="underline">how it was done</Link></> : b.asked && <Text as="span" color="muted">. Waiting for the how.</Text>}</>}>
        {b.by && <Face login={b.by} />}
        {b.by ? <Link href={`https://github.com/${b.by}`} isExternal flex="1" minW={0} noOfLines={1} fontWeight={600}>{b.by}</Link> : <Text flex="1" fontWeight={600}>Someone who hasn't said who they are</Text>}
        {b.prize && <Text fontWeight={600} whiteSpace="nowrap">Took the {CHALLENGE.ada.toLocaleString('en-GB')} ₳</Text>}
      </Place>
    ))}
  </Stack>
) : <Text fontSize="lg">Nobody has broken it yet, and <Link href={`${REPO_URL}/blob/main/CHALLENGE.md#whats-been-tried`} isExternal textDecoration="underline">14 attacks have already failed</Link>. The first person to do it goes at the top, and stays there.</Text>;

/** Everyone's best contract, cheapest first. A record has to be beaten by 1%, so the crown isn't always at the top. */
export const CheaperBoard = ({ board }: { board: Board | null }) => !board ? <Waiting thread={CHEAPER.thread} /> : board.entries.length ? (
  <Stack as="ol" listStyleType="none" spacing={0}>
    {board.entries.slice(0, 10).map((e, i) => (
      <Place key={e.login} n={i + 1} crown={e.login === board.records[board.records.length - 1]?.login}>
        <Face login={e.login} />
        <Link href={e.url} isExternal flex="1" minW={0} noOfLines={1} fontWeight={600}>{e.login}{e.login === OWNER && <Text as="span" color="muted" fontWeight={400}> (host)</Text>}</Link>
        <Text fontWeight={600} whiteSpace="nowrap">{ada(e.award)}</Text>
        <Text color="muted" fontSize="sm" whiteSpace="nowrap" display={{ base: 'none', sm: 'block' }}>{cheaperBy(e.award)} off</Text>
      </Place>
    ))}
  </Stack>
) : <Text fontSize="lg">Nobody is on it yet. Get an award under {ada(CHEAPER.today)} and first place is yours.</Text>;
