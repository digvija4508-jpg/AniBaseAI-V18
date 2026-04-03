import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Tag, Sparkles, Loader2, ArrowLeft } from 'lucide-react';
import { searchAnime } from '../../services/AnilistService';
import type { Anime } from '../../types/anime';
import AnimeGrid from './AnimeGrid';

const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Ecchi', 'Fantasy', 'Horror', 'Mahou Shoujo', 'Mecha', 'Music', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller'
];

const GenreExplorer: React.FC = () => {
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (selectedGenre) {
      handleSearch();
    }
  }, [selectedGenre]);

  const handleSearch = async () => {
    if (!selectedGenre) return;
    setIsLoading(true);
    const results = await searchAnime({ genre: selectedGenre, isAdult: false });
    setAnimes(results);
    setIsLoading(false);
  };

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <header style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ background: '#6366f1', borderRadius: '12px', padding: '0.75rem' }}>
            <Tag size={32} color="white" />
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            Genre <span style={{ color: '#6366f1' }}>Explorer</span>
          </h2>
        </div>
        <p style={{ color: '#a1a1aa', fontSize: '1.1rem' }}>
          Dive deep into specific themes and genres you love.
        </p>
      </header>

      {!selectedGenre ? (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', 
          gap: '1rem',
          padding: '1rem'
        }}>
          {GENRES.map((genre) => (
            <motion.button
              key={genre}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedGenre(genre)}
              style={{
                padding: '1.5rem 1rem',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                color: 'white',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'border-color 0.2s',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.5)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
            >
              <span style={{ color: '#6366f1' }}><Sparkles size={18} /></span>
              {genre}
            </motion.button>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button 
              onClick={() => setSelectedGenre(null)}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                padding: '8px 16px',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <ArrowLeft size={18} />
              Back to Genres
            </button>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700 }}>
              Top {selectedGenre} Anime
            </h3>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
              <Loader2 size={40} className="animate-spin" style={{ color: '#6366f1' }} />
            </div>
          ) : (
            <AnimeGrid animes={animes} isLoading={false} />
          )}
        </motion.div>
      )}
    </div>
  );
};

export default GenreExplorer;
