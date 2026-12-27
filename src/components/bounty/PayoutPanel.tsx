import React, { useEffect, useState } from 'react';
import { Box, Button, Collapse, Flex, FormControl, FormLabel, Heading, Input, Link, Stack, Text, useToast } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useWallet } from '../../contexts/WalletContext';
import { updateBounty, type Bounty } from '../../supabase/content';
import { useBreaks } from '../../utils/challengeBoard';
import { endOfDayMs } from '../../utils/escrowCheck';
import { ADDRESS_PREFIX, explorerTx, NETWORK } from '../../config/network';
import { formatDate } from '../listing/ListingPage';
import { Face } from '../challenge/parts';
import ApplicantsPanel from './ApplicantsPanel';
import { profilesOnGitHub, type GitHubProfile } from '../../supabase/github';
import { isBreakPrize, walletsBehind } from './breakers';

const short = (a: string) => `${a.slice(0, 14)}…${a.slice(-6)}`;

/** Where the poster picks who gets the reward, or takes it back once the deadline has passed. */
const PayoutPanel = ({ bounty, escrowed, rewardLabel, onClosed }: { bounty: Bounty; escrowed: boolean; rewardLabel: string; onClosed: () => void }) => {
  const { walletAddress, getLucid } = useWallet();
  const toast = useToast();
  const breaks = useBreaks(), challenge = isBreakPrize(bounty.id);
  const [wallets, setWallets] = useState<Record<string, string | null> | null | undefined>(undefined);
  const [known, setKnown] = useState<Record<string, GitHubProfile>>({});
  const [sure, setSure] = useState<{ to: string; name: string } | null>(null);
  const [other, setOther] = useState(false), [address, setAddress] = useState(''), [busy, setBusy] = useState(false);
  const open = escrowed && bounty.status === 'open', due = bounty.deadline ? endOfDayMs(bounty.deadline) : null, late = due !== null && Date.now() > due;

  useEffect(() => { if (window.location.hash === '#winner') document.getElementById('winner')?.scrollIntoView(); }, []);
  useEffect(() => {
    if (!challenge || !breaks?.length) return undefined;
    let live = true;
    walletsBehind(breaks).then((w) => { if (live) setWallets(w); }).catch(() => { if (live) setWallets(null); });
    profilesOnGitHub(breaks.flatMap((b) => (b.by ? [b.by] : []))).then((k) => { if (live) setKnown(k); });
    return () => { live = false; };
  }, [challenge, breaks]);

  const send = async (to: string | null) => {
    setBusy(true);
    try {
      if (!walletAddress) throw new Error('Connect the wallet you locked the reward with.');
      const { awardBounty, refundBounty } = await import('../../utils/escrow'), lucid = await getLucid();
      const hash = to ? await awardBounty(lucid, walletAddress, bounty.contract_tx_hash!, to) : await refundBounty(lucid, walletAddress, bounty.contract_tx_hash!);
      // Keep the escrow fields: they are the on-chain record of this bounty.
      await updateBounty(bounty.id, { status: 'closed' });
      toast({ title: to ? 'Reward sent' : 'Reward returned to you', description: <Link href={explorerTx(hash)} isExternal textDecoration="underline">See the transaction</Link>, status: 'success', duration: 10000, isClosable: true });
      onClosed();
    } catch (e) {
      toast({ title: to ? 'Could not send the reward' : 'Could not take it back', description: e instanceof Error ? e.message : 'The transaction failed', status: 'error', duration: 8000, isClosable: true });
    } finally { setBusy(false); setSure(null); }
  };

  const confirm = sure && (
    <Box bg="sun" borderRadius="xl" p={5} mt={4} role="alertdialog" aria-label="Confirm the payment">
      <Text fontWeight={600} mb={1}>Send {rewardLabel} to {sure.name}?</Text>
      <Text fontSize="sm" mb={4} sx={{ overflowWrap: 'anywhere' }}>It goes to {sure.to}. That closes {challenge ? 'the challenge' : 'the bounty'} and can't be undone.</Text>
      <Flex gap={3} flexWrap="wrap">
        <Button autoFocus isLoading={busy} loadingText="Check your wallet" onClick={() => send(sure.to)}>Yes, open my wallet</Button>
        <Button variant="outline" isDisabled={busy} onClick={() => setSure(null)}>Not now</Button>
      </Flex>
    </Box>
  );

  return (
    <Stack id="winner" spacing={6} scrollMarginTop="130px">
      {challenge && (
        <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }}>
          <Heading as="h2" fontSize={{ base: 'xl', md: '2xl' }} mb={2}>{open ? 'Pick who gets it' : 'Who broke it'}</Heading>
          {open && <Text color="muted" mb={5} maxW="62ch">Everyone here broke the contract, first one first. The ADA goes to the wallet that did it.</Text>}
          {!breaks ? <Text color="muted">Getting the list…</Text> : !breaks.length ? <Text>Nobody has broken it yet.</Text> : (
            <Stack as="ol" listStyleType="none" spacing={4}>
              {breaks.map((b, i) => {
                const profile = b.by ? known[b.by.toLowerCase()] : undefined, theirs = profile?.cardano_address;
                // The wallet that did it, or the one on the profile they've connected to GitHub.
                const to = wallets?.[b.proof] ?? (theirs?.startsWith(ADDRESS_PREFIX) ? theirs : null), name = b.by ?? 'whoever broke it';
                return (
                  <Box as="li" key={b.proof} bg="board" borderRadius="xl" p={5}>
                    <Flex gap={4} align={{ base: 'flex-start', md: 'center' }} justify="space-between" direction={{ base: 'column', md: 'row' }}>
                      <Flex gap={3} align="center" minW={0}>
                        {b.by && <Face login={b.by} size={44} />}
                        <Box minW={0}>
                          <Text fontWeight={700}>{b.by ? <Link href={`https://github.com/${b.by}`} isExternal>{b.by}</Link> : "Hasn't said who they are"}{profile && <> (<Link as={RouterLink} to={`/people/${profile.github_login}`} textDecoration="underline">Gigsy profile</Link>)</>}{i === 0 && <Text as="span" color="muted" fontWeight={500}>, got in first</Text>}</Text>
                          <Text fontSize="sm" color="muted">
                            <Link href={b.proof} isExternal textDecoration="underline">See what they did</Link>
                            {b.writeup && <> and <Link href={b.writeup} isExternal textDecoration="underline">how</Link></>}
                            {to && `. Wallet ${short(to)}`}
                          </Text>
                        </Box>
                      </Flex>
                      {open && <Button flexShrink={0} isDisabled={!to || busy} isLoading={wallets === undefined} onClick={() => to && setSure({ to, name })}>Pay {rewardLabel}</Button>}
                    </Flex>
                    {open && wallets !== undefined && !to && <Text fontSize="sm" mt={3}>I can't tell which wallet is theirs. Ask them for an address, then use the box below.</Text>}
                    {sure && sure.to === to && confirm}
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>
      )}
      <ApplicantsPanel bounty={bounty} escrowed={escrowed} rewardLabel={rewardLabel} onClosed={onClosed} />
      {open && (
        <Flex gap={3} flexWrap="wrap" align="center">
          <Button variant="outline" aria-expanded={other} onClick={() => setOther(!other)}>Pay someone else</Button>
          <Button variant="outline" isDisabled={!late || busy} onClick={() => { if (window.confirm(`Take ${rewardLabel} back? This closes it and can't be undone.`)) send(null); }}>Take it back</Button>
          {!late && bounty.deadline && <Text fontSize="sm" color="muted">You can take it back after {formatDate(bounty.deadline)}.</Text>}
          <Box w="100%"><Collapse in={other}>
            <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }}>
              <FormControl><FormLabel fontWeight={600}>Their {NETWORK} address</FormLabel><Input value={address} onChange={(e) => { setAddress(e.target.value); setSure(null); }} placeholder={`${ADDRESS_PREFIX}…`} /></FormControl>
              {sure && sure.to === address.trim() ? confirm : <Button mt={4} isDisabled={!address.trim().startsWith(ADDRESS_PREFIX)} onClick={() => setSure({ to: address.trim(), name: 'this address' })}>Pay {rewardLabel}</Button>}
            </Box>
          </Collapse></Box>
        </Flex>
      )}
    </Stack>
  );
};

export default PayoutPanel;
