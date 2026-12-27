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

export const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Box as="section"><Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} mb={4}>{title}</Heading>{children}</Box>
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
    <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} pt={{ base: 3, md: 5 }} display="grid" gridTemplateColumns={{ base: 'minmax(0, 1fr)', lg: '340px minmax(0, 1fr)' }} gap={{ base: 9, lg: 10 }} alignItems="start">
      {/* You, on one card */}
      <Box bg="white" borderRadius="2xl" boxShadow="card" p={3} pb={6}>
        <Box position="relative">
          <Box h="104px" borderRadius="xl" bg="cardano" bgSize="cover" bgPos="center" {...(p.banner_url ? { bgImage: `url("${p.banner_url.replace(/["\\\n]/g, encodeURIComponent)}")` } : { sx: { backgroundImage: 'radial-gradient(rgba(255,255,255,.17) 2px, transparent 2.5px)', backgroundSize: '26px 26px' } })} />
          {edit && <Pick label="Change your cover picture" busy={edit.busy === 'banner'} onFile={(f) => edit.picture('banner', f)} position="absolute" right={2} top={2} w="36px" h="36px" minW="36px" p={0} />}
        </Box>
        <Box px={3}>
          <Flex align="flex-end" justify="space-between" gap={3} mt="-52px">
            <Box position="relative" flexShrink={0} bg="white" p={2} pb={4} borderRadius="lg" boxShadow="card" transform="rotate(-4deg)">
              <Box aria-hidden position="absolute" top="-9px" left="50%" w="52px" h="18px" bg="rgba(255,214,107,.9)" transform="translateX(-50%) rotate(3deg)" zIndex={1} />
              <Avatar name={name} src={p.avatar_url || undefined} borderRadius="md" w="96px" h="96px" bg="sun" color="navy" sx={{ img: { borderRadius: 'md' }, '.chakra-avatar__initials': { fontSize: '36px', fontFamily: 'heading', fontWeight: 900 } }} />
              {edit && <Pick label="Change your picture" busy={edit.busy === 'avatar'} onFile={(f) => edit.picture('avatar', f)} position="absolute" right="-12px" bottom="-8px" w="36px" h="36px" minW="36px" p={0} transform="rotate(4deg)" />}
            </Box>
            {edit && <Button variant="outline" size="sm" leftIcon={<FiLink />} onClick={share} flexShrink={0}>Copy link</Button>}
          </Flex>
          <Heading as="h1" fontSize={name.length > 12 ? '3xl' : '4xl'} lineHeight="1.08" letterSpacing="-0.04em" mt={5} sx={{ overflowWrap: 'anywhere' }}>
            {edit ? <Editable value={p.username ?? ''} label="Your name" empty="Your name" max={40} save={async (v) => { if (!v) { toast({ title: 'You need a name', status: 'warning', duration: 3000 }); return false; } return edit.save({ username: v }); }} /> : name}
          </Heading>
          <Box lineHeight="1.5" mt={2}>
            {edit ? <Editable value={bio} label="About you" empty="Say something about yourself" max={400} long save={(v) => edit.save({ bio: v })} /> : bio && <Text whiteSpace="pre-wrap" sx={{ overflowWrap: 'anywhere' }}>{bio}</Text>}
          </Box>

          <Flex columnGap={4} rowGap={2} mt={4} align="center" flexWrap="wrap" fontWeight={600} fontSize="sm">
            {edit ? edit.github : login && <Button as="a" href={`https://github.com/${login}`} target="_blank" rel="noreferrer" variant="outline" size="sm" leftIcon={<FaGithub />}>{login}</Button>}
            {edit ? <Editable value={web} label="Your website" empty="Add a website" max={120} save={(v) => { if (v && !site(v)) { toast({ title: "That doesn't look like a website", status: 'warning', duration: 3000 }); return Promise.resolve(false); } return edit.save({ website: v }); }} show={(v) => v.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')} />
              : site(web) && web && <Link href={site(web)!} isExternal rel="noreferrer nofollow ugc" textDecoration="underline">{web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</Link>}
            {edit ? <Editable value={x} label="Your X name" empty="Add your X" max={60} save={(v) => { const h = v.replace(/^.*(?:x|twitter)\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, ''); if (h && !/^\w{1,15}$/.test(h)) { toast({ title: "That doesn't look like an X name", status: 'warning', duration: 3000 }); return Promise.resolve(false); } return edit.save({ social_links: { ...p.social_links, twitter: h } }); }} show={(v) => `@${v} on X`} />
              : /^\w{1,15}$/.test(x) && <Link href={`https://x.com/${x}`} isExternal rel="noreferrer nofollow ugc" textDecoration="underline">@{x} on X</Link>}
          </Flex>

          {(edit || skills.length > 0) && (
            <Flex as="ul" listStyleType="none" gap={2} mt={4} flexWrap="wrap" align="center" fontSize="sm" aria-label="Skills">
              {skills.map((s, i) => (
                <Flex as="li" key={s} align="center" bg={CARD_COLOURS[i % 4]} borderRadius="full" pl={3} pr={edit ? 0.5 : 3} py={edit ? 0.5 : 1} fontWeight={600}>
                  {s}{edit && <Box as="button" type="button" aria-label={`Remove ${s}`} onClick={() => edit.save({ skills: skills.filter((k) => k !== s) })} ml={1} w="28px" h="28px" display="inline-flex" alignItems="center" justifyContent="center" borderRadius="full" _hover={{ bg: 'blackAlpha.200' }}><FiX /></Box>}
                </Flex>
              ))}
              {edit && skills.length < 15 && <Box as="li"><form onSubmit={(e) => { e.preventDefault(); addSkill(); }}><Input value={skill} onChange={(e) => setSkill(e.target.value)} onBlur={addSkill} maxLength={30} placeholder="Add a skill" aria-label="Add a skill" w="120px" h="32px" fontSize="sm" border="2px dashed" borderColor="line" bg="transparent" /></form></Box>}
            </Flex>
          )}
        </Box>
      </Box>

      <Flex direction="column" gap={{ base: 9, md: 8 }} minW={0}>
      {(wins.length > 0 || edit) && (
        <Section title="Wins">
          {wins.length ? (
            <SimpleGrid as="ul" listStyleType="none" columns={{ base: 2, xl: 3 }} spacing={{ base: 3, md: 5 }}>
              {wins.map((w, i) => (
                <Box as="li" key={w.id}>
                  <Flex as={To} to={w.to} direction="column" h="100%" minH="136px" bg={w.big === '♛' ? 'navy' : CARD_COLOURS[i % 4]} color={w.big === '♛' ? 'white' : 'navy'} borderRadius="xl" p={{ base: 4, md: 5 }} transform={`rotate(${TILT[i % 4]}deg)`} transition="transform .2s" _hover={{ transform: 'rotate(0) translateY(-4px)', textDecoration: 'none' }}>
                    <Text fontFamily="heading" fontWeight={900} fontSize="4xl" lineHeight="1" letterSpacing="-0.05em" color={w.big === '♛' ? 'sun' : 'navy'}>{w.big}</Text>
                    <Text fontWeight={700} mt="auto" pt={4} sx={{ overflowWrap: 'anywhere' }}>{w.title}</Text><Text fontSize="sm">{w.says}</Text>
                  </Flex>
                </Box>
              ))}
            </SimpleGrid>
          ) : (
            <Flex border="3px dashed" borderColor="line" borderRadius="xl" p={5} gap={4} align={{ md: 'center' }} justify="space-between" direction={{ base: 'column', md: 'row' }}>
              <Text maxW="46ch">{login ? "Nothing yet. Break something, or make it cheaper, and it'll be pinned up here." : 'Connect GitHub and everything you win in the challenges gets pinned up here.'}</Text>
              <Button as={To} to="/challenges" flexShrink={0} alignSelf="flex-start">Take on a challenge</Button>
            </Flex>
          )}
        </Section>
      )}

      {posts === undefined ? <Section title="Posts"><SimpleGrid columns={{ base: 2, xl: 3 }} spacing={{ base: 3, md: 5 }}>{[0, 1].map((i) => <Skeleton key={i} h="136px" borderRadius="xl" />)}</SimpleGrid></Section>
        : posts === null ? edit && <Section title="Posts"><Text>Your posts couldn't be loaded. Reload the page to try again.</Text></Section>
          : cards.length > 0 && (
            <Section title="Posts">
              <SimpleGrid as="ul" listStyleType="none" columns={{ base: 2, xl: 3 }} spacing={{ base: 3, md: 5 }} alignItems="start">
                {cards.map(({ item: c, pay }, i) => <Box as="li" key={c.id}><Box h="136px"><PinCard item={c} size="sm" rotate={TILT[i % 4] / 2} /></Box>{pay && <Button as={To} to={`${c.href}#winner`} size="sm" w="100%" mt={3}>Pick a winner</Button>}</Box>)}
              </SimpleGrid>
            </Section>
          )}
      {children}
      </Flex>
    </Box>
  );
};

export default ProfileView;
