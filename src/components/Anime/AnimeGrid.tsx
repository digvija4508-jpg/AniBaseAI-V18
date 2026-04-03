import React from 'react';
import { AnimatePresence } from 'framer-motion';
import type { Anime } from '../../types/anime';
import AnimeCard from './AnimeCard';
import { useRecommendations } from '../../hooks/useRecommendations';

interface AnimeGridProps {
  animes: Anime[];
  isLoading: boolean;
}

const AnimeGrid: React.FC<AnimeGridProps> = ({ animes, isLoading }) => {
  const { globalExclusions, dumpedExclusions } = useRecommendations();

  // Combine both types of exclusions for filtering
  const allExclusions = new Set([...globalExclusions, ...dumpedExclusions]);
  const filteredAnimes = animes.filter(anime => !allExclusions.has(anime.id));

  if (isLoading) {
    return (
      <div className="anime-grid">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="glass-panel" style={{ height: '350px', animation: 'pulse 2s infinite' }} />
        ))}
      </div>
    );
  }

  return (
    <div className="anime-grid">
      <AnimatePresence>
        {filteredAnimes.map((anime, index) => (
          <AnimeCard key={anime.id} anime={anime} index={index} />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default AnimeGrid;
