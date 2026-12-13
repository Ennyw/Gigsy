import supabase from './supabaseConfig';

// Applications to bounties (table bounty_applications). The database decides
// who may read or change what; see the migration for the rules.

export type ApplicationStatus = 'applied' | 'shortlisted' | 'declined' | 'withdrawn' | 'awarded';

export interface Applicant {
  username: string;
  full_name?: string | null;
  avatar_url?: string | null;
  /** Where the applicant wants to be paid. */
  cardano_address?: string | null;
}

export interface BountyApplication {
  id: string;
  bounty_id: string;
  applicant_id: string;
  pitch: string;
  work_url?: string | null;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
  applicant?: Applicant | null;
}

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  declined: 'Not chosen',
  withdrawn: 'Withdrawn',
  awarded: 'Winner',
};

const fail = (error: { message: string; code?: string }) => {
  if (error.code === '23505') throw new Error('You have already applied for this bounty.');
  if (error.code === '42501') throw new Error(error.message || 'You are not allowed to do that.');
  throw new Error(error.message);
};

/** The signed-in user's application for a bounty, if any. */
export const getMyApplication = async (bountyId: string, userId: string): Promise<BountyApplication | null> => {
  const { data, error } = await supabase
    .from('bounty_applications')
    .select('*')
    .eq('bounty_id', bountyId)
    .eq('applicant_id', userId)
    .maybeSingle();
  if (error) fail(error);
  return data;
};

/** Applications for a bounty you posted, newest first, with each applicant's profile. */
export const getApplicationsForBounty = async (bountyId: string): Promise<BountyApplication[]> => {
  const { data, error } = await supabase
    .from('bounty_applications')
    .select('*')
    .eq('bounty_id', bountyId)
    .order('created_at', { ascending: false });
  if (error) fail(error);
  const rows = (data ?? []) as BountyApplication[];
  if (!rows.length) return rows;

  const { data: people, error: peopleError } = await supabase
    .from('profiles')
    .select('user_id, username, full_name, avatar_url, cardano_address')
    .in('user_id', rows.map((r) => r.applicant_id));
  if (peopleError) fail(peopleError);
  const byId = new Map((people ?? []).map((p: any) => [p.user_id, p]));
  return rows.map((r) => ({ ...r, applicant: byId.get(r.applicant_id) ?? null }));
};

/** Public count of active applications. */
export const getApplicationCount = async (bountyId: string): Promise<number> => {
  const { data, error } = await supabase.rpc('bounty_application_count', { b: bountyId });
  if (error) return 0;
  return Number(data ?? 0);
};

export const applyForBounty = async (
  bountyId: string,
  userId: string,
  pitch: string,
  workUrl?: string,
): Promise<BountyApplication> => {
  const { data, error } = await supabase
    .from('bounty_applications')
    .insert({ bounty_id: bountyId, applicant_id: userId, pitch: pitch.trim(), work_url: workUrl?.trim() || null })
    .select()
    .single();
  if (error) fail(error);
  return data as BountyApplication;
};

export const updateMyApplication = async (
  id: string,
  changes: { pitch?: string; work_url?: string | null; status?: 'withdrawn' },
): Promise<BountyApplication> => {
  const { data, error } = await supabase.from('bounty_applications').update(changes).eq('id', id).select().single();
  if (error) fail(error);
  return data as BountyApplication;
};

/** Poster only: move an application along. */
export const setApplicationStatus = async (id: string, status: Exclude<ApplicationStatus, 'withdrawn'>) => {
  const { error } = await supabase.from('bounty_applications').update({ status }).eq('id', id);
  if (error) fail(error);
};
