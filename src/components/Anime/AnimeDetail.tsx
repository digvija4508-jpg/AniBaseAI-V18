import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Play, ExternalLink, Calendar, Tv } from 'lucide-react';
import { getAnimeById } from '../../services/AnilistService';
import { useRecommendations } from '../../hooks/useRecommendations';
import type { Anime } from '../../types/anime';

const AnimeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { cachedAnimes } = useRecommendations();
  const [anime, setAnime] = useState<Anime | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchDetails(parseInt(id));
    }
  }, [id]);

  const fetchDetails = async (animeId: number) => {
    setIsLoading(true);
    
    // 1. Check global cache first (instant)
    if (cachedAnimes[animeId]) {
      setAnime(cachedAnimes[animeId]);
      setIsLoading(false);
      return;
    }

    // 2. Try AniList API
    let data = await getAnimeById(animeId);
    if (data) {
      setAnime(data);
      setIsLoading(false);
      return;
    }

    // 3. Fallback: Try Jikan by MAL ID (for anime fetched via Jikan originally)
    try {
      const resp = await fetch(`https://api.jikan.moe/v4/anime/${animeId}`);
      const json = await resp.json();
      if (json.data) {
        const mal = json.data;
        setAnime({
          id: mal.mal_id,
          title: {
            romaji: mal.title,
            english: mal.title_english || mal.title,
            native: mal.title_japanese || mal.title
          },
          description: mal.synopsis || 'No description available.',
          coverImage: {
            large: mal.images?.jpg?.large_image_url || mal.images?.jpg?.image_url || '',
            medium: mal.images?.jpg?.image_url || '',
            color: '#3b82f6'
          },
          bannerImage: mal.images?.jpg?.large_image_url || '',
          genres: mal.genres?.map((g: any) => g.name) || [],
          averageScore: (mal.score || 0) * 10,
          episodes: mal.episodes || 0,
          status: mal.status || 'Unknown',
          seasonYear: mal.year || 0,
          trailer: mal.trailer?.youtube_id ? { id: mal.trailer.youtube_id, site: 'youtube' } : undefined,
          externalLinks: mal.streaming?.map((s: any) => ({ url: s.url, site: s.name, icon: '' })) || []
        });
        setIsLoading(false);
        return;
      }
    } catch (e) {
      console.warn('Jikan fallback also failed for ID:', animeId);
    }

    setAnime(null);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="animate-spin" style={{ width: '40px', height: '40px', border: '4px solid var(--primary-color)', borderTopColor: 'transparent', borderRadius: '50%' }} />
      </div>
    );
  }

  if (!anime) {
    return (
      <div style={{ textAlign: 'center', padding: '10vh' }}>
        <h2>Anime not found</h2>
        <button onClick={() => navigate(-1)} style={{ marginTop: '1rem', color: 'var(--primary-color)', cursor: 'pointer', background: 'none', border: 'none' }}>Go Back</button>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ minHeight: '100vh', paddingBottom: '4rem' }}
    >
      {/* Banner Section */}
      <div style={{ position: 'relative', height: '400px', width: '100%', overflow: 'hidden' }}>
        <div 
          style={{ 
            position: 'absolute', 
            inset: 0, 
            backgroundImage: `url(${anime.bannerImage || anime.coverImage.large})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'brightness(0.4) blur(2px)'
          }} 
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, var(--bg-color))' }} />
        
        <div style={{ position: 'absolute', top: '2rem', left: '2rem', zIndex: 10 }}>
          <button 
            onClick={() => navigate(-1)}
            style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(10px)', border: '1px solid var(--glass-border)', borderRadius: '50%', padding: '12px', color: 'var(--text-primary)', cursor: 'pointer' }}
          >
            <ArrowLeft size={24} />
          </button>
        </div>

        <div style={{ position: 'absolute', bottom: '0', left: '2rem', right: '2rem', display: 'flex', gap: '2rem', alignItems: 'flex-end', paddingBottom: '2rem' }}>
          <motion.img 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            src={anime.coverImage.large} 
            alt={anime.title.english}
            style={{ width: '200px', borderRadius: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)', zIndex: 5 }}
          />
          <div style={{ flex: 1, paddingBottom: '1rem' }}>
            <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-primary)', textShadow: '0 2px 10px rgba(255,255,255,0.8)' }}>
              {anime.title.english || anime.title.romaji}
            </h1>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', fontSize: '1.1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ea580c' }}>
                <Star size={20} fill="#ea580c" />
                <span style={{ fontWeight: 700 }}>{anime.averageScore}%</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <Calendar size={18} />
                <span>{anime.seasonYear}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <Tv size={18} />
                <span>{anime.episodes} Episodes</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div style={{ maxWidth: '1200px', margin: '3rem auto', padding: '0 2rem', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '4rem' }}>
        
        {/* Left Column: Info & Trailer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          <section>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Synopsis</h2>
            <div 
              style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.1rem' }}
              dangerouslySetInnerHTML={{ __html: anime.description }} 
            />
          </section>

          {anime.trailer && anime.trailer.site === 'youtube' && (
            <section>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Trailer</h2>
              <div style={{ position: 'relative', width: '100%', paddingBottom: '56.25%', borderRadius: '20px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                <iframe
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                  src={`https://www.youtube.com/embed/${anime.trailer.id}`}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Details & Watch */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Genres</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {anime.genres.map(genre => (
                    <span key={genre} style={{ padding: '4px 12px', background: 'var(--primary-glow)', color: 'var(--primary-color)', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                      {genre}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Status</p>
                <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{anime.status}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Native Title</p>
                <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{anime.title.native}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px', border: '1px solid var(--primary-glow)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
              <Play size={20} fill="var(--primary-color)" stroke="none" />
              Where to Watch
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {anime.externalLinks && anime.externalLinks.length > 0 ? (
                anime.externalLinks.map(link => (
                  <a 
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      padding: '12px 16px', 
                      background: 'var(--bg-color)', 
                      border: '1px solid var(--glass-border)',
                      borderRadius: '12px',
                      color: 'var(--text-primary)',
                      textDecoration: 'none',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.background = 'var(--primary-glow)')}
                    onMouseOut={(e) => (e.currentTarget.style.background = 'var(--bg-color)')}
                  >
                    <span style={{ fontWeight: 500 }}>{link.site}</span>
                    <ExternalLink size={16} color="var(--text-muted)" />
                  </a>
                ))
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Searching for official streams...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AnimeDetail;
