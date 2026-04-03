import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Loader2, Info } from 'lucide-react';
import { searchAnime } from '../../services/AnilistService';
import type { Anime } from '../../types/anime';
import { useNavigate } from 'react-router-dom';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Anime[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim().length > 1) {
        handleSearch();
      } else {
        setResults([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSearch = async () => {
    setIsLoading(true);
    const data = await searchAnime({ search: query, isAdult: false });
    setResults(data);
    setIsLoading(false);
  };

  const navigateToAnime = (id: number) => {
    navigate(`/anime/${id}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="overlay-container"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -20, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0, scale: 0.95 }}
            className="glass-panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '650px',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem'
            }}
          >
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search 
                size={22} 
                style={{ position: 'absolute', left: '1rem', color: '#71717a' }} 
              />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search for any anime... (Series, Genre, etc.)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{
                  width: '100%',
                  background: 'var(--bg-color)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '16px',
                  padding: '1rem 3rem',
                  color: 'var(--text-primary)',
                  fontSize: '1.1rem',
                  outline: 'none',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                }}
              />
              {isLoading ? (
                <Loader2 
                  size={20} 
                  className="animate-spin" 
                  style={{ position: 'absolute', right: '3.5rem', color: 'var(--primary-color)' }} 
                />
              ) : (
                query && (
                  <button 
                    onClick={() => setQuery('')}
                    style={{ position: 'absolute', right: '3.5rem', background: 'none', border: 'none', cursor: 'pointer', color: '#71717a' }}
                  >
                    <X size={20} />
                  </button>
                )
              )}
              <div 
                style={{ position: 'absolute', right: '1rem', fontSize: '0.75rem', color: '#52525b', background: 'var(--bg-color)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--glass-border)' }}
              >
                ESC
              </div>
            </div>

            <div style={{ maxHeight: '60vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {results.length > 0 ? (
                results.map((anime) => (
                  <button
                    key={anime.id}
                    onClick={() => navigateToAnime(anime.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '0.75rem',
                      background: 'var(--bg-color)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--primary-glow)';
                      e.currentTarget.style.borderColor = 'var(--primary-color)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'var(--bg-color)';
                      e.currentTarget.style.borderColor = 'var(--glass-border)';
                    }}
                  >
                    <img 
                      src={anime.coverImage.medium} 
                      alt={anime.title.english || anime.title.romaji}
                      style={{ width: '45px', height: '60px', borderRadius: '8px', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <h4 style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {anime.title.english || anime.title.romaji}
                      </h4>
                      <div style={{ display: 'flex', gap: '0.5rem', color: '#71717a', fontSize: '0.75rem', marginTop: '2px' }}>
                        <span>{anime.seasonYear}</span>
                        <span>•</span>
                        <span>{anime.status}</span>
                        <span>•</span>
                        <span style={{ color: '#fbbf24' }}>★ {anime.averageScore}%</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Info size={16} color="#71717a" />
                    </div>
                  </button>
                ))
              ) : query.length > 1 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#52525b' }}>
                  No results found for "{query}"
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem 0' }}>
                  <span style={{ fontSize: '0.75rem', color: '#52525b', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>
                    Suggestions
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {['Action', 'Romance', 'Sci-Fi', 'Isekai', 'Cyberpunk'].map(tag => (
                      <button 
                        key={tag}
                        onClick={() => setQuery(tag)}
                        style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#a1a1aa', fontSize: '0.85rem', cursor: 'pointer' }}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GlobalSearch;
