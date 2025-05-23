// Import WASM loader first to ensure proper setup
import './utils/wasmLoader';

import React, { useEffect } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WalletProvider } from './contexts/WalletContext';
import { createBuckets } from './supabase/storage';
import { createProfilesTable } from './supabase/profiles';
import { createContentTables } from './supabase/content';
import { createSqlFunctions, createAddColumnFunction, createGetColumnInfoFunction } from './supabase/sqlFunctions';
import supabase from './supabase/supabaseConfig';
import enhancedTheme from './theme/enhanced-theme';

// Import Lucid
import { initLucid } from './utils/legacyLucid';

// Pages
import HomePage from './pages/HomePage';
import JobDetailPage from './pages/JobDetailPage';
import PostJobPage from './pages/PostJobPage';
import NotFoundPage from './pages/NotFoundPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProfilePage from './pages/ProfilePage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import ProjectsPage from './pages/ProjectsPage';
import GrantsPage from './pages/GrantsPage';
import HackathonsPage from './pages/HackathonsPage';
import PostBountyPage from './pages/PostBountyPage';
import PostProjectPage from './pages/PostProjectPage';
import PostGrantPage from './pages/PostGrantPage';
import PostHackathonPage from './pages/PostHackathonPage';
import PostFormPage from './pages/PostFormPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import BountyDetailPage from './pages/BountyDetailPage';
import GrantDetailPage from './pages/GrantDetailPage';
import HackathonDetailPage from './pages/HackathonDetailPage';
import BountyContractTestPage from './pages/BountyContractTestPage';

// Components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

function App() {
  // Pre-initialize Lucid to load WASM modules
  useEffect(() => {
    const preInitLucid = async () => {
      try {
        console.log("Pre-initializing Legacy Lucid...");
        // Just try to initialize it once to load the WASM modules
        // We don't need to store the result
        await initLucid();
      } catch (error) {
        // Legacy Lucid failures are different, so just log it
        console.warn("Pre-initialization of Legacy Lucid failed:", error);
      }
    };
    
    preInitLucid();
  }, []);

  // Initialize Supabase storage buckets and database schema
  useEffect(() => {
    const initializeSupabase = async () => {
      try {
        // Create SQL functions first
        await createAddColumnFunction();
        await createGetColumnInfoFunction();
        await createSqlFunctions();
        console.log('SQL functions initialized');
        
        // Create storage buckets
        await createBuckets();
        console.log('Storage buckets initialized');
        
        // Create profiles table and functions
        await createProfilesTable();
        console.log('Profiles table initialized');
        
        // Create content tables
        await createContentTables();
        console.log('Content tables initialized');
        
        // Test storage connection
        const { data, error } = await supabase.storage.listBuckets();
        if (error) {
          console.error('Error listing buckets:', error);
        } else {
          console.log('Available buckets:', data.map(bucket => bucket.name));
        }
      } catch (error) {
        console.error('Error initializing Supabase:', error);
      }
    };

    initializeSupabase();
  }, []);

  return (
    <ChakraProvider theme={enhancedTheme}>
      <AuthProvider>
        <WalletProvider>
          <Router>
            <Header />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/jobs/:id" element={<JobDetailPage />} />
              <Route path="/post-job" element={<PostJobPage />} />
              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/signup" element={<SignupPage />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/grants" element={<GrantsPage />} />
              <Route path="/grants/:id" element={<GrantDetailPage />} />
              <Route path="/hackathons" element={<HackathonsPage />} />
              <Route path="/hackathons/:id" element={<HackathonDetailPage />} />
              <Route path="/bounties/:id" element={<BountyDetailPage />} />
              <Route path="/post-bounty" element={<PostBountyPage />} />
              <Route path="/post-project" element={<PostProjectPage />} />
              <Route path="/post-grant" element={<PostGrantPage />} />
              <Route path="/post-hackathon" element={<PostHackathonPage />} />
              <Route path="/post" element={<PostFormPage />} />
              <Route path="/bounty-contract-test" element={<BountyContractTestPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <Footer />
          </Router>
        </WalletProvider>
      </AuthProvider>
    </ChakraProvider>
  );
}

export default App;
