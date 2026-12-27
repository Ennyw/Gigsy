import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { User, Session } from '@supabase/supabase-js';
import supabase from '../supabase/supabaseConfig';
import { signInWithWallet } from '../supabase/walletAuth';
import { Profile, getProfileByUserId, updateProfile, initializeUserProfile } from '../supabase/profiles';

// Maximum attempts for profile fetching
const MAX_FETCH_ATTEMPTS = 2;
const PROFILE_FETCH_TIMEOUT = 6000; // Reduced from 12s to 6s since we now have caching

interface AuthContextType {
  currentUser: User | null;
  userProfile: Profile | null;
  session: Session | null;
  loading: boolean;
  profileLoading: boolean;
  signUp: (email: string, password: string) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signInWithGoogle: () => Promise<any>;
  signInWithDiscord: () => Promise<any>;
  signInWithGitHub: () => Promise<any>;
  signInWithCardanoWallet: (walletName: string) => Promise<any>;
  signOut: () => Promise<any>;
  updateUserProfile: (data: { 
    username?: string, 
    avatar_url?: string, 
    bio?: string, 
    skills?: string[], 
    banner_url?: string, 
    website?: string, 
    social_links?: { [key: string]: string | undefined }, 
    cardano_wallet?: string | null, 
    cardano_address?: string | null,
    cv_file_url?: string | null,
    cv_file_name?: string | null,
    cv_content?: any | null
  }) => Promise<any>;
  refreshProfile: () => Promise<Profile | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [lastRefreshTime, setLastRefreshTime] = useState<number>(0);

  // Add a ref to track if a profile fetch is in progress for the current user session
  const profileFetchInProgressRef = useRef<string | null>(null); // Stores user_id of fetching user

  // Fetch user profile
  const fetchUserProfile = async (userId: string) => {
    if (!userId) return null;
    
    setProfileLoading(true);
    try {
      // Try to get existing profile
      let profile = await getProfileByUserId(userId);
      
      // If no profile exists, initialize one with OAuth data
      if (!profile) {
        console.log("No existing profile found, creating new one with OAuth data");
        const user = currentUser;
        profile = await initializeUserProfile(
          userId, 
          user?.user_metadata?.name, 
          user?.user_metadata?.avatar_url,
          user?.user_metadata
        );
      } else {
        // Profile exists - keep it as is and don't override with OAuth data
        console.log("Existing profile found:", profile);
      }
      
      setUserProfile(profile);
      return profile;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      return null;
    } finally {
      setProfileLoading(false);
    }
  };
  
  // Refresh user profile
  const refreshProfile = async () => {
    if (!currentUser) return null;
    
    const now = Date.now();
    // Don't refresh more than once every 2 seconds
    if (now - lastRefreshTime < 2000 && userProfile) { // Added userProfile check to allow first load
      console.log("Skipping refresh - too soon since last refresh or no profile yet");
      return userProfile;
    }
    
    console.log("Refreshing profile for user:", currentUser.id);
    setLastRefreshTime(now);
    setProfileLoading(true); // Set profile loading true
    
    try {
      // Use the cached version first for immediate response
      const profile = await getProfileByUserId(currentUser.id);
      
      console.log("Profile refresh completed:", profile);
      
      if (profile) {
        console.log("Setting userProfile state with refreshed data");
        setUserProfile(profile);
      }
      
      setProfileLoading(false); // Set loading to false immediately after we have any data
      return profile;
    } catch (error) {
      console.error("Error refreshing profile:", error);
      setProfileLoading(false);
      // Still return null but don't hang
      return null;
    }
  };

  useEffect(() => {
    setLoading(true);      
    setProfileLoading(true); 

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      console.log("AuthContext: Initial getSession check. User:", initialSession?.user?.id);
      if (!initialSession?.user) {
        setLoading(false);
        setProfileLoading(false);
      }
    }).catch(error => {
      console.error("AuthContext: Error in getSession initial check:", error);
      setLoading(false);
      setProfileLoading(false);
    });

    // Supabase holds its session lock while it runs this callback, so a query made
    // inside it waits on itself until the timeout. Handle the change just after.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setTimeout(() => handleAuthChange(event, session), 0);
    });

    const handleAuthChange = async (_event: string, session: Session | null) => {
        console.log(`AuthContext: Auth state changed. Event: ${_event}, User: ${session?.user?.id}, Current Profile User: ${userProfile?.user_id}`);
        
        const user = session?.user ?? null;
        setCurrentUser(user);
        setSession(session);

        if (user) {
          // Only fetch if:
          // 1. Profile isn't loaded OR it's for a different user
          // 2. A fetch for THIS user isn't already in progress
          if ((!userProfile || userProfile.user_id !== user.id) && profileFetchInProgressRef.current !== user.id) {
            console.log(`AuthContext: Attempting to fetch profile for user ${user.id}. Event: ${_event}`);
            setProfileLoading(true);
            profileFetchInProgressRef.current = user.id; // Mark fetch as in progress for this user
            
            try {
              const fetchWithTimeout = (promise: Promise<Profile | null>, operationName: string) => {
                const timeout = new Promise<null>((_, reject) =>
                  setTimeout(() => {
                    console.warn(`AuthContext: ${operationName} for user ${user.id} timed out.`);
                    reject(new Error(`${operationName} timed out after ${PROFILE_FETCH_TIMEOUT}ms`))
                  }, PROFILE_FETCH_TIMEOUT)
                );
                return Promise.race([promise, timeout]);
              };

              // First attempt to get the profile - with caching this should be fast
              let profile = await fetchWithTimeout(getProfileByUserId(user.id), "getProfileByUserId");
              
              if (profile) {
                console.log("AuthContext: Profile fetched:", profile);
                setUserProfile(profile);
              } else {
                console.log("AuthContext: No profile found, initializing for user:", user.id);
                
                try {
                  profile = await fetchWithTimeout(
                    initializeUserProfile(user.id, user.user_metadata?.name, user.user_metadata?.avatar_url, user.user_metadata),
                    "initializeUserProfile"
                  );
                  
                  if (profile) {
                    console.log("AuthContext: Profile initialized successfully:", profile);
                    setUserProfile(profile);
                  } else {
                    console.error("AuthContext: Failed to initialize profile (returned null).");
                  }
                } catch (initError) {
                  console.error("AuthContext: Error initializing profile:", initError);
                  // Even if initialization fails, we'll still set userProfile to null to prevent an infinite loading state
                  setUserProfile(null);
                }
              }
            } catch (error) {
              console.error("AuthContext: Error/Timeout in profile handling:", error);
              // Don't leave user in a perpetual loading state
              setUserProfile(null);
            } finally {
              profileFetchInProgressRef.current = null; // Clear fetch in progress flag
              setProfileLoading(false);
            }
          } else if (profileFetchInProgressRef.current === user.id) {
             console.log(`AuthContext: Profile fetch for user ${user.id} already in progress. Event: ${_event}. Skipping.`);
          } else {
             console.log(`AuthContext: Profile for user ${user.id} already loaded or user unchanged. Event: ${_event}. Skipping.`);
             // Ensure loading is false if we skipped but profile is actually for current user
             if (userProfile && userProfile.user_id === user.id) {
                setProfileLoading(false);
             }
          }
        } else { // No user (signed out)
          setUserProfile(null);
          setProfileLoading(false);
          profileFetchInProgressRef.current = null; // Clear flag on sign out
        }
        setLoading(false); 
    };

    return () => {
      subscription.unsubscribe();
    };
  }, []); 

  // Sign up with email and password
  const signUp = (email: string, password: string) => {
    return supabase.auth.signUp({ email, password });
  };

  // Sign in with email and password
  const signIn = (email: string, password: string) => {
    return supabase.auth.signInWithPassword({ email, password });
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    return await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    });
  };

  // Sign in with Discord
  const signInWithDiscord = async () => {
    return await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: {
        redirectTo: window.location.origin
      }
    });
  };

  // Sign in with GitHub
  const signInWithGitHub = () => supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: window.location.origin } });

  // Sign in with a Cardano wallet. The wallet signs a one-time challenge and
  // the wallet-auth Edge Function verifies it before issuing a session.
  const signInWithCardanoWallet = async (walletName: string) => {
    try {
      const data = await signInWithWallet(walletName);
      return { data, error: null };
    } catch (error) {
      console.error('Cardano wallet sign-in failed:', error);
      return {
        data: null,
        error: error instanceof Error ? error : new Error('Unknown error occurred'),
      };
    }
  };

  // Sign out
  const signOut = async () => {
    console.log("Signing out...");
    try {
      // Clear local user state first
      setCurrentUser(null);
      setUserProfile(null);
      setSession(null);
      
      // Then call Supabase signOut
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      console.log("Successfully signed out");
      return { error: null };
    } catch (error) {
      console.error("Error signing out:", error);
      return { error };
    }
  };

  // Update user profile
  const updateUserProfile = async (data: { 
    username?: string, 
    avatar_url?: string, 
    bio?: string, 
    skills?: string[], 
    banner_url?: string, 
    website?: string, 
    social_links?: { [key: string]: string | undefined }, 
    cardano_wallet?: string | null, 
    cardano_address?: string | null,
    cv_file_url?: string | null,
    cv_file_name?: string | null,
    cv_content?: any | null
  }) => {
    if (!currentUser) throw new Error('No user logged in');
    
    try {
      console.log("Starting profile update for user:", currentUser.id);
      
      // First update database profile to ensure it's saved
      // Build profile updates object
      const profileUpdates: Partial<Profile> = {};
      
      if (data.username !== undefined) profileUpdates.username = data.username;
      if (data.avatar_url !== undefined) profileUpdates.avatar_url = data.avatar_url;
      if (data.bio !== undefined) profileUpdates.bio = data.bio;
      if (data.skills !== undefined) profileUpdates.skills = data.skills;
      if (data.banner_url !== undefined) profileUpdates.banner_url = data.banner_url;
      if (data.website !== undefined) profileUpdates.website = data.website;
      if (data.social_links !== undefined) profileUpdates.social_links = data.social_links;
      if (data.cardano_wallet !== undefined) profileUpdates.cardano_wallet = data.cardano_wallet;
      if (data.cardano_address !== undefined) profileUpdates.cardano_address = data.cardano_address;
      if (data.cv_file_url !== undefined) profileUpdates.cv_file_url = data.cv_file_url;
      if (data.cv_file_name !== undefined) profileUpdates.cv_file_name = data.cv_file_name;
      if (data.cv_content !== undefined) profileUpdates.cv_content = data.cv_content;
      
      
      // Only update profile if there are changes
      if (Object.keys(profileUpdates).length > 0) {
        console.log("Updating database profile:", Object.keys(profileUpdates).join(", "));
        const updatedProfile = await updateProfile(currentUser.id, profileUpdates);
        
        if (!updatedProfile) {
          console.error("Profile update returned null");
          return { error: new Error("Profile update failed") };
        }
        
        console.log("Profile updated in database");
        // Update local state with the updated profile
        setUserProfile(updatedProfile);
      } else {
        console.log("No profile updates to apply");
      }
      
      // Now update Supabase Auth metadata
      const authUpdates: { data?: Record<string, any> } = {};
      
      if (data.username) {
        authUpdates.data = { ...currentUser.user_metadata, name: data.username };
      }
      
      if (data.avatar_url) {
        if (!authUpdates.data) {
          authUpdates.data = { ...currentUser.user_metadata };
        }
        authUpdates.data.avatar_url = data.avatar_url;
      }
      
      // Update Auth metadata if changes were made
      if (Object.keys(authUpdates).length > 0) {
        console.log("Updating auth metadata:", JSON.stringify(authUpdates, null, 2));
        const { error: authError } = await supabase.auth.updateUser(authUpdates);
        if (authError) {
          console.error("Auth metadata update failed:", authError);
          throw authError;
        }
        console.log("Auth metadata updated successfully");
      }
      
      return { error: null };
    } catch (error) {
      console.error("Error updating profile:", error);
      return { error };
    }
  };

  const value = {
    currentUser,
    userProfile,
    session,
    loading,
    profileLoading,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithDiscord,
    signInWithGitHub,
    signInWithCardanoWallet,
    signOut,
    updateUserProfile,
    refreshProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext; 