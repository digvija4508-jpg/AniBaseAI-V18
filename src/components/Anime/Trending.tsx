import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Flame, CalendarDays, Trophy, Loader2 } from 'lucide-react';
import { getTrending, getCurrentSeason, getTopRated } from '../../services/AnilistService';
import AnimeGrid from './AnimeGrid';
import type { Anime } from '../../types/anime';
import BackgroundSpline from '../Spline/BackgroundSpline';

const Trending: React.FC = () => {
  const [trending, setTrending] = useState<Anime[]>([]);
  const [seasonal, setSeasonal] = useState<Anime[]>([]);
  const [topRated, setTopRated] = useState<Anime[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'trending' | 'seasonal' | 'top'>('trending');

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setIsLoading(true);
    const [t, s, r] = await Promise.all([
      getTrending(),
      getCurrentSeason(),
      getTopRated()
    ]);
    setTrending(t);
    setSeasonal(s);
    setTopRated(r);
    setIsLoading(false);
  };

  const now = new Date();
  const month = now.getMonth();
  const seasonName = month < 3 ? 'Winter' : month < 6 ? 'Spring' : month < 9 ? 'Summer' : 'Fall';
  const year = now.getFullYear();

  const tabs = [
    { id: 'trending' as const, label: 'Trending Now', icon: Flame, color: '#ef4444' },
    { id: 'seasonal' as const, label: `${seasonName} ${year}`, icon: CalendarDays, color: '#3b82f6' },
    { id: 'top' as const, label: 'All-Time Best', icon: Trophy, color: '#f59e0b' },
  ];

  const activeAnimes = activeTab === 'trending' ? trending : activeTab === 'seasonal' ? seasonal : topRated;

  return (
    <div style={{ width: '100%', maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '4rem', position: 'relative' }}>
      <BackgroundSpline scene="https://prod.spline.design/7L9WioCWuWBbjZO3eWI0jdPb/scene.splinecode" opacity={0.7} />
      
      {/* Hero Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: 'center' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ 
            background: 'linear-gradient(135deg, #ef4444, #f59e0b)', 
            borderRadius: '16px', 
            padding: '12px',
            boxShadow: '0 8px 32px rgba(239, 68, 68, 0.3)'
          }}>
            <Flame size={36} color="white" />
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            What's <span style={{ background: 'linear-gradient(135deg, #ef4444, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Hot</span>
          </h2>
        </div>
        <p style={{ color: '#a1a1aa', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Real-time pulse of the anime world. See what everyone's watching right now.
        </p>
      </motion.div>

      {/* Tab Switcher */}
      <div style={{ 
        display: 'flex', 
        gap: '0.5rem', 
        padding: '6px', 
        background: 'rgba(255,255,255,0.03)', 
        borderRadius: '16px', 
        border: '1px solid var(--glass-border)',
        alignSelf: 'center'
      }}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: '12px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: 600,
                transition: 'all 0.25s ease',
                background: isActive ? `linear-gradient(135deg, ${tab.color}22, ${tab.color}11)` : 'transparent',
                color: isActive ? tab.color : '#71717a',
                boxShadow: isActive ? `0 0 20px ${tab.color}15` : 'none',
              }}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '6rem' }}>
            <Loader2 size={40} className="animate-spin" style={{ color: 'var(--primary-color)' }} />
          </div>
        ) : activeAnimes.length > 0 ? (
          <AnimeGrid animes={activeAnimes} isLoading={false} />
        ) : (
          <div style={{ textAlign: 'center', padding: '8rem 2rem' }} className="glass-panel">
            <Flame size={60} style={{ margin: '0 auto 1.5rem', opacity: 0.2 }} />
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Silence in the airwaves...</h3>
            <p style={{ color: 'var(--text-secondary)' }}>No trending anime found matching your current filters or archives.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Trending;
