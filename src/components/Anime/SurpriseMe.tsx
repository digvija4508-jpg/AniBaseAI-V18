import React, { useState } from 'react';
import { Loader2, Wand2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useRecommendations } from '../../hooks/useRecommendations';
import { searchAnime } from '../../services/AnilistService';

const SurpriseMe: React.FC = () => {
  const { tasteProfile, globalExclusions, dumpedExclusions } = useRecommendations();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSurprise = async () => {
    setIsLoading(true);
    
    // Choose a random genre from liked genres or default to one
    const liked = Object.entries(tasteProfile.likedGenres)
      .sort((a,b) => b[1] - a[1])
      .slice(0, 5)
      .map(e => e[0]);
    
    const targetGenre = liked.length > 0 
      ? liked[Math.floor(Math.random() * liked.length)]
      : ['Action', 'Fantasy', 'Sci-Fi', 'Romance'][Math.floor(Math.random() * 4)];

    try {
      const results = await searchAnime({ genre: targetGenre, isAdult: false });
      const exclusions = new Set([...globalExclusions, ...dumpedExclusions]);
      
      // Filter out seen ones
      const pool = results.filter(a => !exclusions.has(a.id));
      
      if (pool.length > 0) {
        const winner = pool[Math.floor(Math.random() * pool.length)];
        navigate(`/anime/${winner.id}`);
      } else if (results.length > 0) {
        // Fallback to top result if pool is empty
        navigate(`/anime/${results[0].id}`);
      }
    } catch (e) {
      console.error('Surprise Me error:', e);
    }
    setIsLoading(false);
  };

  return (
    <button
      onClick={handleSurprise}
      disabled={isLoading}
      title="Surprise Me (Based on your taste)"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '0.75rem 1.5rem',
        background: 'linear-gradient(135deg, #6366f1, #a855f7)',
        border: 'none',
        borderRadius: '14px',
        color: 'white',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)',
        opacity: isLoading ? 0.7 : 1
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 6px 20px rgba(99, 102, 241, 0.4)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 15px rgba(99, 102, 241, 0.3)';
      }}
    >
      {isLoading ? (
        <Loader2 size={18} className="animate-spin" />
      ) : (
        <Wand2 size={18} />
      )}
      <span style={{ fontSize: '0.9rem' }}>Magic Pick</span>
    </button>
  );
};

export default SurpriseMe;
