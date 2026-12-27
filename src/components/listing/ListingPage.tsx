import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Container,
  Flex,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
} from '@chakra-ui/react';
import { FiSearch } from 'react-icons/fi';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { CHALLENGES_ONLY } from '../../config/focus';
import PinCard, { LedgerItem } from './PinCard';

export type { LedgerItem } from './PinCard';

// A slight, stable tilt per card keeps the grid feeling pinned, not printed.
const TILTS = [-1.2, 0.8, -0.4, 1.1, -0.9, 0.5];

export const CardBoard = ({ items }: { items: LedgerItem[] }) => (
  <SimpleGrid as="ul" listStyleType="none" columns={{ base: 1, sm: 2, lg: 3 }} spacing={6}>
    {items.map((item, i) => (
      <li key={item.id}>
        <PinCard item={item} rotate={TILTS[i % TILTS.length]} />
      </li>
    ))}
  </SimpleGrid>
);

export const formatDate = (value?: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString(undefined, opts);
};

interface ListingPageProps {
  title: string;
  intro: string;
  noun: [string, string];
  postHref: string;
  postLabel: string;
  emptyText: string;
  load: () => Promise<LedgerItem[]>;
  extraFilter?: { label: string; param: string; test: (item: LedgerItem) => boolean };
}

/** Greyed out and out of reach. React 18 has no `inert` prop, so it's set by hand. */
const shut = (el: HTMLElement | null) => el?.setAttribute('inert', '');

/** Shared layout for the bounties, projects, grants and hackathons boards. */
const ListingPage = ({ title, intro, noun, postHref, postLabel, emptyText, load, extraFilter }: ListingPageProps) => {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState<LedgerItem[] | null>(null);
  const [error, setError] = useState(false);
  const query = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const extraOn = extraFilter ? params.get(extraFilter.param) === '1' : false;

  useEffect(() => {
    load().then(setItems).catch(() => { setError(true); setItems([]); });
  }, [load]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const categories = useMemo(
    () => Array.from(new Set((items ?? []).map((i) => i.category).filter(Boolean) as string[])).sort(),
    [items],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter(
      (i) => (!q || i.searchText.includes(q)) && (!category || i.category === category) && (!extraOn || extraFilter!.test(i)),
    );
  }, [items, query, category, extraOn, extraFilter]);

  return (
    <Container maxW="1200px" px={{ base: 4, md: 8 }} py={{ base: 8, md: 12 }}>
      <Flex justify="space-between" align={{ base: 'flex-start', md: 'flex-end' }} direction={{ base: 'column', md: 'row' }} gap={5} mb={8}>
        <Stack spacing={4}>
          <Heading as="h1" fontSize={{ base: '4xl', md: '6xl' }}>{title}</Heading>
          <Text color="muted" fontSize="lg" maxW="52ch">{intro}</Text>
        </Stack>
        {CHALLENGES_ONLY ? <Button size="lg" flexShrink={0} isDisabled>Coming soon</Button> : <Button as={RouterLink} to={postHref} size="lg" flexShrink={0}>{postLabel}</Button>}
      </Flex>

      {CHALLENGES_ONLY && (
        <Flex bg="sun" borderRadius="2xl" p={{ base: 6, md: 7 }} mb={10} gap={5} align={{ md: 'center' }} justify="space-between" direction={{ base: 'column', md: 'row' }}>
          <Text lineHeight="1.55" maxW="62ch"><b>{title} are coming soon.</b> To keep everyone safe, this stays closed until the escrow contract has been put right. You can help with that now.</Text>
          <Button as={RouterLink} to="/challenges" size="lg" flexShrink={0} alignSelf="flex-start">See the challenges</Button>
        </Flex>
      )}

      <Box {...(CHALLENGES_ONLY ? { ref: shut, opacity: 0.45, 'aria-hidden': true } : {})}>
      <Flex gap={3} mb={10} direction={{ base: 'column', md: 'row' }} align={{ base: 'stretch', md: 'center' }}>
        <InputGroup maxW={{ md: '22rem' }}>
          <InputLeftElement pointerEvents="none" color="muted"><FiSearch /></InputLeftElement>
          <Input placeholder={`Search ${noun[1]}`} value={query} onChange={(e) => setParam('q', e.target.value)} aria-label={`Search ${noun[1]}`} />
        </InputGroup>
        {categories.length > 0 && (
          <Select maxW={{ md: '14rem' }} value={category} onChange={(e) => setParam('category', e.target.value)} aria-label="Category">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        )}
        {extraFilter && (
          <Checkbox isChecked={extraOn} onChange={(e) => setParam(extraFilter.param, e.target.checked ? '1' : '')} colorScheme="brand" fontWeight={500}>
            {extraFilter.label}
          </Checkbox>
        )}
      </Flex>

      {items === null ? (
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} spacing={6}>
          {[0, 1, 2].map((i) => <Skeleton key={i} h="190px" borderRadius="xl" />)}
        </SimpleGrid>
      ) : error ? (
        <Text color="red.600">The list could not be loaded. Check your connection and reload the page.</Text>
      ) : shown.length === 0 ? (
        <Stack spacing={4} align="center" textAlign="center" py={16} px={6} bg="white" borderRadius="2xl">
          {query || category || extraOn ? (
            <>
              <Text fontFamily="heading" fontWeight={700} fontSize="xl" color="cardano">Nothing matches those filters.</Text>
              <Button variant="outline" onClick={() => setParams(new URLSearchParams(), { replace: true })}>Clear filters</Button>
            </>
          ) : (
            <>
              <Text fontFamily="heading" fontWeight={700} fontSize="xl" color="cardano">The board is empty.</Text>
              {!CHALLENGES_ONLY && <Text color="muted" maxW="42ch">{emptyText}</Text>}
              {!CHALLENGES_ONLY && <Button as={RouterLink} to={postHref}>{postLabel}</Button>}
            </>
          )}
        </Stack>
      ) : (
        <>
          <Text fontSize="sm" color="muted" mb={4}>{shown.length} {shown.length === 1 ? noun[0] : noun[1]}</Text>
          <CardBoard items={shown} />
        </>
      )}
      </Box>
    </Container>
  );
};

export default ListingPage;
