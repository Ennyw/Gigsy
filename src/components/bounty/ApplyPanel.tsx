import React, { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  FormLabel,
  HStack,
  Input,
  Link,
  Stack,
  Text,
  Textarea,
  useToast,
} from '@chakra-ui/react';
import { useAuth } from '../../contexts/AuthContext';
import type { Bounty } from '../../supabase/content';
import {
  applyForBounty,
  BountyApplication,
  getMyApplication,
  STATUS_LABEL,
  updateMyApplication,
} from '../../supabase/applications';
import { signInLink } from '../../utils/afterSignIn';
import { formatDate } from '../listing/ListingPage';

const MIN_PITCH = 20;

const StatusPill = ({ status }: { status: BountyApplication['status'] }) => {
  const bg = { applied: 'sky', shortlisted: 'sun', awarded: 'mint', declined: 'line', withdrawn: 'line' }[status];
  return (
    <Box as="span" bg={bg} color="navy" fontWeight={700} fontSize="sm" px={3} py={1} borderRadius="full">
      {STATUS_LABEL[status]}
    </Box>
  );
};

/** The apply box in the bounty's side panel. Every visitor sees the right next step. */
const ApplyPanel = ({ bounty, escrowed }: { bounty: Bounty; escrowed: boolean }) => {
  const { currentUser, userProfile } = useAuth();
  const { pathname } = useLocation();
  const toast = useToast();
  const [mine, setMine] = useState<BountyApplication | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [pitch, setPitch] = useState('');
  const [workUrl, setWorkUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const isOwner = currentUser?.id === bounty.user_id;

  useEffect(() => {
    if (!currentUser || isOwner) { setMine(null); return; }
    let live = true;
    getMyApplication(bounty.id, currentUser.id)
      .then((a) => { if (live) setMine(a); })
      .catch(() => { if (live) setMine(null); });
    return () => { live = false; };
  }, [bounty.id, currentUser, isOwner]);

  if (isOwner) {
    return <Text mt={6} fontSize="sm" color="muted">You posted this bounty. Applications are listed under the brief.</Text>;
  }
  // Applicants still see their own application (and whether they won) after it closes.
  if (bounty.status !== 'open' && (!currentUser || mine === null)) {
    return <Text mt={6} fontWeight={600}>This bounty is closed to new applications.</Text>;
  }
  if (!currentUser) {
    return (
      <Button as={RouterLink} to={signInLink(pathname)} size="lg" w="full" mt={6}>
        Sign in to apply
      </Button>
    );
  }
  if (mine === undefined) return null;

  const startEdit = () => {
    setPitch(mine?.pitch ?? '');
    setWorkUrl(mine?.work_url ?? '');
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = workUrl.trim();
    if (url && !/^https?:\/\/\S+$/i.test(url)) {
      toast({ title: 'The link must start with https://', status: 'warning', duration: 5000, isClosable: true });
      return;
    }
    setBusy(true);
    try {
      const saved = mine
        ? await updateMyApplication(mine.id, { pitch: pitch.trim(), work_url: url || null })
        : await applyForBounty(bounty.id, currentUser.id, pitch, url);
      setMine(saved);
      setOpen(false);
      toast({ title: mine ? 'Application updated' : 'Application sent', status: 'success', duration: 4000, isClosable: true });
    } catch (error: any) {
      toast({ title: 'Could not send the application', description: error.message, status: 'error', duration: 7000, isClosable: true });
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async () => {
    if (!mine || !window.confirm('Withdraw your application? You cannot apply again for this bounty.')) return;
    setBusy(true);
    try {
      setMine(await updateMyApplication(mine.id, { status: 'withdrawn' }));
    } catch (error: any) {
      toast({ title: 'Could not withdraw', description: error.message, status: 'error', duration: 7000, isClosable: true });
    } finally {
      setBusy(false);
    }
  };

  const payoutHint = !userProfile?.cardano_address && (
    <Text fontSize="sm" color="muted">
      {escrowed ? 'The escrow pays the winner at the payout address on their profile. ' : ''}
      <Link as={RouterLink} to="/profile" fontWeight={600} color="cardano">Connect a wallet on your profile</Link> so you can be paid.
    </Text>
  );

  if (open) {
    return (
      <Stack as="form" onSubmit={submit} spacing={4} mt={6}>
        <FormControl isRequired>
          <FormLabel fontWeight={700}>Why you</FormLabel>
          <Textarea
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            rows={6}
            maxLength={4000}
            placeholder="How you would do it, how long it would take, and similar work you have done."
            borderRadius="xl"
            autoFocus
          />
          <FormHelperText>{pitch.trim().length < MIN_PITCH ? `At least ${MIN_PITCH} characters.` : `${pitch.length} / 4000`}</FormHelperText>
        </FormControl>
        <FormControl>
          <FormLabel fontWeight={700}>Link to your work</FormLabel>
          <Input value={workUrl} onChange={(e) => setWorkUrl(e.target.value)} placeholder="https://github.com/you/…" borderRadius="xl" type="url" />
        </FormControl>
        {payoutHint}
        <HStack>
          <Button type="submit" isLoading={busy} isDisabled={pitch.trim().length < MIN_PITCH} flex={1}>
            {mine ? 'Save changes' : 'Send application'}
          </Button>
          <Button variant="ghost" onClick={() => setOpen(false)} isDisabled={busy}>Cancel</Button>
        </HStack>
      </Stack>
    );
  }

  if (mine) {
    const active = bounty.status === 'open' && (mine.status === 'applied' || mine.status === 'shortlisted');
    return (
      <Stack mt={6} spacing={3} p={4} bg="board" borderRadius="xl">
        <HStack justify="space-between">
          <Text fontWeight={700}>Your application</Text>
          <StatusPill status={mine.status} />
        </HStack>
        <Text fontSize="sm" color="muted">Sent {formatDate(mine.created_at)}</Text>
        {mine.status === 'awarded' && (
          <Text fontSize="sm" fontWeight={600}>
            {escrowed ? 'You won. The poster releases the escrow to your payout address.' : 'You won. The poster pays you directly.'}
          </Text>
        )}
        {active && (
          <HStack>
            <Button size="sm" variant="outline" onClick={startEdit}>Edit</Button>
            <Button size="sm" variant="ghost" onClick={withdraw} isLoading={busy}>Withdraw</Button>
          </HStack>
        )}
        {active && payoutHint}
      </Stack>
    );
  }

  return (
    <Stack mt={6} spacing={3}>
      <Button size="lg" w="full" onClick={startEdit}>Apply for this bounty</Button>
      {payoutHint}
    </Stack>
  );
};

export default ApplyPanel;
