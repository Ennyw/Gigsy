import React, { useEffect, useState } from 'react';
import { Button, useToast } from '@chakra-ui/react';
import { FaGithub } from 'react-icons/fa';
import { connectGitHub, syncGitHub } from '../../supabase/github';
import { useSocialProviders } from '../../utils/socialProviders';

/** Connects GitHub to a profile, so winning a challenge there can be paid here. Hidden until it's switched on. */
const GitHubLink = () => {
  const on = useSocialProviders()?.github, toast = useToast();
  // undefined until it's known, and if the database isn't ready for it.
  const [login, setLogin] = useState<string | null | undefined>(undefined), [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!on) return undefined;
    let live = true;
    syncGitHub().then((l) => { if (live) setLogin(l); }).catch(() => {});
    return () => { live = false; };
  }, [on]);
  if (!on || login === undefined) return null;
  if (login) return <Button as="a" href={`https://github.com/${login}`} target="_blank" rel="noreferrer" size="lg" variant="outline" leftIcon={<FaGithub />}>{login}</Button>;
  const connect = async () => {
    setBusy(true);
    try { await connectGitHub(); } catch (e) {
      setBusy(false);
      toast({ title: 'Could not connect GitHub', description: e instanceof Error ? e.message : undefined, status: 'error', duration: 7000, isClosable: true });
    }
  };
  return <Button size="lg" variant="outline" leftIcon={<FaGithub />} isLoading={busy} onClick={connect}>Connect GitHub</Button>;
};

export default GitHubLink;
