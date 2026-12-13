import React from 'react';
import { Box, Grid, HStack, Link, Stack, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import type { Bounty } from '../../supabase/content';

export const formatAdaAmount = (ada: number) =>
  `${ada.toLocaleString(undefined, { maximumFractionDigits: 2 })} ₳`;

/** What a bounty pays, and whether that amount is locked in escrow. */
export const bountyReward = (b: Bounty): { label: string; escrowed: boolean } => {
  if (b.is_contract_backed && b.contract_amount) return { label: formatAdaAmount(Number(b.contract_amount)), escrowed: true };
  if (b.payment_amount) return { label: formatAdaAmount(Number(b.payment_amount)), escrowed: false };
  if (b.payment) return { label: b.payment, escrowed: false };
  return { label: 'Not stated', escrowed: false };
};

export const formatDue = (deadline?: string) => {
  if (!deadline) return 'No deadline';
  const d = new Date(deadline);
  if (Number.isNaN(d.getTime())) return deadline;
  return `Due ${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })}`;
};

export const EscrowTag = () => (
  <Box as="span" bg="canary.300" color="ink" fontSize="xs" fontWeight={700} px={2} py={0.5} borderRadius="sm" whiteSpace="nowrap">
    In escrow
  </Box>
);

/** One bounty as a ledger row: what, who, when, and what it pays. */
const BountyRow = ({ bounty }: { bounty: Bounty }) => {
  const reward = bountyReward(bounty);
  return (
    <Grid
      as="li"
      listStyleType="none"
      templateColumns={{ base: '1fr auto', md: '1fr 9rem 10rem' }}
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
          to={`/bounties/${bounty.id}`}
          fontWeight={700}
          fontSize="lg"
          color="ink"
          noOfLines={1}
          _after={{ content: '""', position: 'absolute', inset: 0 }}
        >
          {bounty.title}
        </Link>
        <Text fontSize="sm" color="muted" noOfLines={1}>
          {[bounty.company, bounty.category].filter(Boolean).join(', ')}
        </Text>
      </Stack>
      <Text fontSize="sm" color="muted" display={{ base: 'none', md: 'block' }}>
        {formatDue(bounty.deadline)}
      </Text>
      <HStack justify="flex-end" spacing={2}>
        {reward.escrowed && <EscrowTag />}
        <Text fontWeight={800} color="ink" fontSize="lg" sx={{ fontStretch: '110%' }} whiteSpace="nowrap">
          {reward.label}
        </Text>
      </HStack>
    </Grid>
  );
};

export const BountyLedger = ({ bounties }: { bounties: Bounty[] }) => (
  <Box as="ul" m={0} p={0} borderTop="1px solid" borderColor="rule" sx={{ '& > li': { position: 'relative' } }}>
    {bounties.map((b) => (
      <BountyRow key={b.id} bounty={b} />
    ))}
  </Box>
);

export default BountyRow;
