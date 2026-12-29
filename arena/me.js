// Who is playing, and the bricks everybody has laid. The name is the GitHub account connected on their
// Gigsy profile. Only GitHub can set that, so there's nothing here to type or pick.
import supabase from '../src/supabase/supabaseConfig.ts';
import { isLogin } from './names.js';

// GitHub sends people straight back here, with how it went after the #.
const back = new URLSearchParams(window.location.hash.slice(1)), JUST = 'gigsy-arena:signing-in';
const here = () => ({ redirectTo: `${window.location.origin}/arena` });
/** True once, for someone who has just come back from GitHub. */
export const came = () => { try { const was = sessionStorage.getItem(JUST) === '1'; sessionStorage.removeItem(JUST); return was; } catch { return false; } };
const leave = async (go) => { try { sessionStorage.setItem(JUST, '1'); } catch { /* fine without */ } const { error } = await go; if (error) { came(); throw error; } };
/** What went wrong at GitHub, in plain words, or ''. */
export const trouble = () => {
  const code = back.get('error_code') ?? '', error = back.get('error') ?? '';
  if (!code && !error) return '';
  if (code === 'identity_already_exists') return 'That GitHub account is already connected to another Gigsy account. Sign out, then sign in with GitHub.';
  if (error === 'access_denied') return 'You stopped at GitHub, so nothing has changed. You can still play.';
  return 'GitHub couldn’t sign you in just now. You can still play, and try again in a minute.';
};
export const signIn = () => leave(supabase.auth.signInWithOAuth({ provider: 'github', options: here() }));
/** For someone who signed in another way, like with a wallet. Their account stays the same. */
export const connect = () => leave(supabase.auth.linkIdentity({ provider: 'github', options: here() }));

/** { signedIn, login } */
export const whoAmI = async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    // The sign-in has been read, so it shouldn't stay in the address.
    if (window.location.href.includes('#')) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    if (!session) return { signedIn: false, login: '' };
    // Asks again each time, in case they have connected, changed or disconnected GitHub since.
    const { data } = await supabase.rpc('sync_github_login');
    return { signedIn: true, login: isLogin(data) ? data : '' };
  } catch { return { signedIn: false, login: '' }; }
};

const people = (l) => (Array.isArray(l) ? l : []).filter((x) => isLogin(x?.login) && x.bricks >= 0), device = crypto.randomUUID();
/** "I'm here, and I've laid this many more." Gives back { mine, total, top, here, players, seen }, or null if it can't be reached. */
export const hello = async (contract, bricks, seen) => {
  try {
    const { data: d, error } = await supabase.rpc('arena_here', { p_contract: contract, p_device: device, p_bricks: bricks, p_seen: seen });
    return error || !Number.isFinite(d?.total) ? null : { mine: d.mine ?? null, total: d.total, here: d.here ?? 1, seen: d.seen ?? 0, top: people(d.top), players: people(d.players) };
  } catch { return null; }
};
