// Remove WASM loader imports - let Lucid Evolution handle WASM internally
import React, { Suspense, lazy } from 'react';
import { Center, ChakraProvider, Spinner } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WalletProvider } from './contexts/WalletContext';
import enhancedTheme from './theme/enhanced-theme';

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

// Loaded only when someone opens it: it brings its own practice chain.
const MakeItCheaperPage = lazy(() => import('./pages/MakeItCheaperPage'));
const TryToBreakItPage = lazy(() => import('./pages/TryToBreakItPage'));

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
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/grants" element={<GrantsPage />} />
              <Route path="/grants/:id" element={<GrantDetailPage />} />
              <Route path="/hackathons" element={<HackathonsPage />} />
              <Route path="/hackathons/:id" element={<HackathonDetailPage />} />
              <Route path="/bounties" element={<BountiesPage />} />
              <Route path="/bounties/:id" element={<BountyDetailPage />} />
              <Route path="/post-bounty" element={<PostBountyPage />} />
              <Route path="/post-project" element={<PostProjectPage />} />
              <Route path="/post-grant" element={<PostGrantPage />} />
              <Route path="/post-hackathon" element={<PostHackathonPage />} />
              <Route path="/try-to-break-it" element={<Suspense fallback={<Center minH="80vh"><Spinner size="xl" color="cardano" label="Loading the contract" /></Center>}><TryToBreakItPage /></Suspense>} />
              <Route path="/make-it-cheaper" element={<Suspense fallback={<Center minH="80vh"><Spinner size="xl" color="cardano" label="Loading the challenge" /></Center>}><MakeItCheaperPage /></Suspense>} />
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
