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
  // CV-related fields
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

// Create SQL type for the profile table
export const createProfilesTable = async () => {
  try {
    // Check if table exists first
    const { data: existingTables, error: tableError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1);

    if (tableError && tableError.code !== 'PGRST116') {
      console.error('Error checking profiles table:', tableError);
      return false;
    }

    if (existingTables) {
      console.log('Profiles table already exists');

      // Check if cardano columns exist and add them if they don't
      await addCardanoColumnsIfNeeded();
      
      return true;
    }

    // Create the profiles table
    const { error: createError } = await supabase.rpc('create_profiles_table');
    
    if (createError) {
      console.error('Error creating profiles table:', createError);
      throw createError;
    }
    
    console.log('Profiles table created successfully');
    return true;
  } catch (error) {
    console.error('Error creating profiles table:', error);
    return false;
  }
};

// New function to add Cardano wallet columns if they don't exist
const addCardanoColumnsIfNeeded = async () => {
  try {
    // First try to check if columns exist using SQL query directly
    const { data: cardanoWalletColumn, error: walletError } = await supabase
      .from('profiles')
      .select('cardano_wallet')
      .limit(1);
    
    // If we get an error about the column not existing
    if (walletError && walletError.message.includes('column') && walletError.message.includes('does not exist')) {
      console.log('Adding cardano_wallet column to profiles table using direct SQL...');
      
      try {
        // Try to use the exec_sql RPC function if it exists
        const { error: execError } = await supabase.rpc('exec_sql', { 
          sql: 'ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cardano_wallet TEXT'
        });
        
        if (execError) {
          console.log('exec_sql RPC not available, will need manual intervention');
          console.log('Please run this SQL in the Supabase SQL Editor:');
          console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cardano_wallet TEXT;');
          console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cardano_address TEXT;');
        } else {
          console.log('cardano_wallet column added successfully');
          
          // Add cardano_address column
          await supabase.rpc('exec_sql', { 
            sql: 'ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cardano_address TEXT'
          });
          console.log('cardano_address column added successfully');
        }
      } catch (directError) {
        console.error('Error adding columns directly:', directError);
      }
    } else {
      // Check if cardano_address exists
      const { data: cardanoAddressColumn, error: addressError } = await supabase
        .from('profiles')
        .select('cardano_address')
        .limit(1);
      
      if (addressError && addressError.message.includes('column') && addressError.message.includes('does not exist')) {
        console.log('Adding cardano_address column to profiles table...');
        
        try {
          const { error: execError } = await supabase.rpc('exec_sql', { 
            sql: 'ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cardano_address TEXT'
          });
          
          if (execError) {
            console.log('exec_sql RPC not available, will need manual intervention');
            console.log('Please run this SQL in the Supabase SQL Editor:');
            console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cardano_address TEXT;');
          } else {
            console.log('cardano_address column added successfully');
          }
        } catch (directError) {
          console.error('Error adding cardano_address column directly:', directError);
        }
      } else {
        console.log('Cardano wallet columns already exist in profiles table');
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error checking or adding Cardano columns:', error);
    return false;
  }
};

// Get profile by user ID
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
    
    // Cache the result
    if (data) {
      saveProfileToCache(userId, data as Profile);
    }
    
    return data as Profile;
  } catch (error) {
    console.error('Exception fetching profile:', error);
    return null;
  }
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
  console.log(`Attempting to update profile for user ${userId} with:`, JSON.stringify(updates, null, 2));
  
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
    
    // Perform the update
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();
    
    if (error) {
      console.error('Error updating profile:', error);
      return null;
    }
    
    // Update cache with the new profile data
    if (data) {
      saveProfileToCache(userId, data as Profile);
    }
    
    return data as Profile;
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
  const authMethod = userMetadata?.auth_method;
  
  // Create new profile with OAuth/Cardano data
  const profileData = {
    user_id: userId,
    username: username || `user_${userId.substring(0, 8)}`,
    avatar_url: avatarUrl,
    skills: [],
    // Add Cardano information if available
    ...(cardanoAddress && { cardano_address: cardanoAddress }),
    ...(walletName && { cardano_wallet: walletName }),
    // Set bio based on auth method
    ...(authMethod === 'cardano_wallet' && walletName && { 
      bio: `Authenticated via ${walletName} wallet` 
    })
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