import React, { useEffect, useRef, useState } from 'react';
import { Avatar, Box, Button, Flex, Heading, Input, Link, SimpleGrid, Skeleton, Spinner, Text, useToast } from '@chakra-ui/react';
import { FaGithub } from 'react-icons/fa';
import { FiCamera, FiLink, FiX } from 'react-icons/fi';
import { Link as To } from 'react-router-dom';
import type { Profile } from '../../supabase/profiles';
import { getUserContent } from '../../supabase/content';
import { useBreaks } from '../../utils/challengeBoard';
import { useCheaper } from '../../utils/cheaperBoard';
import { useCommunity } from '../../utils/community';
import { safeLink } from '../../utils/communityForm';
import { useLockedEscrows } from '../../utils/escrowCheck';
import { bountyToItem, formatDue } from '../bounty/bountyItem';
import PinCard, { type LedgerItem } from '../listing/PinCard';
import { CARD_COLOURS } from '../../theme/enhanced-theme';
import { Editable } from './Editable';
import { winsOf } from './wins';

const TILT = [-1.4, 1, -0.7, 1.3];
/** Wallet accounts were once given this as a bio. It's no use to anyone. */
const ownWords = (bio?: string) => (/^Authenticated via /.test(bio ?? '') ? '' : bio ?? '');
const site = (s: string) => safeLink(/^https?:\/\//i.test(s) ? s.replace(/^http:/i, 'https:') : `https://${s}`);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Box as="section" mt={{ base: 14, md: 20 }}><Heading as="h2" fontSize={{ base: '3xl', md: '5xl' }} mb={{ base: 6, md: 8 }}>{title}</Heading>{children}</Box>
);

/** A picture you can press to change. */
const Pick = ({ label, busy, onFile, children, ...p }: { label: string; busy: boolean; onFile: (f: File) => void; children?: React.ReactNode } & Omit<React.ComponentProps<typeof Button>, 'children'>) => {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button aria-label={label} isDisabled={busy} onClick={() => input.current?.click()} bg="white" color="navy" boxShadow="card" _hover={{ bg: 'sun' }} {...p}>{busy ? <Spinner size="sm" /> : <FiCamera />}{children}</Button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
    </>
  );
};

export interface Editing {
  /** Saves some of the profile. False if it didn't work; they've been told. */
  save: (changes: Partial<Profile>) => Promise<boolean>;
  picture: (kind: 'avatar' | 'banner', file: File) => Promise<void>;
  busy: 'avatar' | 'banner' | null;
  github: React.ReactNode;
}

/** Someone's profile: what they've won and posted. With `edit`, everything on it can be clicked and changed. */
const ProfileView = ({ profile: p, login, edit, children }: { profile: Profile; login: string | null; edit?: Editing; children?: React.ReactNode }) => {
  const toast = useToast(), breaks = useBreaks(), board = useCheaper(), set = useCommunity(), locked = useLockedEscrows();
  const [posts, setPosts] = useState<Awaited<ReturnType<typeof getUserContent>> | null | undefined>(undefined), [skill, setSkill] = useState('');
  useEffect(() => { let live = true; getUserContent(p.user_id).then((c) => { if (live) setPosts(c); }).catch(() => { if (live) setPosts(null); }); return () => { live = false; }; }, [p.user_id]);

  const wins = login ? winsOf(login, breaks, board, set) : [], skills = p.skills ?? [], name = p.username || p.full_name || 'Someone', bio = ownWords(p.bio);
  const web = p.website ?? '', x = (p.social_links?.twitter ?? '').replace(/^.*(?:x|twitter)\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '');
  const shown = <T extends { status: string }>(a: T[]) => (edit ? a : a.filter((i) => i.status !== 'draft'));
  const item = (kind: string, i: { id: string; title: string; deadline?: string }, by: string, amount?: string): LedgerItem => ({ id: i.id, href: `/${kind.toLowerCase()}s/${i.id}`, title: i.title, subtitle: by, when: i.deadline ? formatDue(i.deadline) : '', amount: amount || kind, tag: kind, searchText: '' });
  const cards: { item: LedgerItem; pay?: boolean }[] = posts ? [
    ...shown(posts.bounties).map((b) => ({ item: bountyToItem(b, locked ?? null), pay: !!edit && b.is_contract_backed && b.status === 'open' })),
    ...shown(posts.projects).map((i) => ({ item: item('Project', i, i.company, i.payment) })),
    ...shown(posts.grants).map((i) => ({ item: item('Grant', i, i.organization, i.funding_amount) })),
    ...shown(posts.hackathons as (typeof posts.hackathons[number] & { status: string })[]).map((i) => ({ item: item('Hackathon', i, i.organizer) })),
  ] : [];

  const addSkill = async () => {
    const s = skill.trim();
    if (!s) return;
    if (skills.some((k) => k.toLowerCase() === s.toLowerCase())) { setSkill(''); return; }
    if (await edit!.save({ skills: [...skills, s] })) setSkill('');
  };
  const share = async () => {
    const url = `${window.location.origin}/people/${login ?? p.user_id}`;
    try { await navigator.clipboard.writeText(url); toast({ title: 'Link copied', status: 'success', duration: 2500 }); } catch { window.prompt('Your profile link', url); }
  };

  return (
    <Container1200>
      <Box position="relative">
        <Box h={{ base: '150px', md: '250px' }} borderRadius={{ base: '2xl', md: '3xl' }} bg="cardano" bgSize="cover" bgPos="center" {...(p.banner_url ? { bgImage: `url("${p.banner_url.replace(/["\\\n]/g, encodeURIComponent)}")` } : { sx: { backgroundImage: 'radial-gradient(rgba(255,255,255,.17) 2px, transparent 2.5px)', backgroundSize: '26px 26px' } })} />
        {edit && <Pick label="Change your cover picture" busy={edit.busy === 'banner'} onFile={(f) => edit.picture('banner', f)} position="absolute" right={{ base: 3, md: 5 }} top={{ base: 3, md: 5 }} size="sm"><Box as="span" ml={2} display={{ base: 'none', md: 'inline' }}>Change cover</Box></Pick>}
      </Box>

      <Flex gap={{ base: 5, md: 10 }} direction={{ base: 'column', md: 'row' }} align="flex-start" px={{ base: 1, md: 10 }}>
        {/* Pinned up like everything else on the board */}
        <Box position="relative" flexShrink={0} mt={{ base: '-72px', md: '-96px' }} bg="white" p={{ base: 2, md: 3 }} pb={{ base: 5, md: 8 }} borderRadius="lg" boxShadow="card" transform="rotate(-4deg)" ml={{ base: 3, md: 0 }}>
          <Box aria-hidden position="absolute" top="-12px" left="50%" w="72px" h="24px" bg="rgba(255,214,107,.9)" transform="translateX(-50%) rotate(3deg)" zIndex={1} />
          <Avatar name={name} src={p.avatar_url || undefined} borderRadius="md" w={{ base: '116px', md: '184px' }} h={{ base: '116px', md: '184px' }} bg="sun" color="navy" sx={{ img: { borderRadius: 'md' }, '.chakra-avatar__initials': { fontSize: { base: '40px', md: '64px' }, fontFamily: 'heading', fontWeight: 900 } }} />
          {edit && <Pick label="Change your picture" busy={edit.busy === 'avatar'} onFile={(f) => edit.picture('avatar', f)} position="absolute" right="-10px" bottom="-6px" w="44px" h="44px" minW="44px" p={0} transform="rotate(4deg)" />}
        </Box>

        <Box flex="1" minW={0} w="100%" pt={{ base: 0, md: 6 }}>
          <Flex justify="space-between" gap={5} align="flex-start" direction={{ base: 'column', lg: 'row' }}>
            <Heading as="h1" fontSize="clamp(34px, 6vw, 76px)" lineHeight="1.02" letterSpacing="-0.045em" minW={0} maxW="100%" sx={{ overflowWrap: 'anywhere' }}>
              {edit ? <Editable value={p.username ?? ''} label="Your name" empty="Your name" max={40} save={async (v) => { if (!v) { toast({ title: 'You need a name', status: 'warning', duration: 3000 }); return false; } return edit.save({ username: v }); }} /> : name}
            </Heading>
            {edit && <Button variant="outline" leftIcon={<FiLink />} onClick={share} flexShrink={0} mt={{ lg: 3 }}>Copy profile link</Button>}
          </Flex>
          <Box fontSize={{ base: 'lg', md: 'xl' }} lineHeight="1.55" maxW="58ch" mt={3}>
            {edit ? <Editable value={bio} label="About you" empty="Say something about yourself" max={400} long save={(v) => edit.save({ bio: v })} /> : bio && <Text whiteSpace="pre-wrap" sx={{ overflowWrap: 'anywhere' }}>{bio}</Text>}
          </Box>

          <Flex gap={{ base: 3, md: 4 }} mt={5} align="center" flexWrap="wrap" fontWeight={600}>
            {edit ? edit.github : login && <Button as="a" href={`https://github.com/${login}`} target="_blank" rel="noreferrer" variant="outline" leftIcon={<FaGithub />}>{login}</Button>}
            {edit ? <Editable value={web} label="Your website" empty="Add a website" max={120} save={(v) => { if (v && !site(v)) { toast({ title: "That doesn't look like a website", status: 'warning', duration: 3000 }); return Promise.resolve(false); } return edit.save({ website: v }); }} show={(v) => v.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')} mx={0} maxW="100%" />
              : site(web) && web && <Link href={site(web)!} isExternal rel="noreferrer nofollow ugc" textDecoration="underline">{web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</Link>}
            {edit ? <Editable value={x} label="Your X name" empty="Add your X" max={60} save={(v) => { const h = v.replace(/^.*(?:x|twitter)\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, ''); if (h && !/^\w{1,15}$/.test(h)) { toast({ title: "That doesn't look like an X name", status: 'warning', duration: 3000 }); return Promise.resolve(false); } return edit.save({ social_links: { ...p.social_links, twitter: h } }); }} show={(v) => `@${v} on X`} mx={0} maxW="100%" />
              : /^\w{1,15}$/.test(x) && <Link href={`https://x.com/${x}`} isExternal rel="noreferrer nofollow ugc" textDecoration="underline">@{x} on X</Link>}
          </Flex>

          {(edit || skills.length > 0) && (
            <Flex as="ul" listStyleType="none" gap={2} mt={5} flexWrap="wrap" align="center" aria-label="Skills">
              {skills.map((s, i) => (
                <Flex as="li" key={s} align="center" bg={CARD_COLOURS[i % 4]} borderRadius="full" pl={4} pr={edit ? 1 : 4} py={edit ? 1 : 1.5} fontWeight={600}>
                  {s}{edit && <Box as="button" type="button" aria-label={`Remove ${s}`} onClick={() => edit.save({ skills: skills.filter((k) => k !== s) })} ml={1} w="28px" h="28px" display="inline-flex" alignItems="center" justifyContent="center" borderRadius="full" _hover={{ bg: 'blackAlpha.200' }}><FiX /></Box>}
                </Flex>
              ))}
              {edit && skills.length < 15 && <Box as="li"><form onSubmit={(e) => { e.preventDefault(); addSkill(); }}><Input value={skill} onChange={(e) => setSkill(e.target.value)} onBlur={addSkill} maxLength={30} placeholder="Add a skill" aria-label="Add a skill" w="150px" h="38px" border="2px dashed" borderColor="line" bg="transparent" /></form></Box>}
            </Flex>
          )}
        </Box>
      </Flex>

      {(wins.length > 0 || edit) && (
        <Section title="Wins">
          {wins.length ? (
            <SimpleGrid as="ul" listStyleType="none" columns={{ base: 1, sm: 2, lg: 3 }} spacing={6}>
              {wins.map((w, i) => (
                <Box as="li" key={w.id}>
                  <Flex as={To} to={w.to} direction="column" h="100%" minH="210px" bg={w.big === '♛' ? 'navy' : CARD_COLOURS[i % 4]} color={w.big === '♛' ? 'white' : 'navy'} borderRadius="2xl" p={7} transform={`rotate(${TILT[i % 4]}deg)`} transition="transform .2s" _hover={{ transform: 'rotate(0) translateY(-4px)', textDecoration: 'none' }}>
                    <Text fontFamily="heading" fontWeight={900} fontSize="6xl" lineHeight="1" letterSpacing="-0.05em" color={w.big === '♛' ? 'sun' : 'navy'}>{w.big}</Text>
                    <Text fontWeight={700} fontSize="xl" mt="auto" pt={6} sx={{ overflowWrap: 'anywhere' }}>{w.title}</Text><Text>{w.says}</Text>
                  </Flex>
                </Box>
              ))}
            </SimpleGrid>
          ) : (
            <Flex border="3px dashed" borderColor="line" borderRadius="2xl" p={{ base: 6, md: 9 }} gap={5} align={{ md: 'center' }} justify="space-between" direction={{ base: 'column', md: 'row' }}>
              <Text fontSize="lg" maxW="52ch">{login ? "Nothing yet. Break something, or make it cheaper, and it'll be pinned up here." : 'Connect GitHub and everything you win in the challenges gets pinned up here.'}</Text>
              <Button as={To} to="/challenges" size="lg" flexShrink={0} alignSelf="flex-start">Take on a challenge</Button>
            </Flex>
          )}
        </Section>
      )}

      {posts === undefined ? <Section title="Posts"><SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} spacing={6}>{[0, 1].map((i) => <Skeleton key={i} h="190px" borderRadius="xl" />)}</SimpleGrid></Section>
        : posts === null ? edit && <Section title="Posts"><Text>Your posts couldn't be loaded. Reload the page to try again.</Text></Section>
          : cards.length > 0 && (
            <Section title="Posts">
              <SimpleGrid as="ul" listStyleType="none" columns={{ base: 1, sm: 2, lg: 3 }} spacing={6} alignItems="start">
                {cards.map(({ item: c, pay }, i) => <Box as="li" key={c.id}><Box h="190px"><PinCard item={c} rotate={TILT[i % 4]} /></Box>{pay && <Button as={To} to={`${c.href}#winner`} w="100%" mt={5}>Pick a winner</Button>}</Box>)}
              </SimpleGrid>
            </Section>
          )}
      {children}
    </Container1200>
  );
};

const Container1200 = ({ children }: { children: React.ReactNode }) => <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} pt={{ base: 4, md: 8 }}>{children}</Box>;

export default ProfileView;
