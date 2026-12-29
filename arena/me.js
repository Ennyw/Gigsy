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

const tidy = (t) => (t && Number.isFinite(t.total) ? { total: t.total, people: t.people ?? 0, mine: t.mine ?? null, top: (t.top ?? []).filter((x) => isLogin(x.login) && x.bricks > 0) } : null);
const ask = async (name, args) => { try { const { data, error } = await supabase.rpc(name, args); return error ? null : tidy(data); } catch { return null; } };
/** Everyone's bricks under a contract, or null if they can't be read. */
export const tower = (contract) => ask('arena_tower', { p_contract: contract });
/** Adds to mine. Gives the tower back, with how many I have now. */
export const lay = (contract, bricks) => ask('arena_lay', { p_contract: contract, p_bricks: bricks });
