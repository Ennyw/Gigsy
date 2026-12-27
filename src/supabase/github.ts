import supabase from './supabaseConfig';

/** Sends someone to GitHub to connect their account, and back to their profile. */
export const connectGitHub = async () => {
  const { error } = await supabase.auth.linkIdentity({ provider: 'github', options: { redirectTo: `${window.location.origin}/profile` } });
  if (error) throw error;
};

/** The GitHub name on the signed-in person's profile, freshly copied from the account they connected. */
export const syncGitHub = async (): Promise<string | null> => {
  const { data, error } = await supabase.rpc('sync_github_login');
  if (error) throw error;
  return (data as string | null) || null;
};

export interface GitHubProfile { github_login: string; cardano_address: string | null }
/** The Gigsy profiles of people on GitHub, by lower-case name. Empty if it can't be read. */
export const profilesOnGitHub = async (logins: string[]): Promise<Record<string, GitHubProfile>> => {
  if (!logins.length) return {};
  const { data, error } = await supabase.from('profiles').select('github_login, cardano_address').in('github_login', logins);
  return error ? {} : Object.fromEntries((data as GitHubProfile[]).map((p) => [p.github_login.toLowerCase(), p]));
};
