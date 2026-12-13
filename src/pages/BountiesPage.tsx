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
  Skeleton,
  Stack,
  Text,
} from '@chakra-ui/react';
import { FiSearch } from 'react-icons/fi';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { getBounties, Bounty } from '../supabase/content';
import { BountyLedger } from '../components/bounty/BountyRow';

const BountiesPage = () => {
  const [params, setParams] = useSearchParams();
  const [bounties, setBounties] = useState<Bounty[] | null>(null);
  const [error, setError] = useState(false);
  const query = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const escrowOnly = params.get('escrow') === '1';

  useEffect(() => {
    getBounties({ status: 'open' })
      .then(setBounties)
      .catch(() => { setError(true); setBounties([]); });
  }, []);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const categories = useMemo(
    () => Array.from(new Set((bounties ?? []).map((b) => b.category).filter(Boolean))).sort(),
    [bounties],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (bounties ?? []).filter((b) =>
      (!q || [b.title, b.company, b.description, ...(b.skills ?? [])].some((f) => f?.toLowerCase().includes(q))) &&
      (!category || b.category === category) &&
      (!escrowOnly || b.is_contract_backed),
    );
  }, [bounties, query, category, escrowOnly]);

  const filtering = Boolean(query || category || escrowOnly);

  return (
    <Container maxW="1160px" px={{ base: 4, md: 6 }} py={{ base: 10, md: 14 }}>
      <Flex justify="space-between" align={{ base: 'flex-start', md: 'flex-end' }} direction={{ base: 'column', md: 'row' }} gap={4} mb={8}>
        <Stack spacing={2}>
          <Heading as="h1" fontSize={{ base: '3xl', md: '4xl' }} sx={{ fontStretch: '125%' }}>Bounties</Heading>
          <Text color="muted" maxW="52ch">
            Paid tasks from Cardano teams. A yellow tag means the reward is already locked in the escrow script.
          </Text>
        </Stack>
        <Button as={RouterLink} to="/post-bounty">Post a bounty</Button>
      </Flex>

      <Flex gap={3} mb={6} direction={{ base: 'column', md: 'row' }} align={{ base: 'stretch', md: 'center' }}>
        <InputGroup maxW={{ md: '22rem' }}>
          <InputLeftElement pointerEvents="none"><FiSearch /></InputLeftElement>
          <Input
            bg="white"
            placeholder="Search title, team or skill"
            value={query}
            onChange={(e) => setParam('q', e.target.value)}
            aria-label="Search bounties"
          />
        </InputGroup>
        <Select bg="white" maxW={{ md: '14rem' }} value={category} onChange={(e) => setParam('category', e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Checkbox isChecked={escrowOnly} onChange={(e) => setParam('escrow', e.target.checked ? '1' : '')} colorScheme="brand">
          Only rewards in escrow
        </Checkbox>
      </Flex>

      {bounties === null ? (
        <Stack spacing={3}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} h="56px" />)}</Stack>
      ) : error ? (
        <Text color="rose.600">Bounties could not be loaded. Check your connection and reload the page.</Text>
      ) : shown.length === 0 ? (
        <Box py={10} px={6} border="1px dashed" borderColor="rule" borderRadius="md">
          {filtering ? (
            <Stack spacing={3} align="flex-start">
              <Text fontWeight={700} color="ink">No bounties match these filters.</Text>
              <Button variant="outline" size="sm" onClick={() => setParams(new URLSearchParams(), { replace: true })}>Clear filters</Button>
            </Stack>
          ) : (
            <Stack spacing={3} align="flex-start">
              <Text fontWeight={700} color="ink">No open bounties yet.</Text>
              <Text>Post the first one. Its reward goes into escrow when you publish it.</Text>
              <Button as={RouterLink} to="/post-bounty" size="sm">Post a bounty</Button>
            </Stack>
          )}
        </Box>
      ) : (
        <>
          <Text fontSize="sm" color="muted" mb={2}>{shown.length} open {shown.length === 1 ? 'bounty' : 'bounties'}</Text>
          <BountyLedger bounties={shown} />
        </>
      )}
    </Container>
  );
};

export default BountiesPage;
