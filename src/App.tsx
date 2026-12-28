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
import { ROUND2 } from './config/challenge';

// The challenges, loaded only when someone opens them.
const ChallengesPage = lazy(() => import('./pages/ChallengesPage'));
const Round2Page = lazy(() => import('./pages/Round2Page'));
const BreakOurEscrowPage = lazy(() => import('./pages/BreakOurEscrowPage'));
const MakeItCheaperPage = lazy(() => import('./pages/MakeItCheaperPage'));
const PostChallengePage = lazy(() => import('./pages/PostChallengePage'));
const ChallengePage = lazy(() => import('./pages/ChallengePage'));
const PersonPage = lazy(() => import('./pages/PersonPage'));
const later = (page: React.ReactNode) => <Suspense fallback={<Center minH="80vh"><Spinner size="xl" color="cardano" label="Loading" /></Center>}>{page}</Suspense>;

/** Posting is closed for now (see config/focus.ts), so this goes to the board, which says so. */
const posting = (page: React.ReactElement, board: string) => (CHALLENGES_ONLY ? <Navigate to={board} replace /> : page);
function App() {
  return (
    <ChakraProvider theme={enhancedTheme}>
      <AuthProvider>
        <WalletProvider>
          <Router>
            <Header />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/auth/login" element={<AuthPage mode="signin" />} />
              <Route path="/auth/signup" element={<AuthPage mode="signup" />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/people/:who" element={later(<PersonPage />)} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/grants" element={<GrantsPage />} />
              <Route path="/grants/:id" element={<GrantDetailPage />} />
              <Route path="/hackathons" element={<HackathonsPage />} />
              <Route path="/hackathons/:id" element={<HackathonDetailPage />} />
              <Route path="/bounties" element={<BountiesPage />} />
              <Route path="/bounties/:id" element={<BountyDetailPage />} />
              <Route path="/post-bounty" element={posting(<PostBountyPage />, '/bounties')} />
              <Route path="/post-project" element={posting(<PostProjectPage />, '/projects')} />
              <Route path="/post-grant" element={posting(<PostGrantPage />, '/grants')} />
              <Route path="/post-hackathon" element={posting(<PostHackathonPage />, '/hackathons')} />
              {/* Round 2 takes over the page once it's launched. */}
              <Route path="/challenges" element={later(ROUND2.thread ? <Round2Page /> : <ChallengesPage />)} />
              <Route path="/round-2" element={later(<Round2Page />)} />
              <Route path="/challenges/new" element={later(<PostChallengePage />)} />
              <Route path="/challenges/:number" element={later(<ChallengePage />)} />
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
