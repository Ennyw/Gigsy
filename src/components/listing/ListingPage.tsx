import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Container,
  Flex,
  Grid,
  Heading,
  HStack,
  Input,
  InputGroup,
  InputLeftElement,
  Link,
  Select,
  Skeleton,
  Stack,
  Text,
} from '@chakra-ui/react';
import { FiSearch } from 'react-icons/fi';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';

export interface LedgerItem {
  id: string;
  href: string;
  title: string;
  subtitle: string;
  when: string;
  amount: string;
  /** Short highlight shown next to the amount, e.g. "In escrow". */
  tag?: string;
  category?: string;
  /** Lower-cased text the search box matches against. */
  searchText: string;
}

/** One listing as a ledger row: what, who, when, and what it pays. */
export const LedgerRow = ({ item }: { item: LedgerItem }) => (
  <Grid
    as="li"
    position="relative"
    listStyleType="none"
    templateColumns={{ base: '1fr auto', md: '1fr 10rem 12rem' }}
    gap={{ base: 2, md: 6 }}
    alignItems="center"
    py={4}
    px={{ base: 0, md: 2 }}
    borderBottom="1px solid"
    borderColor="rule"
    _hover={{ bg: 'white' }}
  >
    <Stack spacing={1} minW={0}>
      <Link
        as={RouterLink}
        to={item.href}
        fontWeight={700}
        fontSize="lg"
        color="ink"
        noOfLines={1}
        _after={{ content: '""', position: 'absolute', inset: 0 }}
      >
        {item.title}
      </Link>
      <Text fontSize="sm" color="muted" noOfLines={1}>{item.subtitle}</Text>
    </Stack>
    <Text fontSize="sm" color="muted" display={{ base: 'none', md: 'block' }}>{item.when}</Text>
    <HStack justify="flex-end" spacing={2} minW={0}>
      {item.tag && (
        <Box as="span" bg="canary.300" color="ink" fontSize="xs" fontWeight={700} px={2} py={0.5} borderRadius="sm" whiteSpace="nowrap">
          {item.tag}
        </Box>
      )}
      <Text fontWeight={800} color="ink" fontSize="lg" sx={{ fontStretch: '110%' }} noOfLines={1} textAlign="right">
        {item.amount}
      </Text>
    </HStack>
  </Grid>
);

export const Ledger = ({ items }: { items: LedgerItem[] }) => (
  <Box as="ul" m={0} p={0} borderTop="1px solid" borderColor="rule">
    {items.map((item) => <LedgerRow key={item.id} item={item} />)}
  </Box>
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

/** Shared layout for the bounties, projects, grants and hackathons lists. */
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
    <Container maxW="1160px" px={{ base: 4, md: 6 }} py={{ base: 10, md: 14 }}>
      <Flex justify="space-between" align={{ base: 'flex-start', md: 'flex-end' }} direction={{ base: 'column', md: 'row' }} gap={4} mb={8}>
        <Stack spacing={2}>
          <Heading as="h1" fontSize={{ base: '3xl', md: '4xl' }} sx={{ fontStretch: '125%' }}>{title}</Heading>
          <Text color="muted" maxW="56ch">{intro}</Text>
        </Stack>
        <Button as={RouterLink} to={postHref}>{postLabel}</Button>
      </Flex>

      <Flex gap={3} mb={6} direction={{ base: 'column', md: 'row' }}>
        <InputGroup maxW={{ md: '22rem' }}>
          <InputLeftElement pointerEvents="none"><FiSearch /></InputLeftElement>
          <Input bg="white" placeholder={`Search ${noun[1]}`} value={query} onChange={(e) => setParam('q', e.target.value)} aria-label={`Search ${noun[1]}`} />
        </InputGroup>
        {categories.length > 0 && (
          <Select bg="white" maxW={{ md: '14rem' }} value={category} onChange={(e) => setParam('category', e.target.value)} aria-label="Category">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        )}
        {extraFilter && (
          <Checkbox isChecked={extraOn} onChange={(e) => setParam(extraFilter.param, e.target.checked ? '1' : '')} colorScheme="brand">
            {extraFilter.label}
          </Checkbox>
        )}
      </Flex>

      {items === null ? (
        <Stack spacing={3}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} h="56px" />)}</Stack>
      ) : error ? (
        <Text color="rose.600">The list could not be loaded. Check your connection and reload the page.</Text>
      ) : shown.length === 0 ? (
        <Stack spacing={3} align="flex-start" py={10} px={6} border="1px dashed" borderColor="rule" borderRadius="md">
          {query || category || extraOn ? (
            <>
              <Text fontWeight={700} color="ink">No {noun[1]} match these filters.</Text>
              <Button variant="outline" size="sm" onClick={() => setParams(new URLSearchParams(), { replace: true })}>Clear filters</Button>
            </>
          ) : (
            <>
              <Text fontWeight={700} color="ink">No {noun[1]} yet.</Text>
              <Text>{emptyText}</Text>
              <Button as={RouterLink} to={postHref} size="sm">{postLabel}</Button>
            </>
          )}
        </Stack>
      ) : (
        <>
          <Text fontSize="sm" color="muted" mb={2}>{shown.length} {shown.length === 1 ? noun[0] : noun[1]}</Text>
          <Ledger items={shown} />
        </>
      )}
    </Container>
  );
};

export default ListingPage;
