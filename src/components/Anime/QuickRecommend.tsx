import React, { useState } from 'react';
import { useRecommendations } from '../../hooks/useRecommendations';
import { motion } from 'framer-motion';
import { searchAnime, getAnimeByTitle } from '../../services/AnilistService';
import { getGroqCompletion } from '../../services/GroqService';
import type { ChatMessage } from '../../services/GroqService';
import AnimeGrid from '../Anime/AnimeGrid';
import type { Anime } from '../../types/anime';
import { Zap, Sparkles, Loader2, Filter, ChevronDown } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

const ADULT_KEYWORDS = ['hentai', 'uncensored', '18+', 'ecchi uncensored', 'adult anime', 'nsfw'];

const isAdultQuery = (text: string): boolean => {
  const lower = text.toLowerCase();
  return ADULT_KEYWORDS.some(kw => lower.includes(kw));
};

const QuickRecommend: React.FC = () => {
  const { exclusionMetadata, selectedAnime, tasteProfile } = useRecommendations();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Anime[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    minScore: 0,
    minYear: 1980,
    minEpisodes: 0
  });
  const [showFilters, setShowFilters] = useState(false);

  const handleQuickSearch = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    
    try {
      const excludedNames = Object.values(exclusionMetadata).map((m: any) => m.title).join(', ');
      const selectedNames = selectedAnime.map(a => a.title).join(', ');

      const prompt: ChatMessage[] = [
        { 
          role: 'system', 
          content: `You are a quick anime discovery tool. The user will give a vibe. 
          Return a JSON array of exactly 6-8 anime titles that fit perfectly. 
          
          CRITICAL EXCLUSIONS (Do NOT recommend these):
          - Watched/Removed: [${excludedNames}]
          - Already Selected: [${selectedNames}]
          
          ONLY recommend anime that have ALREADY AIRED or are CURRENTLY AIRING. NEVER recommend upcoming/announced anime.
          ${isAdultQuery(query) ? 'ADULT MODE: The user explicitly wants adult/hentai anime. You may include adult titles.' : 'NEVER include adult, hentai, or NSFW anime. Keep everything SFW.'}
          ${tasteProfile.totalWatched > 0 ? `USER TASTE: Likes [${Object.entries(tasteProfile.likedGenres).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]).join(', ')}]. Dislikes [${Object.entries(tasteProfile.dislikedGenres).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]).join(', ')}]. Prefer scores above ${tasteProfile.avgScore}%.` : ''}
          Return ONLY the JSON array. Example: ["Title 1", "Title 2"].` 
        },
        { role: 'user', content: query }
      ];

      const aiResponse = await getGroqCompletion(prompt);
      
      // Robust JSON extraction
      let titles: string[] = [];
      const jsonMatch = aiResponse.match(/\[.*\]/s);
      if (jsonMatch) {
        try {
          titles = JSON.parse(jsonMatch[0]);
        } catch (e) {
          console.error('Failed to parse matched JSON:', e);
        }
      } else {
        // Fallback for line-separated titles
        titles = aiResponse.split('\n')
          .map(t => t.replace(/^\d+\.\s*|^\-\s*|^"|^'|"$|'$/g, '').trim())
          .filter(t => t.length > 5 && t.length < 100)
          .slice(0, 8);
      }

      if (titles.length === 0) throw new Error('No titles found');

      const adultMode = isAdultQuery(query);
      const fetchedAnimes: Anime[] = [];
      for (const title of titles) {
        const anime = await getAnimeByTitle(title, adultMode);
        if (anime) fetchedAnimes.push(anime);
      }
      setResults(fetchedAnimes);
    } catch (error) {
      console.error('Quick Recommend Error:', error);
      // Fallback to basic search if AI fails
      const data = await searchAnime({ search: query });
      setResults(data);
    }
    setIsLoading(false);
  };

  const filteredResults = results.filter(a => {
    const isWatchable = !a.status || a.status === 'FINISHED' || a.status === 'RELEASING' || a.status === 'Finished Airing' || a.status === 'Currently Airing';
    return isWatchable &&
           (a.averageScore || 0) >= filters.minScore && 
           (a.seasonYear || 0) >= filters.minYear && 
           (a.episodes || 0) >= filters.minEpisodes;
  });

  return (
    <div style={{ width: '100%', maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <div style={{ textAlign: 'center' }}>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem' }}
        >
          <Zap size={40} color="var(--primary-color)" fill="var(--primary-color)" />
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Quick Discover</h2>
        </motion.div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          No slots, no persistent history. Just fast recommendations for when you're in a hurry.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '1rem', padding: '0.5rem', background: 'rgba(0, 0, 0, 0.04)', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleQuickSearch()}
          placeholder="E.g. 'Epic Space Opera', 'Sad Romance', 'Overpowered MC'..."
          style={{ flex: 1, background: 'transparent', border: 'none', padding: '1.25rem 1.5rem', color: 'var(--text-primary)', fontSize: '1.1rem', outline: 'none' }}
        />
        <button
          onClick={handleQuickSearch}
          style={{
            background: 'var(--primary-color)',
            color: '#fff',
            border: 'none',
            padding: '0 2rem',
            borderRadius: '16px',
            cursor: 'pointer',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
          Go
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{results.length > 0 ? 'Results' : ''}</h3>
          {results.length > 0 && (
            <button 
              onClick={() => setShowFilters(!showFilters)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0, 0, 0, 0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '6px 12px', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              <Filter size={14} />
              Filters
              <ChevronDown size={14} style={{ transform: showFilters ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
          )}
        </div>

        <AnimatePresence>
          {showFilters && results.length > 0 && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{ overflow: 'hidden' }}
            >
              <div className="glass-panel" style={{ padding: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', borderRadius: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>Min Score: {filters.minScore / 10}</label>
                  <input 
                    type="range" min="0" max="100" step="10" 
                    value={filters.minScore} 
                    onChange={(e) => setFilters(prev => ({ ...prev, minScore: parseInt(e.target.value) }))}
                    style={{ accentColor: 'var(--primary-color)' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>After Year: {filters.minYear}</label>
                  <input 
                    type="range" min="1980" max="2025" step="5" 
                    value={filters.minYear} 
                    onChange={(e) => setFilters(prev => ({ ...prev, minYear: parseInt(e.target.value) }))}
                    style={{ accentColor: 'var(--primary-color)' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>Min Episodes: {filters.minEpisodes}</label>
                  <input 
                    type="range" min="0" max="100" step="12" 
                    value={filters.minEpisodes} 
                    onChange={(e) => setFilters(prev => ({ ...prev, minEpisodes: parseInt(e.target.value) }))}
                    style={{ accentColor: 'var(--primary-color)' }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {results.length > 0 ? (
          <AnimeGrid animes={filteredResults} isLoading={isLoading} />
        ) : (
          !isLoading && (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)', border: '1px dashed var(--glass-border)', borderRadius: '24px' }}>
              Enter a vibe above to see instant results.
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default QuickRecommend;
