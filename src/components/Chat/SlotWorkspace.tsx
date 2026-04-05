import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useRecommendations } from '../../hooks/useRecommendations';
import { getGroqCompletion } from '../../services/GroqService';
import type { ChatMessage } from '../../services/GroqService';
import { getAnimeByTitle, getAnimeById } from '../../services/AnilistService';
import AnimeGrid from '../Anime/AnimeGrid';
import InventoryBar from '../Anime/InventoryBar';
import type { Anime } from '../../types/anime';
import { Send, ArrowLeft, Loader2, Sparkles, Filter, ChevronDown, Share2, Check, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const ADULT_KEYWORDS = ['hentai', 'uncensored', '18+', 'ecchi uncensored', 'adult anime', 'nsfw'];

const isAdultQuery = (text: string): boolean => {
  const lower = text.toLowerCase();
  return ADULT_KEYWORDS.some(kw => lower.includes(kw));
};

const SlotWorkspace: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    slots,
    updateSlotMessages,
    updateSlotRecommendations,
    exclusionMetadata,
    selectedAnime,
    globalExclusions,
    dumpedExclusions,
    cachedAnimes,
    updateAnimeCache,
    tasteProfile,
    secretMode
  } = useRecommendations();
  const slot = slots.find(s => s.id === id);

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [recommendedAnimes, setRecommendedAnimes] = useState<Anime[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({
    minScore: 0,
    minYear: 1980,
    minEpisodes: 0
  });
  const [showFilters, setShowFilters] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slot) {
      navigate('/');
      return;
    }
    // Initialize from cache immediately
    const initial = slot.recommendations
      .map(id => cachedAnimes[id])
      .filter((a): a is Anime => !!a);
    
    setRecommendedAnimes(initial);

    // If some are missing from cache, fetch them
    const missingIds = slot.recommendations.filter(id => !cachedAnimes[id]);
    if (missingIds.length > 0) {
      fetchRecommendationsByIds(missingIds);
    }
  }, [id, slot?.recommendations]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [slot?.messages]);

  const fetchRecommendationsByIds = async (ids: number[]) => {
    setIsSearching(true);
    const list = await Promise.all(ids.slice(0, 20).map(async (animeId) => {
        try {
            const data = await getAnimeById(animeId);
            return data;
        } catch (e) {
            return null;
        }
    }));
    const newAnimes = list.filter((a): a is Anime => a !== null);
    updateAnimeCache(newAnimes);
    setRecommendedAnimes(prev => {
      const existingIds = new Set(prev.map(p => p.id));
      const unique = newAnimes.filter(a => !existingIds.has(a.id));
      return [...prev, ...unique];
    });
    setIsSearching(false);
  };

  const handleShare = () => {
    if (!slot) return;
    setIsCopying(true);
    
    const shareData = {
      n: slot.name,
      r: slot.recommendations
    };
    
    const encoded = btoa(JSON.stringify(shareData));
    const shareUrl = `${window.location.origin}/?import=${encoded}`;
    
    navigator.clipboard.writeText(shareUrl);
    setTimeout(() => setIsCopying(false), 2000);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !slot) return;

    const userMessage = inputValue;
    updateSlotMessages(slot.id, { role: 'user', content: userMessage });
    setInputValue('');
    setIsTyping(true);

    const excludedNames = Object.values(exclusionMetadata).map(m => m.title).join(', ');
    const selectedNames = selectedAnime.map(a => a.title).join(', ');
    const adultMode = secretMode || isAdultQuery(userMessage) || slot.messages.some(m => isAdultQuery(m.content));
    console.log(`[V12.1] Discovery Start: secretMode=${secretMode}, adultMode=${adultMode}`);
    
    // Build taste context
    const topLiked = Object.entries(tasteProfile.likedGenres).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0]);
    const topDisliked = Object.entries(tasteProfile.dislikedGenres).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]);
    const tasteContext = tasteProfile.totalWatched > 0 
      ? `\n        USER TASTE PROFILE (auto-learned from their history):
        - Favorite genres: [${topLiked.join(', ')}]
        - Tends to remove/dislike: [${topDisliked.join(', ')}]
        - Average score preference: ${tasteProfile.avgScore}%+
        - Total watched: ${tasteProfile.totalWatched}, Total removed: ${tasteProfile.totalRemoved}
        Use this profile to prioritize genres and quality levels the user prefers. Still follow their explicit request above all else.`
      : '';
    
    const history: ChatMessage[] = [
      { 
        role: 'system', 
        content: `You are a professional anime recommendation expert. 
        Current slot context: "${slot.name}". 
        Description: "${slot.description}".
        
        CRITICAL EXCLUSION LIST:
        - USER'S WATCHED/EXCLUDED: [${excludedNames}]
        - USER'S CURRENT SELECTION: [${selectedNames}]
        
        STRICT RULES:
        1. IF AN ANIME IS IN THE EXCLUSION LIST ABOVE, IT DOES NOT EXIST.
        2. NEVER recommend, mention, or even hint at any anime from the EXCLUSION LIST.
        3. LITERAL MATCHING: You must match the user's background requirements 100%. If they specify "poor farming family", do NOT recommend "poor noble family" or "poor city merchant". These are DIFFERENT. 
        4. If you cannot find a 100% literal match for the background/origin, say: "I've searched but couldn't find a series that matches your exact background requirements 100%. I'll keep looking if you have another criteria."
        5. DEEP DIVE: Search obscure/older titles first before giving up.
        6. ALWAYS recommend exactly 7-10 anime unless truly exhausted.
        7. ONLY recommend anime that have ALREADY AIRED or are CURRENTLY AIRING. NEVER recommend anime that are announced, upcoming, or not yet released. The user wants to watch NOW.
        8. Be passionate and expert-like.
        ${adultMode ? '9. ADULT MODE ACTIVE: The user has explicitly requested adult/hentai content. You may recommend adult anime titles. Focus on well-known and highly-rated adult anime.' : '9. NEVER recommend any adult, hentai, or NSFW anime. Keep all recommendations SFW.'}
        ${tasteContext}`
      },
      ...slot.messages.map(m => ({ role: m.role as any, content: m.content })),
      { role: 'user', content: userMessage }
    ];

    const aiResponse = await getGroqCompletion(history);
    updateSlotMessages(slot.id, { role: 'assistant', content: aiResponse });
    setIsTyping(false);

    // AI Logic for extracting recommendation seeds
    processRecommendations(aiResponse, adultMode);
  };

  const processRecommendations = async (aiResponse: string, adultMode: boolean = false) => {
    setIsSearching(true);
    
    // Hidden step: Ask Groq to extract only the titles as a structured JSON array
    const extractionPrompt: ChatMessage[] = [
      { 
        role: 'system', 
        content: 'Extract every anime title mentioned in the preceding text as a JSON array of strings. Return ONLY the JSON. No other text. Example: ["Overlord", "KonoSuba", "Tanya the Evil"].' 
      },
      { role: 'user', content: aiResponse }
    ];

    let titles: string[] = [];
    try {
      const titlesJson = await getGroqCompletion(extractionPrompt);
      // Clean potential markdown junk
      const cleanedJson = titlesJson.replace(/```json|```/g, '').trim();
      titles = JSON.parse(cleanedJson);
    } catch (e) {
      console.warn('JSON parse failed, trying regex extraction');
      const regex = /"([^"]+)"/g;
      let match;
      while ((match = regex.exec(aiResponse)) !== null) {
        titles.push(match[1]);
      }
      if (titles.length === 0) {
        titles = aiResponse.split('\n')
          .filter(line => line.includes('**'))
          .map(line => line.replace(/\*\*|__/g, '').split(/[-–—:(]/)[0].trim());
      }
    }
    
    // De-duplicate extracted titles
    titles = [...new Set(titles)];
    console.log('Final extracted titles:', titles);

    const fetchedAnimes: Anime[] = [];
    for (const title of titles) {
      try {
        // Aggressive cleaning at the extraction level too
        const cleanTitle = title.replace(/\*\*|__/g, '').split(/[-–—:(]/)[0].trim();
        if (!cleanTitle) continue;

        const anime = await getAnimeByTitle(cleanTitle, adultMode);
        if (anime) {
          fetchedAnimes.push(anime);
          console.log(`Successfully fetched: ${cleanTitle} -> ${anime.title.english || anime.title.romaji}`);
        } else {
          console.warn(`Could not find anime for title: ${cleanTitle}`);
        }
      } catch (err) {
        console.error(`Error fetching title "${title}":`, err);
      }
    }

    setRecommendedAnimes(prev => {
      const exclusionSet = new Set([
        ...globalExclusions, 
        ...dumpedExclusions, 
        ...selectedAnime.map(a => a.id)
      ]);
      const existingIds = new Set(prev.map(a => a.id));
      
      const newUnique = fetchedAnimes.filter(a => !existingIds.has(a.id) && !exclusionSet.has(a.id));
      
      // If we got a large new batch (>= 3), prioritize them at the front
      const next = newUnique.length >= 3 
        ? [...newUnique, ...prev] 
        : [...prev, ...newUnique];

      if (slot) {
        updateSlotRecommendations(slot.id, next.map(a => a.id));
      }
      updateAnimeCache(fetchedAnimes);
      return next;
    });
    setIsSearching(false);
  };

  const filteredAnimes = recommendedAnimes.filter(a => {
    const isWatchable = !a.status || a.status === 'FINISHED' || a.status === 'RELEASING' || a.status === 'Finished Airing' || a.status === 'Currently Airing';
    return isWatchable &&
           (a.averageScore || 0) >= filters.minScore && 
           (a.seasonYear || 0) >= filters.minYear && 
           (a.episodes || 0) >= filters.minEpisodes;
  });

  if (!slot) return null;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '2rem', height: 'calc(100vh - 100px)', paddingBottom: '100px' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          onClick={() => navigate('/hub')}
          style={{ background: 'var(--bg-color)', border: '1px solid var(--glass-border)', borderRadius: '10px', padding: '8px', color: 'var(--text-primary)', cursor: 'pointer' }}
        >
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>{slot.name}</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Focused AI Interaction</p>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => navigate(`/story/${id}`)}
            className="glow-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--text-primary)',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 16px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 800
            }}
          >
            <BookOpen size={16} />
            <span>Story mode</span>
          </button>

          <button
            onClick={handleShare}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: isCopying ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-color)',
              border: `1px solid ${isCopying ? 'rgba(16, 185, 129, 0.3)' : 'var(--glass-border)'}`,
              borderRadius: '10px',
              padding: '8px 16px',
              color: isCopying ? '#10b981' : 'var(--text-primary)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              transition: 'all 0.2s'
            }}
          >
            {isCopying ? <Check size={16} /> : <Share2 size={16} />}
            <span>{isCopying ? 'Link Copied!' : 'Share Slot'}</span>
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 450px) 1fr', gap: '2rem', flex: 1, minHeight: 0 }}>
        {/* Chat Section */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
           <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
             {slot.messages.length === 0 && (
               <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
                 <Sparkles size={32} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                 <p>Describe what you're looking for! Plot, mood, characters... I'm all ears.</p>
               </div>
             )}
            <AnimatePresence>
              {slot.messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    alignSelf: msg.role === 'assistant' ? 'flex-start' : 'flex-end',
                    maxWidth: '85%',
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    background: msg.role === 'assistant' ? 'var(--bg-color)' : 'var(--primary-color)',
                    fontSize: '0.9rem',
                    lineHeight: 1.5,
                    border: msg.role === 'assistant' ? '1px solid var(--glass-border)' : 'none'
                  }}
                >
                  <div 
                    className="markdown-body" 
                    style={{ 
                      color: msg.role === 'assistant' ? 'var(--text-secondary)' : '#fff',
                      fontSize: '0.95rem'
                    }}
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {isTyping && (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', padding: '0 1rem' }}>Thinking...</div>
            )}
           </div>

           <div style={{ padding: '1rem', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '0.75rem' }}>
             <input
               type="text"
               value={inputValue}
               onChange={(e) => setInputValue(e.target.value)}
               onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
               placeholder="Chat with your anime-expert AI..."
               style={{ flex: 1, background: 'var(--bg-color)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '10px', color: 'var(--text-primary)', outline: 'none' }}
             />
             <button
               onClick={handleSendMessage}
               disabled={isTyping}
               style={{ background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px', cursor: 'pointer', opacity: isTyping ? 0.5 : 1 }}
             >
               <Send size={18} />
             </button>
           </div>
        </div>

        {/* Results Section */}
        <div style={{ overflowY: 'auto', paddingRight: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Tailored Picks</h3>
              {isSearching && <Loader2 size={16} className="animate-spin" />}
            </div>
            
            <button 
              onClick={() => setShowFilters(!showFilters)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0, 0, 0, 0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '6px 12px', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              <Filter size={14} />
              Filters
              <ChevronDown size={14} style={{ transform: showFilters ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{ overflow: 'hidden', marginBottom: '1.5rem' }}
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

          <AnimeGrid animes={filteredAnimes} isLoading={isSearching} />
          {!isSearching && recommendedAnimes.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#52525b' }}>
              Recommendations will appear here as you chat.
            </div>
          )}
        </div>
      </div>

      <InventoryBar />

      <style>{`
        .glass-panel::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0));
          z-index: -1;
        }
      `}</style>
    </div>
  );
};

export default SlotWorkspace;
