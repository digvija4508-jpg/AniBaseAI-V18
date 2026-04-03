import React from 'react';
import { motion } from 'framer-motion';
import { useRecommendations } from '../../hooks/useRecommendations';
import { BarChart3, TrendingUp, TrendingDown, Star, Activity, PieChart } from 'lucide-react';

const TasteDashboard: React.FC = () => {
  const { tasteProfile } = useRecommendations();

  const topLiked = Object.entries(tasteProfile.likedGenres)
    .sort((a,b) => b[1] - a[1])
    .slice(0, 8);
  
  const topDisliked = Object.entries(tasteProfile.dislikedGenres)
    .sort((a,b) => b[1] - a[1])
    .slice(0, 5);

  const totalInteractions = tasteProfile.totalWatched + tasteProfile.totalRemoved;

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <header style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ background: 'var(--primary-color)', borderRadius: '14px', padding: '0.75rem' }}>
            <Activity size={32} color="#fff" />
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            Taste <span style={{ color: 'var(--primary-color)' }}>Intelligence</span>
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
          Visualizing your anime psychology based on {totalInteractions} interactions.
        </p>
      </header>

      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
        gap: '1.5rem' 
      }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel"
          style={{ padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'center' }}
        >
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', borderRadius: '12px', padding: '1rem' }}>
            <TrendingUp size={28} />
          </div>
          <div>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Watched & Liked</h4>
            <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>{tasteProfile.totalWatched}</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel"
          style={{ padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'center' }}
        >
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '12px', padding: '1rem' }}>
            <TrendingDown size={28} />
          </div>
          <div>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Avoided / Removed</h4>
            <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>{tasteProfile.totalRemoved}</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel"
          style={{ padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'center' }}
        >
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', borderRadius: '12px', padding: '1rem' }}>
            <Star size={28} />
          </div>
          <div>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Average Quality</h4>
            <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>{tasteProfile.avgScore}%</span>
          </div>
        </motion.div>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
        gap: '1.5rem' 
      }}>
        {/* Liked Genres Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-panel" 
          style={{ padding: '2rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
            <PieChart size={20} color="#3b82f6" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Top Favorite Genres</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {topLiked.map(([genre, count], i) => (
              <div key={genre} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 600 }}>{genre}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{count} matches</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((count / tasteProfile.totalWatched) * 100, 100)}%` }}
                    transition={{ delay: 0.5 + i * 0.1, duration: 1 }}
                    style={{ height: '100%', background: 'linear-gradient(90deg, #3b82f6, #6366f1)', borderRadius: '4px' }}
                  />
                </div>
              </div>
            ))}
            {topLiked.length === 0 && <p style={{ color: '#52525b', textAlign: 'center', padding: '2rem' }}>No data yet. Explore more anime!</p>}
          </div>
        </motion.div>

        {/* Disliked Genres Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-panel" 
          style={{ padding: '2rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
            <BarChart3 size={20} color="#ef4444" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Genres You're Avoiding</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {topDisliked.map(([genre, count], i) => (
              <div key={genre} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 600 }}>{genre}</span>
                  <span style={{ color: 'var(--text-muted)' }}>removed {count} times</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((count / tasteProfile.totalRemoved) * 100, 100)}%` }}
                    transition={{ delay: 0.5 + i * 0.1, duration: 1 }}
                    style={{ height: '100%', background: 'linear-gradient(90deg, #ef4444, #f87171)', borderRadius: '4px' }}
                  />
                </div>
              </div>
            ))}
            {topDisliked.length === 0 && <p style={{ color: '#52525b', textAlign: 'center', padding: '2rem' }}>You're very open-minded! No consistent dislikes found.</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TasteDashboard;
