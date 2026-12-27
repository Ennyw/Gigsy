import React, { useCallback, useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Heading,
  HStack,
  Link,
  Stack,
  Text,
  useToast,
} from '@chakra-ui/react';
import { useWallet } from '../../contexts/WalletContext';
import { Bounty, updateBounty } from '../../supabase/content';
import {
  BountyApplication,
  getApplicationsForBounty,
  setApplicationStatus,
  STATUS_LABEL,
} from '../../supabase/applications';
import { ADDRESS_PREFIX, explorerTx } from '../../config/network';
import { formatDate } from '../listing/ListingPage';

const short = (a: string) => `${a.slice(0, 14)}…${a.slice(-6)}`;

/**
 * The poster's view of who applied. Choosing a winner pays them from the
 * escrow when the reward is locked on-chain; otherwise it records the choice
 * and the poster pays them directly.
 */
const ApplicantsPanel = ({ bounty, escrowed, rewardLabel, onClosed }: {
  bounty: Bounty;
  escrowed: boolean;
  rewardLabel: string;
  onClosed: () => void;
}) => {
  const { walletAddress, getLucid } = useWallet();
  const toast = useToast();
  const [apps, setApps] = useState<BountyApplication[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    getApplicationsForBounty(bounty.id).then(setApps).catch(() => setApps([]));
  }, [bounty.id]);
  useEffect(load, [load]);

  const move = async (a: BountyApplication, status: 'shortlisted' | 'declined' | 'applied') => {
    setBusy(a.id);
    try {
      await setApplicationStatus(a.id, status);
      load();
    } catch (error: any) {
      toast({ title: 'Could not update', description: error.message, status: 'error', duration: 6000, isClosable: true });
    } finally {
      setBusy(null);
    }
  };

  const choose = async (a: BountyApplication) => {
    const name = a.applicant?.full_name || a.applicant?.username || 'this applicant';
    const payTo = a.applicant?.cardano_address ?? '';
    const question = escrowed
      ? `Release ${rewardLabel} from escrow to ${name} at ${short(payTo)}? This cannot be undone.`
      : `Choose ${name} as the winner and close the bounty? You pay them directly.`;
    if (!window.confirm(question)) return;

    setBusy(a.id);
    try {
      let txHash: string | undefined;
      if (escrowed) {
        if (!walletAddress) throw new Error('Connect the wallet you locked the reward with.');
        const { awardBounty } = await import('../../utils/escrow');
        txHash = await awardBounty(await getLucid(), walletAddress, bounty.contract_tx_hash!, payTo);
      }
      await setApplicationStatus(a.id, 'awarded');
      await updateBounty(bounty.id, { status: 'closed' });
      toast({
        title: escrowed ? 'Reward sent' : 'Winner chosen',
        description: txHash
          ? <Link href={explorerTx(txHash)} isExternal textDecoration="underline">See the payout transaction</Link>
          : 'The bounty is closed. Pay the winner directly.',
        status: 'success',
        duration: 10000,
        isClosable: true,
      });
      onClosed();
    } catch (error: any) {
      toast({ title: 'Could not choose the winner', description: error.message, status: 'error', duration: 8000, isClosable: true });
    } finally {
      setBusy(null);
    }
  };

  const active = (apps ?? []).filter((a) => a.status !== 'withdrawn');
  const open = bounty.status === 'open';

  return (
    <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }}>
      <Heading as="h2" fontSize={{ base: 'xl', md: '2xl' }} mb={1}>Applications</Heading>
      <Text color="muted" fontSize="sm" mb={6}>Only you can see these.</Text>

      {apps === null ? <Text color="muted">Loading…</Text>
        : active.length === 0 ? <Text color="muted">No applications yet. They appear here as people apply.</Text>
        : (
          <Stack spacing={4}>
            {active.map((a) => {
              const who = a.applicant?.full_name || a.applicant?.username || 'Someone';
              const payTo = a.applicant?.cardano_address;
              const payable = Boolean(payTo && payTo.startsWith(ADDRESS_PREFIX));
              const decided = a.status === 'awarded' || a.status === 'declined';
              return (
                <Box key={a.id} p={5} bg="board" borderRadius="xl" opacity={a.status === 'declined' ? 0.6 : 1}>
                  <HStack justify="space-between" align="flex-start" spacing={3}>
                    <HStack spacing={3} minW={0}>
                      <Avatar size="sm" name={who} src={a.applicant?.avatar_url ?? undefined} />
                      <Box minW={0}>
                        <Text fontWeight={700} noOfLines={1}>{who}</Text>
                        <Text fontSize="sm" color="muted">Applied {formatDate(a.created_at)}</Text>
                      </Box>
                    </HStack>
                    <Text fontSize="sm" fontWeight={700} flexShrink={0}>{STATUS_LABEL[a.status]}</Text>
                  </HStack>
                  <Text mt={4} whiteSpace="pre-wrap" lineHeight="1.6" maxW="72ch">{a.pitch}</Text>
                  {a.work_url && (
                    <Link href={a.work_url} isExternal mt={3} display="inline-block" fontWeight={600} color="cardano" wordBreak="break-all">
                      {a.work_url.replace(/^https?:\/\//, '')}
                    </Link>
                  )}
                  <Text mt={3} fontSize="sm" color="muted">
                    {payTo ? <>Paid at {short(payTo)}</> : 'No payout address on their profile yet.'}
                  </Text>
                  {open && !decided && (
                    <HStack mt={4} spacing={2} flexWrap="wrap">
                      <Button
                        size="sm"
                        onClick={() => choose(a)}
                        isLoading={busy === a.id}
                        isDisabled={busy !== null || (escrowed && !payable)}
                        title={escrowed && !payable ? 'They need a payout address before the escrow can pay them' : undefined}
                      >
                        Choose as winner
                      </Button>
                      {a.status === 'applied'
                        ? <Button size="sm" variant="outline" onClick={() => move(a, 'shortlisted')} isDisabled={busy !== null}>Shortlist</Button>
                        : <Button size="sm" variant="outline" onClick={() => move(a, 'applied')} isDisabled={busy !== null}>Remove from shortlist</Button>}
                      <Button size="sm" variant="ghost" onClick={() => move(a, 'declined')} isDisabled={busy !== null}>Decline</Button>
                    </HStack>
                  )}
                </Box>
              );
            })}
          </Stack>
        )}
    </Box>
  );
};

export default ApplicantsPanel;
