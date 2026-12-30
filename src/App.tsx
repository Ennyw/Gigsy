// Remove WASM loader imports - let Lucid Evolution handle WASM internally
import { ROUND3 } from './config/challenge';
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
const Round1Page = lazy(() => import('./pages/Round1Page'));
const Round2Page = lazy(() => import('./pages/Round2Page'));
const Round3Page = lazy(() => import('./pages/Round3Page'));
const PostChallengePage = lazy(() => import('./pages/PostChallengePage'));
const ChallengePage = lazy(() => import('./pages/ChallengePage'));
const PersonPage = lazy(() => import('./pages/PersonPage'));
/** The race is a page of its own (arena/), so it has to be loaded from the server. */
const Arena = () => {
  const [stuck, setStuck] = React.useState(false);
  // If the server gave us the app at this address, going there again would only loop.
  React.useEffect(() => { if (performance.getEntriesByType('navigation')[0]?.name.split(/[?#]/)[0].endsWith('/arena')) setStuck(true); else window.location.replace('/arena'); }, []);
  return stuck ? <NotFoundPage /> : <Center position="fixed" inset={0} zIndex={2000} bg="#050B26" color="white" fontFamily="heading" fontWeight={900} fontSize="3xl" letterSpacing="-0.045em">gigsy race</Center>;
};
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
              <Route path="/challenges" element={later(ROUND3.on ? <Round3Page /> : <Round2Page />)} />
              <Route path="/round-1" element={later(<Round1Page />)} />
              <Route path="/round-2" element={ROUND3.on ? later(<Round2Page />) : <Navigate to="/challenges" replace />} />
              {['/break-our-escrow', '/make-it-cheaper', '/try-to-break-it'].map((p) => <Route key={p} path={p} element={<Navigate to="/round-1" replace />} />)}
              <Route path="/arena" element={<Arena />} />
              <Route path="/challenges/new" element={later(<PostChallengePage />)} />
              <Route path="/challenges/:number" element={later(<ChallengePage />)} />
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
