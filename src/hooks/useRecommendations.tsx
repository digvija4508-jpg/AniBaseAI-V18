import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Anime } from '../types/anime';

export interface SelectedAnime {
  id: number;
  title: string;
  coverImage: string;
}

export interface TasteProfile {
  likedGenres: Record<string, number>;    // genre -> count (positive signals)
  dislikedGenres: Record<string, number>; // genre -> count (negative signals)
  avgScore: number;
  totalWatched: number;
  totalRemoved: number;
}

export interface AnimeSlot {
  id: string;
  name: string;
  description: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  recommendations: number[]; // AniList IDs
}

interface RecommendationContextType {
  slots: AnimeSlot[];
  globalExclusions: number[]; // Watched IDs
  dumpedExclusions: number[]; // Dumped IDs
  exclusionMetadata: Record<number, { title: string; coverImage: string }>;
  selectedAnime: SelectedAnime[];
  createSlot: (name: string, description: string) => string;
  deleteSlot: (slotId: string) => void;
  updateSlotMessages: (slotId: string, message: { role: 'user' | 'assistant'; content: string }) => void;
  updateSlotRecommendations: (slotId: string, animeIds: number[]) => void;
  addToWatched: (animeId: number, title: string, image: string) => void;
  addToDumped: (animeId: number, title: string, image: string) => void;
  removeFromExclusions: (animeId: number) => void;
  toggleSelectAnime: (anime: SelectedAnime) => void;
  cachedAnimes: Record<number, Anime>;
  updateAnimeCache: (animes: Anime[]) => void;
  tasteProfile: TasteProfile;
  secretMode: boolean;
  toggleSecretMode: () => void;
}

const RecommendationContext = createContext<RecommendationContextType | undefined>(undefined);

export const RecommendationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [slots, setSlots] = useState<AnimeSlot[]>(() => {
    const saved = localStorage.getItem('anireco_slots');
    return saved ? JSON.parse(saved) : [];
  });

  const [globalExclusions, setGlobalExclusions] = useState<number[]>(() => {
    const saved = localStorage.getItem('anireco_exclusions');
    return saved ? JSON.parse(saved) : [];
  });

  const [dumpedExclusions, setDumpedExclusions] = useState<number[]>(() => {
    const saved = localStorage.getItem('anireco_dumped');
    return saved ? JSON.parse(saved) : [];
  });

  const [exclusionMetadata, setExclusionMetadata] = useState<Record<number, { title: string; coverImage: string }>>(() => {
    const saved = localStorage.getItem('anireco_exclusion_metadata');
    if (saved) return JSON.parse(saved);
    // Backward compatibility: try to migrate from old exclusion_titles
    const oldTitles = localStorage.getItem('anireco_exclusion_titles');
    if (oldTitles) {
        const titles = JSON.parse(oldTitles);
        const migrated: Record<number, { title: string; coverImage: string }> = {};
        Object.keys(titles).forEach((id: any) => {
            migrated[parseInt(id)] = { title: titles[id], coverImage: 'https://images.unsplash.com/photo-1541562232579-512a21360020?auto=format&fit=crop&q=80&w=1000' };
        });
        return migrated;
    }
    return {};
  });

  const [selectedAnime, setSelectedAnime] = useState<SelectedAnime[]>(() => {
    const saved = localStorage.getItem('anireco_selected');
    return saved ? JSON.parse(saved) : [];
  });

  const [cachedAnimes, setCachedAnimes] = useState<Record<number, Anime>>(() => {
    const saved = localStorage.getItem('anireco_anime_cache');
    return saved ? JSON.parse(saved) : {};
  });

  const [tasteProfile, setTasteProfile] = useState<TasteProfile>(() => {
    const saved = localStorage.getItem('anireco_taste_profile');
    return saved ? JSON.parse(saved) : { likedGenres: {}, dislikedGenres: {}, avgScore: 0, totalWatched: 0, totalRemoved: 0 };
  });

  const [secretMode, setSecretMode] = useState<boolean>(() => {
    return localStorage.getItem('anireco_secret_mode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('anireco_slots', JSON.stringify(slots));
    localStorage.setItem('anireco_exclusions', JSON.stringify(globalExclusions));
    localStorage.setItem('anireco_dumped', JSON.stringify(dumpedExclusions));
    localStorage.setItem('anireco_exclusion_metadata', JSON.stringify(exclusionMetadata));
    localStorage.setItem('anireco_selected', JSON.stringify(selectedAnime));
    localStorage.setItem('anireco_anime_cache', JSON.stringify(cachedAnimes));
    localStorage.setItem('anireco_taste_profile', JSON.stringify(tasteProfile));
    localStorage.setItem('anireco_secret_mode', secretMode.toString());
  }, [slots, globalExclusions, dumpedExclusions, exclusionMetadata, selectedAnime, cachedAnimes, tasteProfile, secretMode]);

  const toggleSecretMode = () => setSecretMode(prev => !prev);

  const createSlot = (name: string, description: string) => {
    const newSlot: AnimeSlot = {
      id: Date.now().toString(),
      name,
      description,
      messages: [],
      recommendations: []
    };
    setSlots(prev => [...prev, newSlot]);
    return newSlot.id;
  };

  const deleteSlot = (slotId: string) => {
    setSlots(prev => prev.filter(s => s.id !== slotId));
  };

  const updateSlotMessages = (slotId: string, message: { role: 'user' | 'assistant'; content: string }) => {
    setSlots(prev => prev.map(s => s.id === slotId ? { ...s, messages: [...s.messages, message] } : s));
  };

  const updateSlotRecommendations = (slotId: string, animeIds: number[]) => {
    setSlots(prev => prev.map(s => s.id === slotId ? { ...s, recommendations: animeIds } : s));
  };

  const addToWatched = (animeId: number, title: string, image: string) => {
    setGlobalExclusions(prev => [...new Set([...prev, animeId])]);
    setExclusionMetadata(prev => ({ ...prev, [animeId]: { title, coverImage: image } }));
    setSelectedAnime(prev => prev.filter(a => a.id !== animeId));
    // Positive taste signal
    const anime = cachedAnimes[animeId];
    if (anime) {
      setTasteProfile(prev => {
        const liked = { ...prev.likedGenres };
        (anime.genres || []).forEach(g => { liked[g] = (liked[g] || 0) + 1; });
        const newTotal = prev.totalWatched + 1;
        const newAvg = anime.averageScore ? ((prev.avgScore * prev.totalWatched + anime.averageScore) / newTotal) : prev.avgScore;
        return { ...prev, likedGenres: liked, totalWatched: newTotal, avgScore: Math.round(newAvg) };
      });
    }
  };

  const addToDumped = (animeId: number, title: string, image: string) => {
    setDumpedExclusions(prev => [...new Set([...prev, animeId])]);
    setExclusionMetadata(prev => ({ ...prev, [animeId]: { title, coverImage: image } }));
    setSelectedAnime(prev => prev.filter(a => a.id !== animeId));
    // Negative taste signal
    const anime = cachedAnimes[animeId];
    if (anime) {
      setTasteProfile(prev => {
        const disliked = { ...prev.dislikedGenres };
        (anime.genres || []).forEach(g => { disliked[g] = (disliked[g] || 0) + 1; });
        return { ...prev, dislikedGenres: disliked, totalRemoved: prev.totalRemoved + 1 };
      });
    }
  };

  const removeFromExclusions = (animeId: number) => {
    setGlobalExclusions(prev => prev.filter(id => id !== animeId));
    setDumpedExclusions(prev => prev.filter(id => id !== animeId));
    // We keep title in exclusionTitles just in case, or we could remove it.
  };

  const toggleSelectAnime = (anime: SelectedAnime) => {
    setSelectedAnime(prev => {
      const exists = prev.find(a => a.id === anime.id);
      if (exists) return prev.filter(a => a.id !== anime.id);
      return [...prev, anime];
    });
  };

  const updateAnimeCache = (animes: Anime[]) => {
    setCachedAnimes(prev => {
      const next = { ...prev };
      animes.forEach(a => {
        next[a.id] = a;
      });
      return next;
    });
  };

  return (
    <RecommendationContext.Provider value={{
      slots,
      globalExclusions,
      dumpedExclusions,
      exclusionMetadata,
      selectedAnime,
      createSlot,
      deleteSlot,
      updateSlotMessages,
      updateSlotRecommendations,
      addToWatched,
      addToDumped,
      removeFromExclusions,
      toggleSelectAnime,
      cachedAnimes,
      updateAnimeCache,
      tasteProfile,
      secretMode,
      toggleSecretMode
    }}>
      {children}
    </RecommendationContext.Provider>
  );
};

export const useRecommendations = () => {
  const context = useContext(RecommendationContext);
  if (!context) throw new Error('useRecommendations must be used within a RecommendationProvider');
  return context;
};
