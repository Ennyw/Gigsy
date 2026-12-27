import React, { useEffect, useState } from 'react';
import { Button, Center, Heading, Spinner, Text } from '@chakra-ui/react';
import { Link as To, useParams } from 'react-router-dom';
import ProfileView from '../components/profile/ProfileView';
import { getPublicProfile, type Profile } from '../supabase/profiles';

/** Anyone's profile, as everyone else sees it: /people/their-github-name, or their id if they haven't connected one. */
const PersonPage = () => {
  const { who = '' } = useParams(), [p, setP] = useState<Profile | null | undefined>(undefined);
  useEffect(() => { let live = true; setP(undefined); getPublicProfile(who).then((x) => { if (live) setP(x); }).catch(() => { if (live) setP(null); }); return () => { live = false; }; }, [who]);
  useEffect(() => { document.title = `${p?.username ?? 'Profile'} | Gigsy`; return () => { document.title = 'Gigsy'; }; }, [p]);
  if (p === undefined) return <Center minH="70vh"><Spinner size="xl" color="cardano" label="Loading" /></Center>;
  if (!p) return (
    <Center minH="70vh" flexDirection="column" gap={5} px={4} textAlign="center">
      <Heading as="h1" fontSize="4xl">Nobody here</Heading><Text fontSize="lg" maxW="44ch">They may not have a Gigsy profile, or haven't connected their GitHub to it.</Text>
      <Button as={To} to="/challenges" size="lg">See the challenges</Button>
    </Center>
  );
  return <ProfileView profile={p} login={p.github_login ?? null} />;
};

export default PersonPage;
