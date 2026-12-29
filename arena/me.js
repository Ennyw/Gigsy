// Who is playing, and the bricks everybody has laid. The name is the GitHub account connected on their
// Gigsy profile. Only GitHub can set that, so there's nothing here to type or pick.
import supabase from '../src/supabase/supabaseConfig.ts';
import { isLogin } from './names.js';

/** { signedIn, login } */
export const whoAmI = async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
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
