import React, { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Link,
  Spinner,
  Stack,
  Text,
  Wrap,
  WrapItem,
} from '@chakra-ui/react';
import { cardColour } from '../../theme/enhanced-theme';

/** Loads one post by the :id in the URL. `item` is null when it does not exist. */
export function useDetail<T>(fetcher: (id: string) => Promise<T | null>) {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<T | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let live = true;
    if (!id) { setState('missing'); return; }
    setState('loading');
    fetcher(id)
      .then((row) => { if (!live) return; setItem(row); setState(row ? 'ready' : 'missing'); })
      .catch(() => { if (live) setState('error'); });
    return () => { live = false; };
  }, [id, fetcher, version]);

  /** Fetch again, e.g. after the page changed the post. */
  const reload = () => setVersion((v) => v + 1);
  return { id, item, state, reload };
}

const BackLink = ({ to, label }: { to: string; label: string }) => (
  <Link
    as={RouterLink}
    to={to}
    display="inline-block"
    fontWeight={600}
    fontSize="sm"
    bg="white"
    px={4}
    py={2}
    borderRadius="full"
    _hover={{ textDecoration: 'none', bg: 'navy', color: 'white' }}
  >
    ← {label}
  </Link>
);

/** Loading, missing and error states, so each detail page only handles the happy path. */
export const DetailStatus = ({ state, backTo, backLabel, noun }: {
  state: 'loading' | 'missing' | 'error'; backTo: string; backLabel: string; noun: string;
}) => (
  <Container maxW="1200px" px={{ base: 4, md: 8 }} py={{ base: 8, md: 12 }}>
    <BackLink to={backTo} label={backLabel} />
    {state === 'loading' ? (
      <Flex justify="center" py={32}><Spinner size="xl" thickness="4px" color="cardano" emptyColor="line" /></Flex>
    ) : (
      <Stack align="center" textAlign="center" spacing={5} py={24}>
        <Heading as="h1" fontSize={{ base: '3xl', md: '5xl' }}>
          {state === 'missing' ? `This ${noun} isn't on the board.` : `This ${noun} didn't load.`}
        </Heading>
        <Text color="muted" fontSize="lg" maxW="44ch">
          {state === 'missing'
            ? 'It may have been taken down, or the link is wrong.'
            : 'Check your connection and reload the page.'}
        </Text>
        <Button as={RouterLink} to={backTo} size="lg">{backLabel}</Button>
      </Stack>
    )}
  </Container>
);

export interface DetailSection { title: string; body?: string | null; chips?: string[] }
export interface DetailFact { label: string; value?: React.ReactNode }

interface DetailLayoutProps {
  id: string;
  backTo: string;
  backLabel: string;
  /** The headline number or prize, shown big on the card. */
  amount: string;
  /** A sticker on the card, e.g. "In escrow". */
  sticker?: string;
  title: string;
  by: string;
  avatar?: string;
  chips: (string | undefined)[];
  sections: DetailSection[];
  facts: DetailFact[];
  action?: { label: string; href: string };
  /** Replaces `action` with something interactive, e.g. the apply form. */
  actionSlot?: React.ReactNode;
  /** A secondary link under the action. */
  secondaryLink?: { label: string; href: string };
  /** Extra panels under the brief, e.g. the poster's applications list. */
  below?: React.ReactNode;
  /** Shown under the action, e.g. escrow proof. */
  note?: React.ReactNode;
  email?: string;
  website?: string;
  cover?: string;
}

const Panel = ({ children, ...rest }: React.ComponentProps<typeof Box>) => (
  <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }} {...rest}>{children}</Box>
);

const DetailLayout = ({
  id, backTo, backLabel, amount, sticker, title, by, avatar, chips, sections, facts, action, actionSlot, secondaryLink, below, note, email, website, cover,
}: DetailLayoutProps) => {
  const shown = sections.filter((s) => (s.body && s.body.trim()) || (s.chips && s.chips.length));
  const knownFacts = facts.filter((f) => f.value !== undefined && f.value !== null && f.value !== '');
  return (
    <Container maxW="1200px" px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
      <BackLink to={backTo} label={backLabel} />

      <Flex direction={{ base: 'column', lg: 'row' }} gap={{ base: 6, lg: 10 }} mt={{ base: 6, md: 8 }} align="flex-start">
        <Stack flex="1" minW={0} spacing={6}>
          {/* The post itself, as a big card pinned to the board */}
          <Box
            position="relative"
            bg={cardColour(id)}
            color="navy"
            borderRadius="3xl"
            p={{ base: 6, md: 10 }}
            boxShadow="card"
            transform={{ base: 'none', md: 'rotate(-0.8deg)' }}
            overflow="hidden"
          >
            {cover && (
              <Box
                mx={{ base: -6, md: -10 }}
                mt={{ base: -6, md: -10 }}
                mb={{ base: 6, md: 8 }}
                h={{ base: '160px', md: '240px' }}
                bgImage={`url(${cover})`}
                bgSize="cover"
                bgPos="center"
              />
            )}
            {sticker && (
              <Box
                position="absolute"
                top={{ base: 4, md: 6 }}
                right={{ base: 4, md: 6 }}
                bg="navy"
                color="sun"
                fontWeight={700}
                fontSize="sm"
                px={4}
                py={2}
                borderRadius="full"
                transform="rotate(4deg)"
              >
                {sticker}
              </Box>
            )}
            <Text fontFamily="heading" fontWeight={900} fontSize={{ base: '4xl', md: '6xl' }} letterSpacing="-0.04em" lineHeight="1" pr={sticker ? 28 : 0}>
              {amount}
            </Text>
            <Heading as="h1" color="navy" fontSize={{ base: '2xl', md: '4xl' }} lineHeight="1.1" letterSpacing="-0.03em" mt={{ base: 4, md: 6 }}>
              {title}
            </Heading>
            <HStack mt={5} spacing={3}>
              <Avatar size="sm" name={by} src={avatar} bg="white" color="navy" />
              <Text fontWeight={600}>{by}</Text>
            </HStack>
            <Wrap mt={5} spacing={2}>
              {chips.filter(Boolean).map((c) => (
                <WrapItem key={c} bg="rgba(255,255,255,0.7)" px={3} py={1} borderRadius="full" fontSize="sm" fontWeight={600}>
                  {c}
                </WrapItem>
              ))}
            </Wrap>
          </Box>

          {shown.map((s) => (
            <Panel key={s.title}>
              <Heading as="h2" fontSize={{ base: 'xl', md: '2xl' }} mb={4}>{s.title}</Heading>
              {s.body && <Text whiteSpace="pre-wrap" lineHeight="1.7" maxW="72ch">{s.body}</Text>}
              {s.chips && s.chips.length > 0 && (
                <Wrap spacing={2} mt={s.body ? 4 : 0}>
                  {s.chips.map((c) => (
                    <WrapItem key={c} bg="board" px={3} py={1.5} borderRadius="full" fontSize="sm" fontWeight={600}>{c}</WrapItem>
                  ))}
                </Wrap>
              )}
            </Panel>
          ))}
          {below}
        </Stack>

        {/* Facts and the one thing to do next */}
        <Box w={{ base: '100%', lg: '340px' }} flexShrink={0} position={{ lg: 'sticky' }} top={{ lg: '100px' }}>
          <Panel>
            <Stack as="dl" spacing={4}>
              {knownFacts.map((f) => (
                <Box key={f.label}>
                  <Text as="dt" fontSize="sm" color="muted">{f.label}</Text>
                  <Text as="dd" fontWeight={700} fontSize="lg">{f.value}</Text>
                </Box>
              ))}
            </Stack>
            {actionSlot}
            {!actionSlot && action && (
              <Button as="a" href={action.href} target="_blank" rel="noopener noreferrer" size="lg" w="full" mt={6}>
                {action.label}
              </Button>
            )}
            {secondaryLink && (
              <Link href={secondaryLink.href} isExternal display="block" mt={3} fontSize="sm" fontWeight={600} color="cardano">
                {secondaryLink.label}
              </Link>
            )}
            {note && <Box mt={4} fontSize="sm" color="muted">{note}</Box>}
            {(email || website) && (
              <Stack mt={6} pt={6} borderTop="1px solid" borderColor="line" spacing={2} fontSize="sm">
                {email && <Link href={`mailto:${email}`} fontWeight={600} wordBreak="break-all">{email}</Link>}
                {website && <Link href={website} isExternal fontWeight={600} wordBreak="break-all">{website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</Link>}
              </Stack>
            )}
          </Panel>
        </Box>
      </Flex>
    </Container>
  );
};

export default DetailLayout;
