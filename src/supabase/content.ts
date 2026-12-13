import supabase from './supabaseConfig';

// Define interfaces
export interface Bounty {
  id: string;
  user_id: string;
  title: string;
  company: string;
  logo?: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  location?: string;
  category: string;
  type: string;
  payment?: string;
  payment_amount?: number;
  deadline?: string;
  skills?: string[];
  application_url?: string;
  status: 'open' | 'closed' | 'draft';
  contact_email: string;
  website?: string;
  created_at?: string;
  updated_at?: string;
  featured?: boolean;
  // Smart Contract Fields
  contract_tx_hash?: string;
  contract_amount?: number;
  contract_address?: string;
  is_contract_backed?: boolean;
  profiles?: {
    avatar_url?: string;
    username?: string;
    full_name?: string;
  };
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  company: string;
  logo?: string;
  description: string;
  location?: string;
  category: string;
  type: string;
  payment?: string;
  deadline?: string;
  skills?: string[];
  status: 'active' | 'inactive' | 'draft';
  contact_email: string;
  website?: string;
  created_at?: string;
  updated_at?: string;
  featured?: boolean;
  profiles?: {
    avatar_url?: string;
    username?: string;
    full_name?: string;
  };
}

export interface Grant {
  id: string;
  user_id: string;
  title: string;
  organization: string;
  logo?: string;
  description: string;
  category: string;
  funding_amount: string;
  deadline?: string;
  application_type?: string;
  tags?: string[];
  website?: string;
  featured: boolean;
  status: 'open' | 'closed' | 'draft';
  contact_email: string;
  created_at?: string;
  updated_at?: string;
  profiles?: {
    avatar_url?: string;
    username?: string;
    full_name?: string;
  };
}

export interface Hackathon {
  id: string;
  user_id: string;
  title: string;
  organizer: string;
  logo?: string;
  cover_image?: string;
  description: string;
  start_date: string;
  end_date: string;
  location: string;
  format: string;
  prize: string;
  tracks?: string[];
  registration_url?: string;
  registration_deadline?: string;
  participants?: number;
  featured: boolean;
  status: 'upcoming' | 'active' | 'past' | 'draft';
  contact_email: string;
  website?: string;
  video_url?: string;
  livestream_url?: string;
  has_video?: boolean;
  created_at?: string;
  updated_at?: string;
  profiles?: {
    avatar_url?: string;
    username?: string;
    full_name?: string;
  };
}

// Bounty Functions
export const createBounty = async (bounty: Omit<Bounty, 'id' | 'created_at' | 'updated_at'>): Promise<Bounty | null> => {
  console.log('Creating bounty with data:', bounty);
  
  // Verify the user_id exists in the bounty data
  if (!bounty.user_id) {
    console.error('Error creating bounty: user_id is required');
    throw new Error('user_id is required for creating a bounty');
  }

  // Get the current user to make sure they're authenticated
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    console.error('Error creating bounty: User is not authenticated');
    throw new Error('You must be logged in to create a bounty');
  }

  // Verify the user_id matches the authenticated user
  if (bounty.user_id !== session.user.id) {
    console.error('Error creating bounty: user_id does not match authenticated user');
    throw new Error('You can only create bounties for your own user account');
  }

  try {
    const { data, error } = await supabase
      .from('bounties')
      .insert(bounty)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating bounty:', error);
      
      // Specific error handling for RLS policy issues
      if (error.code === '42501' || error.message?.includes('policy')) {
        throw new Error(`Row Level Security policy prevented this operation: ${error.message}`);
      }
      
      throw error;
    }
    
    console.log('Bounty created successfully:', data);
    return data as Bounty;
  } catch (error) {
    console.error('Error creating bounty:', error);
    throw error;
  }
};

export const getBountyById = async (id: string): Promise<Bounty | null> => {
  const { data, error } = await supabase
    .from('bounties')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching bounty:', error);
    return null;
  }
  
  console.log('Fetched single bounty:', data);
  
  // Fetch profile data for the bounty if it has a user_id
  if (data && data.user_id) {
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('user_id, avatar_url, username, full_name')
        .eq('user_id', data.user_id)
        .single();
      
      if (!profileError && profileData) {
        console.log('Fetched profile for bounty:', profileData);
        data.profiles = profileData;
      } else if (profileError) {
        console.error('Error fetching profile for bounty:', profileError);
      }
    } catch (err) {
      console.error('Error processing profile for bounty:', err);
    }
  }
  
  return data as Bounty;
};

export const getBounties = async (filters: {
  status?: string;
  category?: string;
  type?: string;
  user_id?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<Bounty[]> => {
  console.log('Fetching bounties with filters:', filters);
  
  // Use a simpler select statement without trying to join profiles
  let query = supabase
    .from('bounties')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (filters.status) {
    query = query.eq('status', filters.status);
  }
  
  if (filters.category) {
    query = query.eq('category', filters.category);
  }
  
  if (filters.type) {
    query = query.eq('type', filters.type);
  }
  
  if (filters.user_id) {
    query = query.eq('user_id', filters.user_id);
  }
  
  if (filters.limit) {
    query = query.limit(filters.limit);
  }
  
  if (filters.offset) {
    query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching bounties:', error);
    return [];
  }
  
  console.log('Raw bounty data from Supabase:', data);
  
  // Fetch profiles separately for bounties with user_ids
  if (data && data.length > 0) {
    try {
      // Get unique user IDs from bounties
      const userIdSet = new Set<string>();
      data.forEach(bounty => {
        if (bounty.user_id) userIdSet.add(bounty.user_id);
      });
      
      const userIds = Array.from(userIdSet);
      
      if (userIds.length > 0) {
        console.log('Fetching profiles for user IDs:', userIds);
        
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, avatar_url, username, full_name')
          .in('user_id', userIds);
        
        if (profilesError) {
          console.error('Error fetching profiles:', profilesError);
        } else if (profilesData && profilesData.length > 0) {
          console.log('Fetched profiles:', profilesData);
          
          // Create a map of user_id to profile data
          interface ProfileMap {
            [key: string]: {
              user_id: string;
              avatar_url?: string;
              username?: string;
              full_name?: string;
            };
          }
          
          const profileMap: ProfileMap = {};
          profilesData.forEach(profile => {
            if (profile.user_id) {
              profileMap[profile.user_id] = profile;
            }
          });
          
          // Attach profile data to each bounty
          data.forEach(bounty => {
            if (bounty.user_id && profileMap[bounty.user_id]) {
              bounty.profiles = profileMap[bounty.user_id];
            }
          });
        }
      }
    } catch (err) {
      console.error('Error processing profiles for bounties:', err);
    }
  }
  
  return (data || []) as Bounty[];
};

export const updateBounty = async (id: string, updates: Partial<Bounty>): Promise<Bounty | null> => {
  const { data, error } = await supabase
    .from('bounties')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating bounty:', error);
    return null;
  }
  
  return data as Bounty;
};

export const deleteBounty = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from('bounties')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting bounty:', error);
    return false;
  }
  
  return true;
};

// Project Functions
export const createProject = async (project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project | null> => {
  console.log('Creating project with data:', project);
  
  // Verify the user_id exists in the project data
  if (!project.user_id) {
    console.error('Error creating project: user_id is required');
    throw new Error('user_id is required for creating a project');
  }

  // Get the current user to make sure they're authenticated
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    console.error('Error creating project: User is not authenticated');
    throw new Error('You must be logged in to create a project');
  }

  // Verify the user_id matches the authenticated user
  if (project.user_id !== session.user.id) {
    console.error('Error creating project: user_id does not match authenticated user');
    throw new Error('You can only create projects for your own user account');
  }

  try {
    const { data, error } = await supabase
      .from('projects')
      .insert(project)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating project:', error);
      
      // Specific error handling for RLS policy issues
      if (error.code === '42501' || error.message?.includes('policy')) {
        throw new Error(`Row Level Security policy prevented this operation: ${error.message}`);
      }
      
      throw error;
    }
    
    console.log('Project created successfully:', data);
    return data as Project;
  } catch (error) {
    console.error('Error creating project:', error);
    throw error;
  }
};

export const getProjectById = async (id: string): Promise<Project | null> => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching project:', error);
    return null;
  }
  
  return data as Project;
};

export const getProjects = async (filters: {
  status?: string;
  category?: string;
  type?: string;
  user_id?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<Project[]> => {
  console.log('Fetching projects with filters:', filters);
  
  let query = supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (filters.status) {
    query = query.eq('status', filters.status);
  }
  
  if (filters.category) {
    query = query.eq('category', filters.category);
  }
  
  if (filters.type) {
    query = query.eq('type', filters.type);
  }
  
  if (filters.user_id) {
    query = query.eq('user_id', filters.user_id);
  }
  
  if (filters.limit) {
    query = query.limit(filters.limit);
  }
  
  if (filters.offset) {
    query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching projects:', error);
    return [];
  }
  
  console.log('Raw project data from Supabase:', data);
  
  // Fetch profiles separately for projects with user_ids - similar to bounties
  if (data && data.length > 0) {
    try {
      // Get unique user IDs from projects
      const userIdSet = new Set<string>();
      data.forEach(project => {
        if (project.user_id) userIdSet.add(project.user_id);
      });
      
      const userIds = Array.from(userIdSet);
      
      if (userIds.length > 0) {
        console.log('Fetching profiles for user IDs:', userIds);
        
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, avatar_url, username, full_name')
          .in('user_id', userIds);
        
        if (profilesError) {
          console.error('Error fetching profiles:', profilesError);
        } else if (profilesData && profilesData.length > 0) {
          console.log('Fetched profiles:', profilesData);
          
          // Create a map of user_id to profile data
          interface ProfileMap {
            [key: string]: {
              user_id: string;
              avatar_url?: string;
              username?: string;
              full_name?: string;
            };
          }
          
          const profileMap: ProfileMap = {};
          profilesData.forEach(profile => {
            if (profile.user_id) {
              profileMap[profile.user_id] = profile;
            }
          });
          
          // Attach profile data to each project
          data.forEach(project => {
            if (project.user_id && profileMap[project.user_id]) {
              project.profiles = profileMap[project.user_id];
            }
          });
        }
      }
    } catch (err) {
      console.error('Error processing profiles for projects:', err);
    }
  }
  
  return (data || []) as Project[];
};

export const updateProject = async (id: string, updates: Partial<Project>): Promise<Project | null> => {
  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating project:', error);
    return null;
  }
  
  return data as Project;
};

export const deleteProject = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting project:', error);
    return false;
  }
  
  return true;
};

// Grant Functions
export const createGrant = async (grant: Omit<Grant, 'id' | 'created_at' | 'updated_at'>): Promise<Grant | null> => {
  console.log('Creating grant with data:', grant);
  
  // Verify the user_id exists in the grant data
  if (!grant.user_id) {
    console.error('Error creating grant: user_id is required');
    throw new Error('user_id is required for creating a grant');
  }

  // Get the current user to make sure they're authenticated
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    console.error('Error creating grant: User is not authenticated');
    throw new Error('You must be logged in to create a grant');
  }

  // Verify the user_id matches the authenticated user
  if (grant.user_id !== session.user.id) {
    console.error('Error creating grant: user_id does not match authenticated user');
    throw new Error('You can only create grants for your own user account');
  }

  try {
    const { data, error } = await supabase
      .from('grants')
      .insert(grant)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating grant:', error);
      
      // Specific error handling for RLS policy issues
      if (error.code === '42501' || error.message?.includes('policy')) {
        throw new Error(`Row Level Security policy prevented this operation: ${error.message}`);
      }
      
      throw error;
    }
    
    console.log('Grant created successfully:', data);
    return data as Grant;
  } catch (error) {
    console.error('Error creating grant:', error);
    throw error;
  }
};

export const getGrantById = async (id: string): Promise<Grant | null> => {
  const { data, error } = await supabase
    .from('grants')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching grant:', error);
    return null;
  }
  
  return data as Grant;
};

export const getGrants = async (filters: {
  status?: string;
  category?: string;
  featured?: boolean;
  user_id?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<Grant[]> => {
  console.log('Fetching grants with filters:', filters);
  
  let query = supabase
    .from('grants')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (filters.status) {
    query = query.eq('status', filters.status);
  }
  
  if (filters.category) {
    query = query.eq('category', filters.category);
  }
  
  if (filters.featured !== undefined) {
    query = query.eq('featured', filters.featured);
  }
  
  if (filters.user_id) {
    query = query.eq('user_id', filters.user_id);
  }
  
  if (filters.limit) {
    query = query.limit(filters.limit);
  }
  
  if (filters.offset) {
    query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching grants:', error);
    return [];
  }
  
  console.log('Raw grant data from Supabase:', data);
  
  // Fetch profiles separately for grants with user_ids
  if (data && data.length > 0) {
    try {
      // Get unique user IDs from grants
      const userIdSet = new Set<string>();
      data.forEach(grant => {
        if (grant.user_id) userIdSet.add(grant.user_id);
      });
      
      const userIds = Array.from(userIdSet);
      
      if (userIds.length > 0) {
        console.log('Fetching profiles for user IDs:', userIds);
        
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, avatar_url, username, full_name')
          .in('user_id', userIds);
        
        if (profilesError) {
          console.error('Error fetching profiles for grants:', profilesError);
        } else if (profilesData && profilesData.length > 0) {
          console.log('Fetched profiles for grants:', profilesData);
          
          // Create a map of user_id to profile data
          interface ProfileMap {
            [key: string]: {
              user_id: string;
              avatar_url?: string;
              username?: string;
              full_name?: string;
            };
          }
          
          const profileMap: ProfileMap = {};
          profilesData.forEach(profile => {
            if (profile.user_id) {
              profileMap[profile.user_id] = profile;
            }
          });
          
          // Attach profile data to each grant
          data.forEach(grant => {
            if (grant.user_id && profileMap[grant.user_id]) {
              grant.profiles = profileMap[grant.user_id];
            }
          });
        }
      }
    } catch (err) {
      console.error('Error processing profiles for grants:', err);
    }
  }
  
  return (data || []) as Grant[];
};

export const updateGrant = async (id: string, updates: Partial<Grant>): Promise<Grant | null> => {
  const { data, error } = await supabase
    .from('grants')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating grant:', error);
    return null;
  }
  
  return data as Grant;
};

export const deleteGrant = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from('grants')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting grant:', error);
    return false;
  }
  
  return true;
};

// Hackathon Functions
export const createHackathon = async (hackathon: Omit<Hackathon, 'id' | 'created_at' | 'updated_at'>): Promise<Hackathon | null> => {
  console.log('Creating hackathon with data:', hackathon);
  
  // Verify the user_id exists in the hackathon data
  if (!hackathon.user_id) {
    console.error('Error creating hackathon: user_id is required');
    throw new Error('user_id is required for creating a hackathon');
  }

  // Get the current user to make sure they're authenticated
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    console.error('Error creating hackathon: User is not authenticated');
    throw new Error('You must be logged in to create a hackathon');
  }

  // Verify the user_id matches the authenticated user
  if (hackathon.user_id !== session.user.id) {
    console.error('Error creating hackathon: user_id does not match authenticated user');
    throw new Error('You can only create hackathons for your own user account');
  }

  try {
    const { data, error } = await supabase
      .from('hackathons')
      .insert(hackathon)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating hackathon:', error);
      
      // Specific error handling for RLS policy issues
      if (error.code === '42501' || error.message?.includes('policy')) {
        throw new Error(`Row Level Security policy prevented this operation: ${error.message}`);
      }
      
      throw error;
    }
    
    console.log('Hackathon created successfully:', data);
    return data as Hackathon;
  } catch (error) {
    console.error('Error creating hackathon:', error);
    throw error;
  }
};

export const getHackathonById = async (id: string): Promise<Hackathon | null> => {
  const { data, error } = await supabase
    .from('hackathons')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching hackathon:', error);
    return null;
  }
  
  return data as Hackathon;
};

export const getHackathons = async (filters: {
  status?: string;
  featured?: boolean;
  user_id?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<Hackathon[]> => {
  console.log('Fetching hackathons with filters:', filters);
  
  let query = supabase
    .from('hackathons')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (filters.status) {
    query = query.eq('status', filters.status);
  }
  
  if (filters.featured !== undefined) {
    query = query.eq('featured', filters.featured);
  }
  
  if (filters.user_id) {
    query = query.eq('user_id', filters.user_id);
  }
  
  if (filters.limit) {
    query = query.limit(filters.limit);
  }
  
  if (filters.offset) {
    query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching hackathons:', error);
    return [];
  }
  
  console.log('Raw hackathon data from Supabase:', data);
  
  // Fetch profiles separately for hackathons with user_ids
  if (data && data.length > 0) {
    try {
      // Get unique user IDs from hackathons
      const userIdSet = new Set<string>();
      data.forEach(hackathon => {
        if (hackathon.user_id) userIdSet.add(hackathon.user_id);
      });
      
      const userIds = Array.from(userIdSet);
      
      if (userIds.length > 0) {
        console.log('Fetching profiles for user IDs:', userIds);
        
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, avatar_url, username, full_name')
          .in('user_id', userIds);
        
        if (profilesError) {
          console.error('Error fetching profiles for hackathons:', profilesError);
        } else if (profilesData && profilesData.length > 0) {
          console.log('Fetched profiles for hackathons:', profilesData);
          
          // Create a map of user_id to profile data
          interface ProfileMap {
            [key: string]: {
              user_id: string;
              avatar_url?: string;
              username?: string;
              full_name?: string;
            };
          }
          
          const profileMap: ProfileMap = {};
          profilesData.forEach(profile => {
            if (profile.user_id) {
              profileMap[profile.user_id] = profile;
            }
          });
          
          // Attach profile data to each hackathon
          data.forEach(hackathon => {
            if (hackathon.user_id && profileMap[hackathon.user_id]) {
              hackathon.profiles = profileMap[hackathon.user_id];
            }
          });
        }
      }
    } catch (err) {
      console.error('Error processing profiles for hackathons:', err);
    }
  }
  
  return (data || []) as Hackathon[];
};

export const updateHackathon = async (id: string, updates: Partial<Hackathon>): Promise<Hackathon | null> => {
  const { data, error } = await supabase
    .from('hackathons')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating hackathon:', error);
    return null;
  }
  
  return data as Hackathon;
};

export const deleteHackathon = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from('hackathons')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting hackathon:', error);
    return false;
  }
  
  return true;
};

// Get all content created by a user
export const getUserContent = async (userId: string): Promise<{
  bounties: Bounty[];
  projects: Project[];
  grants: Grant[];
  hackathons: Hackathon[];
}> => {
  console.log('Fetching all content for user ID:', userId);
  
  if (!userId) {
    console.error('Error: No user ID provided to getUserContent');
    return {
      bounties: [],
      projects: [],
      grants: [],
      hackathons: []
    };
  }
  
  // Fetch all content types in parallel
  const [bounties, projects, grants, hackathons] = await Promise.all([
    getBounties({ user_id: userId }),
    getProjects({ user_id: userId }),
    getGrants({ user_id: userId }),
    getHackathons({ user_id: userId })
  ]);
  
  console.log(`Found content for user ${userId}:`, {
    bounties: bounties.length,
    projects: projects.length,
    grants: grants.length,
    hackathons: hackathons.length
  });
  
  return {
    bounties,
    projects,
    grants,
    hackathons
  };
}; 
// Live numbers for the home page hero. Counts use HEAD requests (no rows sent).
export interface PlatformStats {
  openBounties: number;
  escrowedAda: number;
  builders: number;
  hackathons: number;
}

export const getPlatformStats = async (): Promise<PlatformStats> => {
  const count = async (table: string, filter?: (q: any) => any): Promise<number> => {
    let q = supabase.from(table).select('*', { count: 'exact', head: true });
    if (filter) q = filter(q);
    const { count: n, error } = await q;
    if (error) throw error;
    return n ?? 0;
  };

  const [openBounties, builders, hackathons, escrow] = await Promise.all([
    count('bounties', (q) => q.eq('status', 'open')),
    count('profiles'),
    count('hackathons', (q) => q.in('status', ['upcoming', 'active'])),
    supabase.from('bounties').select('contract_amount').eq('status', 'open').eq('is_contract_backed', true),
  ]);
  if (escrow.error) throw escrow.error;
  const escrowedAda = (escrow.data ?? []).reduce((sum, b: any) => sum + Number(b.contract_amount ?? 0), 0);

  return { openBounties, escrowedAda, builders, hackathons };
};
