// Remove WASM loader imports - let Lucid Evolution handle WASM internally
import React, { Suspense, lazy } from 'react';
import { Center, ChakraProvider, Spinner } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WalletProvider } from './contexts/WalletContext';
import enhancedTheme from './theme/enhanced-theme';
import { CHALLENGES_ONLY } from './config/focus';

// Pages
import HomePage from './pages/HomePage';
import BountiesPage from './pages/BountiesPage';
import NotFoundPage from './pages/NotFoundPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import ProjectsPage from './pages/ProjectsPage';
import GrantsPage from './pages/GrantsPage';
import HackathonsPage from './pages/HackathonsPage';
import PostBountyPage from './pages/PostBountyPage';
import PostProjectPage from './pages/PostProjectPage';
import PostGrantPage from './pages/PostGrantPage';
import PostHackathonPage from './pages/PostHackathonPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import BountyDetailPage from './pages/BountyDetailPage';
import GrantDetailPage from './pages/GrantDetailPage';
import HackathonDetailPage from './pages/HackathonDetailPage';

// Components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// The challenges, loaded only when someone opens them.
const ChallengesPage = lazy(() => import('./pages/ChallengesPage'));
const BreakOurEscrowPage = lazy(() => import('./pages/BreakOurEscrowPage'));
const MakeItCheaperPage = lazy(() => import('./pages/MakeItCheaperPage'));
const PostChallengePage = lazy(() => import('./pages/PostChallengePage'));
const ChallengePage = lazy(() => import('./pages/ChallengePage'));
const ComingSoonPage = lazy(() => import('./pages/ComingSoonPage'));
const later = (page: React.ReactNode) => <Suspense fallback={<Center minH="80vh"><Spinner size="xl" color="cardano" label="Loading" /></Center>}>{page}</Suspense>;

/** A page that's on hold for now (see config/focus.ts). */
const soon = (page: React.ReactElement) => (CHALLENGES_ONLY ? later(<ComingSoonPage />) : page);
/** How the next challenge's test ADA gets locked: /post-bounty?host */
const host = () => new URLSearchParams(window.location.search).has('host');

function App() {
  return (
    <ChakraProvider theme={enhancedTheme}>
      <AuthProvider>
        <WalletProvider>
          <Router>
            <Header />
            <Routes>
              <Route path="/" element={CHALLENGES_ONLY ? later(<ChallengesPage />) : <HomePage />} />
              <Route path="/auth/login" element={<AuthPage mode="signin" />} />
              <Route path="/auth/signup" element={<AuthPage mode="signup" />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/projects" element={soon(<ProjectsPage />)} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/grants" element={soon(<GrantsPage />)} />
              <Route path="/grants/:id" element={<GrantDetailPage />} />
              <Route path="/hackathons" element={soon(<HackathonsPage />)} />
              <Route path="/hackathons/:id" element={<HackathonDetailPage />} />
              <Route path="/bounties" element={soon(<BountiesPage />)} />
              <Route path="/bounties/:id" element={<BountyDetailPage />} />
              <Route path="/post-bounty" element={host() ? <PostBountyPage /> : soon(<PostBountyPage />)} />
              <Route path="/post-project" element={soon(<PostProjectPage />)} />
              <Route path="/post-grant" element={soon(<PostGrantPage />)} />
              <Route path="/post-hackathon" element={soon(<PostHackathonPage />)} />
              <Route path="/challenges" element={later(<ChallengesPage />)} />
              <Route path="/challenges/new" element={later(<PostChallengePage />)} />
              <Route path="/challenges/:number" element={later(<ChallengePage />)} />
              <Route path="/coming-soon" element={later(<ComingSoonPage />)} />
              <Route path="/break-our-escrow" element={later(<BreakOurEscrowPage />)} />
              <Route path="/make-it-cheaper" element={later(<MakeItCheaperPage />)} />
              <Route path="/try-to-break-it" element={<Navigate to="/break-our-escrow" replace />} />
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
