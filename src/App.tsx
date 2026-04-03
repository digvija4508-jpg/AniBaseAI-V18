import { useState } from 'react';
import { Routes, Route, NavLink, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from './components/Chat/Dashboard';
import Landing from './components/Home/Landing';
import SlotWorkspace from './components/Chat/SlotWorkspace';
import Library from './components/Anime/Library';
import ManagementCenter from './components/Anime/ManagementCenter';
import QuickRecommend from './components/Anime/QuickRecommend';
import AnimeDetail from './components/Anime/AnimeDetail';
import Trending from './components/Anime/Trending';
import GenreExplorer from './components/Anime/GenreExplorer';
import TasteDashboard from './components/Profile/TasteDashboard';
import WatchOrder from './components/Tools/WatchOrder';
import ListImport from './components/Tools/ListImport';
import SurpriseMe from './components/Anime/SurpriseMe';
import GlobalSearch from './components/Search/GlobalSearch';
import MobileNav from './components/Navigation/MobileNav';
import CinematicStory from './components/Chat/CinematicStory';
import ScrollToTop from './components/Navigation/ScrollToTop';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useRecommendations } from './hooks/useRecommendations';
import { Sparkles, MessageSquare, Zap, Layout, Flame, Search } from 'lucide-react';

const Navigation = () => {
  return (
    <div className="tabs-container" style={{ justifyContent: 'center', marginBottom: '3rem' }}>
      <NavLink to="/hub" className={({ isActive }) => `tab ${isActive ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
        <MessageSquare size={18} />
        Anime Recommend
      </NavLink>
      <NavLink to="/quick" className={({ isActive }) => `tab ${isActive ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
        <Zap size={18} />
        Quick Recommend
      </NavLink>
      <NavLink to="/manage" className={({ isActive }) => `tab ${isActive ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
        <Layout size={18} />
        Management Center
      </NavLink>
      <NavLink to="/trending" className={({ isActive }) => `tab ${isActive ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
        <Flame size={18} />
        Trending
      </NavLink>
    </div>
  );
};

const Header = ({ onSearchOpen }: { onSearchOpen: () => void }) => {
  const location = useLocation();
  const isSlotPage = location.pathname.startsWith('/slot/');
  const isLandingPage = location.pathname === '/';

  if (isSlotPage || isLandingPage) return null;

  return (
    <header style={{ marginBottom: '3rem', textAlign: 'center', width: '100%', maxWidth: '800px', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button 
          onClick={onSearchOpen}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            padding: '8px 16px',
            color: '#a1a1aa',
            fontSize: '0.85rem',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        >
          <Search size={16} />
          <span>Search...</span>
          <span style={{ fontSize: '0.7rem', opacity: 0.5, marginLeft: '4px' }}>Ctrl+K</span>
        </button>
      </div>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1rem' }}
      >
        <div style={{ background: 'var(--primary-color)', borderRadius: '12px', padding: '0.5rem' }}>
          <Sparkles size={32} color="white" />
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.025em' }}>
          AniBase<span style={{ color: 'var(--primary-color)' }}>AI</span>
        </h1>
      </motion.div>
      <p style={{ color: '#a1a1aa', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
        Your personalized gateway to the world of anime. Intelligent, unique, and tailored to your taste.
      </p>
    </header>
  );
};

function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { secretMode } = useRecommendations();
  const location = useLocation();
  useKeyboardShortcuts(() => setIsSearchOpen(true), () => setIsSearchOpen(false));

  return (
    <div className={`app-container ${secretMode ? 'secret-mode' : ''}`}>
      <ScrollToTop />
      <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      {/* Background Animated Elements */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3], x: [0, 50, 0], y: [0, -50, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
        style={{ position: 'fixed', top: '20%', left: '10%', width: '300px', height: '300px', background: 'rgba(59, 130, 246, 0.1)', filter: 'blur(100px)', borderRadius: '50%', zIndex: -1 }}
      />
      <motion.div
        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2], x: [0, -50, 0], y: [0, 50, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        style={{ position: 'fixed', bottom: '20%', right: '10%', width: '400px', height: '400px', background: 'rgba(99, 102, 241, 0.1)', filter: 'blur(100px)', borderRadius: '50%', zIndex: -1 }}
      />

      <Header onSearchOpen={() => setIsSearchOpen(true)} />
      
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <Routes location={location}>
            <Route path="/" element={<Landing />} />
            <Route path="/hub" element={<><Navigation /><div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}><SurpriseMe /></div><Dashboard /></>} />
            <Route path="/quick" element={<><Navigation /><QuickRecommend /></>} />
            <Route path="/manage" element={<><Navigation /><ManagementCenter /></>} />
            <Route path="/library" element={<><Navigation /><Library /></>} />
            <Route path="/trending" element={<><Navigation /><Trending /></>} />
            <Route path="/genres" element={<><Navigation /><GenreExplorer /></>} />
            <Route path="/profile" element={<><Navigation /><TasteDashboard /></>} />
            <Route path="/import" element={<><Navigation /><ListImport /></>} />
            <Route path="/order" element={<><Navigation /><WatchOrder /></>} />
            
            <Route path="/slot/:id" element={<SlotWorkspace />} />
            <Route path="/story/:id" element={<CinematicStory />} />
            <Route path="/anime/:id" element={<AnimeDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.main>
      </AnimatePresence>

      <MobileNav />

      <footer style={{ marginTop: '5rem', color: '#52525b', fontSize: '0.875rem', textAlign: 'center', width: '100%', paddingBottom: '2rem' }}>
        Powered by AniList & Groq AI • Your Unique Anime Experience
      </footer>
    </div>
  );
}

export default App;
