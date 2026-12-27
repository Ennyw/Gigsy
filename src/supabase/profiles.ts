import supabase from './supabaseConfig';

// Define the Profile type
export interface Profile {
  id: string;
  user_id: string;
  username: string;
  full_name?: string;
  avatar_url?: string;
  banner_url?: string;
  bio?: string;
  skills?: string[];
  website?: string;
  social_links?: {
    twitter?: string;
    github?: string;
    linkedin?: string;
    [key: string]: string | undefined;
  };
  cardano_wallet?: string | null;
  cardano_address?: string | null;
  wallet_identity?: string | null; // set only by the wallet-auth function
  github_login?: string | null; // set only by sync_github_login()
  // Private: kept in profile_cvs, which only the owner can read, never in profiles.
  cv_file_url?: string | null;
  cv_file_name?: string | null;
  cv_content?: {
    summary?: string;
    experience?: Array<{
      id: string;
      title: string;
      company: string;
      location?: string;
      startDate: string;
      endDate?: string;
      current?: boolean;
      description: string;
    }>;
    education?: Array<{
      id: string;
      degree: string;
      institution: string;
      location?: string;
      startDate: string;
      endDate?: string;
      current?: boolean;
      description?: string;
    }>;
    certifications?: Array<{
      id: string;
      name: string;
      issuer: string;
      date: string;
      expiryDate?: string;
      credentialId?: string;
      url?: string;
    }>;
  } | null;
  created_at?: string;
  updated_at?: string;
}

// Cache keys
const PROFILE_CACHE_KEY = 'cardano_create_profile_cache';
const PROFILE_CACHE_TIMESTAMP_KEY = 'cardano_create_profile_cache_timestamp';
const CACHE_TTL = 60 * 60 * 1000; // 1 hour in milliseconds

// Profile cache functions
const saveProfileToCache = (userId: string, profile: Profile) => {
  try {
    const currentCache = JSON.parse(localStorage.getItem(PROFILE_CACHE_KEY) || '{}');
    currentCache[userId] = profile;
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(currentCache));
    localStorage.setItem(PROFILE_CACHE_TIMESTAMP_KEY, JSON.stringify({
      ...JSON.parse(localStorage.getItem(PROFILE_CACHE_TIMESTAMP_KEY) || '{}'),
      [userId]: Date.now()
    }));
  } catch (error) {
    console.warn('Failed to save profile to cache:', error);
  }
};

// Export this function so it can be used by other components
export const getProfileFromCache = (userId: string): Profile | null => {
  try {
    const cache = JSON.parse(localStorage.getItem(PROFILE_CACHE_KEY) || '{}');
    const timestamps = JSON.parse(localStorage.getItem(PROFILE_CACHE_TIMESTAMP_KEY) || '{}');
    const profile = cache[userId];
    const timestamp = timestamps[userId] || 0;
    
    // Check if cache is valid (within TTL)
    if (profile && Date.now() - timestamp < CACHE_TTL) {
      console.log('Using cached profile for', userId);
      return profile;
    }
    return null;
  } catch (error) {
    console.warn('Failed to get profile from cache:', error);
    return null;
  }
};

export const getProfileByUserId = async (userId: string): Promise<Profile | null> => {
  // First try to get from cache for immediate response
  const cachedProfile = getProfileFromCache(userId);
  if (cachedProfile) {
    // Still fetch fresh data in the background
    fetchAndCacheProfile(userId);
    return cachedProfile;
  }
  
  // If not in cache, fetch from server
  return fetchAndCacheProfile(userId);
};

// The CV lives in its own owner-only table. For anyone else's profile this returns nothing.
const CV_FIELDS = ['cv_file_url', 'cv_file_name', 'cv_content'] as const;
type CVFields = Pick<Profile, (typeof CV_FIELDS)[number]>;

const fetchCV = async (userId: string): Promise<CVFields> => {
  const { data, error } = await supabase
    .from('profile_cvs')
    .select(CV_FIELDS.join(', '))
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data ?? {}) as CVFields;
};

// Helper function to fetch and cache profile
const fetchAndCacheProfile = async (userId: string): Promise<Profile | null> => {
  console.log('Fetching fresh profile data for', userId);
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
    
    const profile = { ...data, ...(await fetchCV(userId)) } as Profile;
    saveProfileToCache(userId, profile);
    return profile;
  } catch (error) {
    console.error('Exception fetching profile:', error);
    return null;
  }
};

/** What everyone can see of someone, by their connected GitHub name or their id. null if there's nobody. */
export const getPublicProfile = async (who: string): Promise<Profile | null> => {
  const id = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(who);
  if (!id && !/^[a-z\d][a-z\d-]{0,38}$/i.test(who)) return null;
  const from = supabase.from('profiles').select('id, user_id, username, full_name, avatar_url, banner_url, bio, skills, website, social_links, github_login');
  // GitHub names have no wildcards in them, so this only ignores capitals.
  const { data, error } = await (id ? from.eq('user_id', who) : from.ilike('github_login', who)).maybeSingle();
  if (error) throw error;
  return data as Profile | null;
};

// Create a new profile
export const createProfile = async (profile: Omit<Profile, 'id' | 'created_at' | 'updated_at'>): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .insert(profile)
    .select()
    .single();
  
  if (error) {
    console.error('Error creating profile:', error);
    return null;
  }
  
  // Cache the newly created profile
  if (data) {
    saveProfileToCache(profile.user_id, data as Profile);
  }
  
  return data as Profile;
};

// Update an existing profile
export const updateProfile = async (userId: string, updates: Partial<Profile>): Promise<Profile | null> => {
  
  try {
    // First verify the profile exists
    const { data: existingProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (fetchError) {
      console.error('Error fetching existing profile:', fetchError);
      throw fetchError;
    }
    
    if (!existingProfile) {
      console.error('No profile found to update');
      return null;
    }
    
    // CV fields go to the private table, everything else to the public profile
    const cv: Record<string, unknown> = {};
    const publicFields: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates)) {
      ((CV_FIELDS as readonly string[]).includes(key) ? cv : publicFields)[key] = value;
    }

    if (Object.keys(cv).length) {
      const { error } = await supabase.from('profile_cvs').upsert({ user_id: userId, ...cv });
      if (error) {
        console.error('Error saving CV:', error);
        return null;
      }
    }

    let saved = existingProfile;
    if (Object.keys(publicFields).length) {
      const { data, error } = await supabase
        .from('profiles')
        .update(publicFields)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        console.error('Error updating profile:', error);
        return null;
      }
      saved = data;
    }

    // Update cache with the new profile data
    const profile = { ...saved, ...(await fetchCV(userId)) } as Profile;
    saveProfileToCache(userId, profile);
    return profile;
  } catch (error) {
    console.error('Exception during profile update:', error);
    return null;
  }
};

// Initialize a user profile after sign-up
export const initializeUserProfile = async (userId: string, username?: string, avatarUrl?: string, userMetadata?: any): Promise<Profile | null> => {
  console.log(`Initializing profile for user ${userId}, username: ${username || 'not provided'}`);
  console.log('User metadata:', userMetadata);

  // Check if profile already exists
  const existingProfile = await getProfileByUserId(userId);
  if (existingProfile) {
    console.log('Profile already exists, returning existing profile:', existingProfile);
    return existingProfile;
  }
  
  // Extract Cardano information from metadata if available
  const cardanoAddress = userMetadata?.cardano_address;
  const walletName = userMetadata?.wallet_name;
  
  // Create new profile with OAuth/Cardano data
  const profileData = {
    user_id: userId,
    username: username || `user_${userId.substring(0, 8)}`,
    avatar_url: avatarUrl,
    skills: [],
    // Add Cardano information if available
    ...(cardanoAddress && { cardano_address: cardanoAddress }),
    ...(walletName && { cardano_wallet: walletName }),
  };
  
  console.log('Creating new profile with:', profileData);
  return await createProfile(profileData);
};

// Get multiple profiles by user IDs
export const getProfilesByUserIds = async (userIds: string[]): Promise<Profile[]> => {
  // Try to get profiles from cache first
  const profiles: Profile[] = [];
  const uncachedUserIds: string[] = [];
  
  for (const userId of userIds) {
    const cachedProfile = getProfileFromCache(userId);
    if (cachedProfile) {
      profiles.push(cachedProfile);
    } else {
      uncachedUserIds.push(userId);
    }
  }
  
  // Fetch only the profiles that weren't in cache
  if (uncachedUserIds.length > 0) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .in('user_id', uncachedUserIds);
    
    if (error) {
      console.error('Error fetching profiles:', error);
    } else if (data) {
      // Cache the newly fetched profiles
      for (const profile of data) {
        saveProfileToCache(profile.user_id, profile as Profile);
        profiles.push(profile as Profile);
      }
    }
  }
  
  return profiles;
};

// Update skills array
export const updateProfileSkills = async (userId: string, skills: string[]): Promise<boolean> => {
  const { error } = await supabase
    .from('profiles')
    .update({ skills })
    .eq('user_id', userId);
  
  if (error) {
    console.error('Error updating skills:', error);
    return false;
  }
  
  // Update cache
  const cachedProfile = getProfileFromCache(userId);
  if (cachedProfile) {
    cachedProfile.skills = skills;
    saveProfileToCache(userId, cachedProfile);
  }
  
  return true;
};

// Update social links
export const updateSocialLinks = async (userId: string, socialLinks: Profile['social_links']): Promise<boolean> => {
  const { error } = await supabase
    .from('profiles')
    .update({ social_links: socialLinks })
    .eq('user_id', userId);
  
  if (error) {
    console.error('Error updating social links:', error);
    return false;
  }
  
  // Update cache
  const cachedProfile = getProfileFromCache(userId);
  if (cachedProfile) {
    cachedProfile.social_links = socialLinks;
    saveProfileToCache(userId, cachedProfile);
  }
  
  return true;
}; 