import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { getGroqCompletion } from '../../services/GroqService';
import { getAnimeByTitle } from '../../services/AnilistService';
import type { ChatMessage } from '../../services/GroqService';
import type { Anime } from '../../types/anime';
import { useNavigate } from 'react-router-dom';

interface SimilarModalProps {
  anime: Anime;
  onClose: () => void;
}

const SimilarModal: React.FC<SimilarModalProps> = ({ anime, onClose }) => {
  const navigate = useNavigate();
  const [similar, setSimilar] = useState<Anime[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    findSimilar();
  }, []);

  const findSimilar = async () => {
    setIsLoading(true);
    const title = anime.title.english || anime.title.romaji;
    const genres = anime.genres?.join(', ') || '';

    const prompt: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an anime similarity engine. Given an anime title and its genres, return a JSON array of exactly 6 similar anime titles. 
        Focus on: same tone, similar themes, comparable power systems or story structures.
        Do NOT include the original anime itself.
        ONLY recommend anime that have ALREADY AIRED or are CURRENTLY AIRING.
        Return ONLY the JSON array. Example: ["Title 1", "Title 2"].`
      },
      { role: 'user', content: `Find anime similar to "${title}" (Genres: ${genres}). Description: ${(anime.description || '').slice(0, 200)}` }
    ];

    try {
      const response = await getGroqCompletion(prompt);
      const cleaned = response.replace(/```json|```/g, '').trim();
      const titles: string[] = JSON.parse(cleaned);

      const fetched: Anime[] = [];
      for (const t of titles.slice(0, 6)) {
        const a = await getAnimeByTitle(t);
        if (a && a.id !== anime.id) fetched.push(a);
      }
      setSimilar(fetched);
    } catch (e) {
      console.error('Similar anime error:', e);
    }
    setIsLoading(false);
  };

  const modalContent = (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(12px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem'
        }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'linear-gradient(145deg, rgba(15, 15, 30, 0.98), rgba(10, 10, 20, 0.98))',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '28px',
            padding: '2.5rem',
            maxWidth: '900px',
            width: '100%',
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: '0 40px 100px rgba(0, 0, 0, 0.6), 0 0 60px rgba(59, 130, 246, 0.08)'
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <div style={{ position: 'relative' }}>
                <img 
                  src={anime.coverImage.medium || anime.coverImage.large} 
                  alt={anime.title.english}
                  style={{ width: '65px', height: '90px', borderRadius: '12px', objectFit: 'cover', boxShadow: '0 8px 20px rgba(0,0,0,0.4)' }}
                />
                <div style={{ 
                  position: 'absolute', bottom: '-6px', right: '-6px', 
                  background: 'linear-gradient(135deg, #f59e0b, #ef4444)', 
                  borderRadius: '50%', padding: '5px',
                  boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)'
                }}>
                  <Sparkles size={12} color="white" />
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#f59e0b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
                  More Like This
                </span>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 700, margin: '0.25rem 0' }}>
                  {anime.title.english || anime.title.romaji}
                </h3>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {anime.genres?.slice(0, 3).map(g => (
                    <span key={g} style={{ 
                      fontSize: '0.7rem', padding: '2px 8px', 
                      background: 'rgba(59, 130, 246, 0.1)', color: '#60a5fa', 
                      borderRadius: '6px', border: '1px solid rgba(59, 130, 246, 0.15)'
                    }}>
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '50%',
                width: '40px', height: '40px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#a1a1aa',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'white'; }}
              onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#a1a1aa'; }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.06), transparent)', marginBottom: '2rem' }} />

          {/* Results */}
          {isLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem', padding: '4rem' }}>
              <div style={{ position: 'relative' }}>
                <Loader2 size={40} className="animate-spin" style={{ color: 'var(--primary-color)' }} />
                <div style={{ 
                  position: 'absolute', inset: '-8px', borderRadius: '50%', 
                  border: '2px solid rgba(59, 130, 246, 0.1)', 
                  animation: 'pulse 2s ease-in-out infinite' 
                }} />
              </div>
              <p style={{ color: '#a1a1aa', fontSize: '0.95rem' }}>Finding anime with a similar vibe...</p>
            </div>
          ) : similar.length > 0 ? (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(3, 1fr)', 
              gap: '1rem' 
            }}>
              {similar.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  onClick={() => { onClose(); navigate(`/anime/${a.id}`); }}
                  style={{
                    display: 'flex',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: '14px',
                    border: '1px solid rgba(255,255,255,0.05)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.06)' }}
                >
                  <img 
                    src={a.coverImage.medium || a.coverImage.large} 
                    alt={a.title.english || a.title.romaji}
                    style={{ width: '55px', height: '78px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.25rem' }}>
                    <h4 style={{ 
                      fontSize: '0.85rem', fontWeight: 600, 
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      color: 'white'
                    }}>
                      {a.title.english || a.title.romaji}
                    </h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ color: '#fbbf24', fontSize: '0.75rem', fontWeight: 600 }}>★ {a.averageScore}%</span>
                      {a.episodes && <span style={{ color: '#71717a', fontSize: '0.7rem' }}>• {a.episodes} eps</span>}
                    </div>
                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                      {a.genres?.slice(0, 2).map(g => (
                        <span key={g} style={{ fontSize: '0.6rem', padding: '1px 5px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', color: '#a1a1aa' }}>
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#71717a' }}>
              <p style={{ fontSize: '1rem' }}>Couldn't find similar anime right now.</p>
              <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>Try again in a moment!</p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
};

export default SimilarModal;
