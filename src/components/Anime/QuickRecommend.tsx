import React, { useState } from 'react';
import { useRecommendations } from '../../hooks/useRecommendations';
import { motion } from 'framer-motion';
import { searchAnimeBulk, getAnimeByTitle } from '../../services/AnilistService';
import { getGroqCompletion } from '../../services/GroqService';
import type { ChatMessage } from '../../services/GroqService';
import AnimeGrid from '../Anime/AnimeGrid';
import type { Anime } from '../../types/anime';
import { Zap, Loader2, Filter, ChevronDown, Search } from 'lucide-react';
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
  const [progress, setProgress] = useState('');
  const [filters, setFilters] = useState({
    minScore: 0,
    minYear: 1980,
    minEpisodes: 0
  });
  const [showFilters, setShowFilters] = useState(false);

  const handleQuickSearch = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setProgress('Neural engine mapping vibe...');
    
    try {
      const excludedNames = Object.values(exclusionMetadata).map((m: any) => m.title).join(', ');
      const selectedNames = selectedAnime.map(a => a.title).join(', ');
      const adultMode = isAdultQuery(query);

      const prompt: ChatMessage[] = [
        { 
          role: 'system', 
          content: `You are a high-yield anime discovery engine. The user wants ~200 accurate recommendations for their vibe.
          
          Return a JSON object with this exact structure:
          {
            "anchors": ["Title 1", "Title 2", ...], // Up to 30 hyper-specific curated titles
            "signature": {
              "tags": ["Tag1", "Tag2", ...], // 10-15 official AniList tags (e.g. Cyberpunk, Philosophy)
              "genres": ["Genre1", "Genre2", ...], // 3-5 primary genres
              "keywords": ["key1", "key2"] // 5 thematic keywords for secondary search
            }
          }
          
          CRITICAL EXCLUSIONS: [${excludedNames}, ${selectedNames}]
          USER TASTE (LEARNED):
          - Top Genres: [${Object.entries(tasteProfile.likedGenres).sort((a,b)=>b[1]-a[1]).slice(0,5).map(e=>e[0]).join(', ')}]
          - Average Quality Preference: ${tasteProfile.avgScore}%+
          
          RULES:
          1. Anchors must be unique and highly relevant.
          2. Signature must reflect the user's specific sub-genre interests.
          3. SFW/NSFW logic: ${adultMode ? 'ADULT CONTENT ALLOWED' : 'STRICTLY SFW ONLY'}.
          4. Return ONLY valid JSON.` 
        },
        { role: 'user', content: query }
      ];

      const aiResponse = await getGroqCompletion(prompt);
      
      let signatureData;
      try {
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        signatureData = JSON.parse(jsonMatch ? jsonMatch[0] : aiResponse);
      } catch (e) {
        throw new Error('AI Response was not valid JSON');
      }

      setProgress('Expanding discovery horizon (200+ targets)...');

      // PHASE 1: Fetch Anchors in Parallel
      const anchorPromises = signatureData.anchors.slice(0, 30).map((t: string) => getAnimeByTitle(t, adultMode));
      
      // PHASE 2: Fetch Bulk Batches based on Signature
      // We do multiple parallel searches with different permutations to ensure variety and volume
      const bulkPromises = [
        // Top Relevance (Search + Genres)
        searchAnimeBulk({ search: query, genres: signatureData.signature.genres, isAdult: adultMode, perPage: 50 }),
        // Tag Focused
        searchAnimeBulk({ tags: signatureData.signature.tags.slice(0, 5), isAdult: adultMode, perPage: 50 }),
        // Alternative Tag Set
        searchAnimeBulk({ tags: signatureData.signature.tags.slice(5, 10), isAdult: adultMode, perPage: 50 }),
        // Keyword Search
        searchAnimeBulk({ search: signatureData.signature.keywords.join(' '), isAdult: adultMode, perPage: 50 })
      ];

      const [anchorResults, ...bulkResultsBatches] = await Promise.all([
        Promise.all(anchorPromises),
        ...bulkPromises
      ]);

      // PHASE 3: Merge and Deduplicate
      const dedupeMap = new Map<number, Anime>();
      
      // 1. Add anchors (highest priority)
      anchorResults.forEach(a => { if (a) dedupeMap.set(a.id, a); });
      
      // 2. Add bulk batches
      bulkResultsBatches.forEach(batch => {
        batch.forEach(a => { if (a) dedupeMap.set(a.id, a); });
      });

      // 3. Final filtering for exclusions (server-side filter might miss some)
      const exclusionSet = new Set([
        ...Object.keys(exclusionMetadata).map(Number),
        ...selectedAnime.map(a => a.id)
      ]);

      const finalResults = Array.from(dedupeMap.values())
        .filter(a => !exclusionSet.has(a.id))
        .sort((a, b) => (b.averageScore || 0) - (a.averageScore || 0));

      setResults(finalResults);
      setProgress('');
    } catch (error) {
      console.error('Quick Recommend Error:', error);
      const data = await searchAnimeBulk({ search: query, perPage: 50 });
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
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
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
          Deep neural mapping of your vibe. Providing up to 200+ curated discoveries in seconds.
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
          disabled={isLoading}
          style={{
            background: 'var(--primary-color)',
            color: '#fff',
            border: 'none',
            padding: '0 2.5rem',
            borderRadius: '16px',
            cursor: isLoading ? 'default' : 'pointer',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            transition: 'all 0.2s'
          }}
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
          {isLoading ? 'Processing' : 'Discover'}
        </button>
      </div>

      <AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ textAlign: 'center', color: 'var(--primary-color)', fontWeight: 600, fontSize: '0.9rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <div className="pulse-loader" style={{ width: '6px', height: '6px', background: 'var(--primary-color)', borderRadius: '50%' }} />
              {progress}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{results.length > 0 ? 'Curated Discoveries' : ''}</h3>
            {results.length > 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{filteredResults.length} animes found</span>}
          </div>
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
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Min Score: {filters.minScore / 10}</label>
                  <input 
                    type="range" min="0" max="100" step="10" 
                    value={filters.minScore} 
                    onChange={(e) => setFilters(prev => ({ ...prev, minScore: parseInt(e.target.value) }))}
                    style={{ accentColor: 'var(--primary-color)' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>After Year: {filters.minYear}</label>
                  <input 
                    type="range" min="1980" max="2025" step="5" 
                    value={filters.minYear} 
                    onChange={(e) => setFilters(prev => ({ ...prev, minYear: parseInt(e.target.value) }))}
                    style={{ accentColor: 'var(--primary-color)' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Min Episodes: {filters.minEpisodes}</label>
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
