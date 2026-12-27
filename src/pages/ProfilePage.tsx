import React, { useEffect, useState } from 'react';
import { Box, Button, Center, Collapse, Flex, Heading, Spinner, Text, useToast } from '@chakra-ui/react';
import { Navigate } from 'react-router-dom';
import CVSection from '../components/CVSection';
import WalletConnect from '../components/WalletConnect';
import GitHubLink from '../components/profile/GitHubLink';
import ProfileView from '../components/profile/ProfileView';
import { shrink } from '../components/profile/pictures';
import { useAuth } from '../contexts/AuthContext';
import type { Profile } from '../supabase/profiles';
import { uploadBannerImage, uploadProfileImage } from '../supabase/storage';

/** Your own profile. Everything on it is changed where it stands, and saves by itself. */
const ProfilePage = () => {
  const { currentUser, userProfile, updateUserProfile, profileLoading, loading } = useAuth();
  const toast = useToast();
  const [login, setLogin] = useState<string | null>(null), [busy, setBusy] = useState<'avatar' | 'banner' | null>(null), [cv, setCv] = useState(false);
  useEffect(() => { document.title = 'Your profile | Gigsy'; return () => { document.title = 'Gigsy'; }; }, []);

  if (!loading && !currentUser) return <Navigate to="/auth/login?next=%2Fprofile" replace />;
  if (!userProfile || !currentUser) return (
    <Center minH="70vh" flexDirection="column" gap={5} px={4} textAlign="center">
      {loading || profileLoading ? <Spinner size="xl" color="cardano" label="Loading your profile" /> : <><Heading as="h1" fontSize="3xl">Your profile didn't load</Heading><Button onClick={() => window.location.reload()}>Try again</Button></>}
    </Center>
  );

  const save = async (changes: Partial<Profile>) => {
    const { error } = await updateUserProfile(changes) as { error: unknown };
    if (error) toast({ title: "That didn't save", description: 'Check your connection and try again.', status: 'error', duration: 6000, isClosable: true });
    return !error;
  };
  const picture = async (kind: 'avatar' | 'banner', file: File) => {
    setBusy(kind);
    try {
      const small = kind === 'avatar' ? await shrink(file, 480, 480) : await shrink(file, 1800, 560);
      const url = await (kind === 'avatar' ? uploadProfileImage : uploadBannerImage)(currentUser.id, small);
      if (!url) throw new Error('It could not be uploaded. Try again.');
      await save(kind === 'avatar' ? { avatar_url: url } : { banner_url: url });
    } catch (e) {
      toast({ title: "That picture didn't work", description: e instanceof Error ? e.message : undefined, status: 'error', duration: 6000, isClosable: true });
    } finally { setBusy(null); }
  };

  const github = login ?? userProfile.github_login ?? null;
  return (
    <ProfileView profile={userProfile} login={github} edit={{ save, picture, busy, github: <GitHubLink onLogin={setLogin} /> }}>
      <Box as="section" mt={{ base: 14, md: 20 }}>
        <Heading as="h2" fontSize={{ base: '3xl', md: '5xl' }} mb={2}>Only you see this</Heading>
        <Text color="muted" fontSize="lg" mb={8}>Your wallet, for getting paid, and your CV.</Text>
        <Flex gap={6} direction={{ base: 'column', lg: 'row' }} align="stretch">
          <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }} flex="1" minW={0}><Heading as="h3" fontSize="2xl" mb={5}>Wallet</Heading><WalletConnect buttonText="Connect a wallet" /></Box>
          <Flex bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }} flex="1" minW={0} direction="column" align="flex-start">
            <Heading as="h3" fontSize="2xl" mb={3}>CV</Heading>
            <Text mb={5}>{userProfile.cv_file_name || userProfile.cv_content ? 'You have one saved.' : "You haven't added one. You don't need it for challenges."}</Text>
            <Button variant="outline" mt="auto" aria-expanded={cv} onClick={() => setCv(!cv)}>{cv ? 'Close' : userProfile.cv_file_name || userProfile.cv_content ? 'Open your CV' : 'Add a CV'}</Button>
          </Flex>
        </Flex>
        <Collapse in={cv} unmountOnExit><Box bg="white" borderRadius="2xl" p={{ base: 4, md: 8 }} mt={6}>
          <CVSection profile={userProfile} isEditing onUpdateProfile={async (u) => { const { error } = await updateUserProfile(u) as { error: unknown }; if (error) throw error; }} />
        </Box></Collapse>
      </Box>
    </ProfileView>
  );
};

export default ProfilePage;
