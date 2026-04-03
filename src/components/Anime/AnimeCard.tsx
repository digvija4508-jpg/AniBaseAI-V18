import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { Anime } from '../../types/anime';
import { Star, Play, Info, Eye, Trash2, Plus, Check, Sparkles } from 'lucide-react';
import { useRecommendations } from '../../hooks/useRecommendations';
import { useNavigate } from 'react-router-dom';
import SimilarModal from './SimilarModal';

interface AnimeCardProps {
  anime: Anime;
  index: number;
}

const AnimeCard: React.FC<AnimeCardProps> = ({ anime, index }) => {
  const navigate = useNavigate();
  const { addToWatched, addToDumped, toggleSelectAnime, selectedAnime } = useRecommendations();
  const isSelected = selectedAnime.some(a => a.id === anime.id);
  const [showSimilar, setShowSimilar] = useState(false);

  const handleWatched = () => {
    addToWatched(anime.id, anime.title.english || anime.title.romaji, anime.coverImage.large);
  };

  const handleDumped = () => {
    addToDumped(anime.id, anime.title.english || anime.title.romaji, anime.coverImage.large);
  };

  const handleSelect = () => {
    toggleSelectAnime({
      id: anime.id,
      title: anime.title.english || anime.title.romaji,
      coverImage: anime.coverImage.large
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ delay: index * 0.1, duration: 0.5, ease: 'easeOut' }}
      whileHover={{ scale: 1.03, y: -12 }}
      className="glass-panel card-container"
      style={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        cursor: 'pointer',
        position: 'relative',
        borderRadius: '32px'
      }}
    >
      <div style={{ position: 'relative', height: '220px', width: '100%', overflow: 'hidden' }}>
        <motion.img
          whileHover={{ scale: 1.15 }}
          transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
          src={anime.coverImage.large}
          alt={anime.title.english || anime.title.romaji}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          zIndex: 10
        }}>
          <div style={{
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(8px)',
            padding: '6px 10px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <Star size={14} color="#fbbf24" fill="#fbbf24" />
            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fbbf24' }}>{anime.averageScore}%</span>
          </div>
        </div>

        {/* Action Overlay */}
        <div className="card-actions-overlay" style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: '1rem',
          padding: '1.5rem',
          opacity: 0,
          transition: 'all 0.4s cubic-bezier(0.23, 1, 0.32, 1)'
        }}>
          <button 
            onClick={(e) => { e.stopPropagation(); handleSelect(); }}
            style={{ width: '40px', height: '40px', borderRadius: '50%', background: isSelected ? 'var(--primary-color)' : 'rgba(255,255,255,0.1)', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
            title={isSelected ? "Remove from Selection" : "Add to Selection"}
          >
            {isSelected ? <Check size={20} /> : <Plus size={20} />}
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); handleWatched(); }}
            style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#10b981', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
            title="Mark as Watched"
          >
            <Eye size={20} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); handleDumped(); }}
            style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ef4444', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
            title="Dump"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>
      
      <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', letterSpacing: '-0.025em' }}>
          {anime.title.english || anime.title.romaji}
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', flex: 1, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: 1.6 }}>
          {anime.description?.replace(/<[^>]*>?/gm, '')}
        </p>
        
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', margin: '0.5rem 0' }}>
          {anime.genres.slice(0, 2).map(genre => (
            <span key={genre} style={{ 
              fontSize: '0.75rem', 
              padding: '4px 14px', 
              borderRadius: '20px', 
              background: 'var(--primary-glow)', 
              color: 'var(--primary-color)', 
              border: '1px solid var(--glass-border)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              {genre}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto', paddingTop: '0.75rem' }}>
          <button 
            onClick={() => navigate(`/anime/${anime.id}`)}
            className="glow-btn"
            style={{
              flex: 1,
              background: 'var(--primary-color)',
              border: 'none',
              borderRadius: '16px',
              padding: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 800,
              transition: 'all 0.3s'
            }}
          >
            <Play size={18} fill="currentColor" />
            <span>Watch</span>
          </button>
          <button 
            onClick={() => navigate(`/anime/${anime.id}`)}
            style={{
              background: 'var(--primary-glow)',
              border: '1px solid var(--glass-border)',
              borderRadius: '16px',
              padding: '12px',
              color: 'var(--primary-color)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s'
            }}
          >
            <Info size={22} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setShowSimilar(true); }}
            title="More Like This"
            style={{
              background: 'rgba(245, 158, 11, 0.15)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              borderRadius: '16px',
              padding: '12px',
              color: '#fbbf24',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s'
            }}
          >
            <Sparkles size={22} />
          </button>
        </div>
      </div>

      <style>{`
        .card-container:hover .card-actions-overlay { 
          opacity: 1 !important; 
          transform: translateY(0);
        }
        .card-actions-overlay {
          transform: translateY(10px);
        }
      `}</style>

      {showSimilar && <SimilarModal anime={anime} onClose={() => setShowSimilar(false)} />}
    </motion.div>
  );
};

export default AnimeCard;
