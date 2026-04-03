import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useRecommendations } from '../../hooks/useRecommendations';
import { getAnimeById } from '../../services/AnilistService';
import type { Anime } from '../../types/anime';
import { ArrowLeft, Sparkles, Layers, Play } from 'lucide-react';

const CinematicStory: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { slots, cachedAnimes, updateAnimeCache } = useRecommendations();
    const slot = slots.find((s: any) => s.id === id);
    const [animes, setAnimes] = useState<Anime[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!slot) {
            navigate('/');
            return;
        }

        const fetchFullData = async () => {
            const missingIds = slot.recommendations.filter((rid: number) => !cachedAnimes[rid]);
            const existing = slot.recommendations
                .map((rid: number) => cachedAnimes[rid])
                .filter((a: any): a is Anime => !!a);
            
            if (missingIds.length > 0) {
                const fetchedResults = await Promise.all(missingIds.map((rid: number) => getAnimeById(rid)));
                const fetched = fetchedResults.filter((a: any): a is Anime => !!a);
                updateAnimeCache(fetched);
                setAnimes([...existing, ...fetched]);
            } else {
                setAnimes(existing);
            }
            setLoading(false);
        };

        fetchFullData();
    }, [id, slot, cachedAnimes]);

    if (loading) {
        return (
            <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000' }}>
                <motion.div 
                    animate={{ rotate: 360 }} 
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                    <Sparkles size={40} color="var(--primary-color)" />
                </motion.div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: '#050505', color: 'white', paddingBottom: '10rem' }}>
            {/* Global Progress Bar */}
            <motion.div 
                style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '4px', background: 'var(--hyper-gradient)', zIndex: 100, originX: 0 }}
                animate={{ scaleX: 1 }}
            />

            {/* Back Button */}
            <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => navigate(`/slot/${id}`)}
                style={{ position: 'fixed', top: '2rem', left: '2rem', zIndex: 50, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '12px 20px', borderRadius: '16px', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 700 }}
            >
                <ArrowLeft size={18} /> Exit Story Mode
            </motion.button>

            {/* Magazine Header */}
            <header style={{ height: '70vh', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                    <img 
                        src={animes[0]?.bannerImage || animes[0]?.coverImage.large} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} 
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #050505, transparent 80%), linear-gradient(to right, rgba(0,0,0,0.8), transparent)' }} />
                </div>
                
                <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 10%' }}>
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--primary-color)', marginBottom: '1.5rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '4px', fontSize: '0.9rem' }}
                    >
                        <Layers size={18} /> FEATURED RECOMMENDATION SESSION
                    </motion.div>
                    <motion.h1 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-gradient"
                        style={{ fontSize: '6.5rem', fontWeight: 950, lineHeight: 0.9, marginBottom: '2rem', maxWidth: '1000px', letterSpacing: '-0.04em' }}
                    >
                        {slot?.name}
                    </motion.h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: 600 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Sparkles size={18} /> AI Curated for You</span>
                        <span>•</span>
                        <span>March 2026 Edition</span>
                    </div>
                </div>
            </header>

            {/* Listicle Content */}
            <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '6rem 2rem' }}>
                {animes.map((anime, index) => (
                    <motion.article 
                        key={anime.id}
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true, margin: '-100px' }}
                        transition={{ duration: 1 }}
                        style={{ marginBottom: '15rem' }}
                    >
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(400px, 1fr) 400px', gap: '5rem', alignItems: 'start' }}>
                            {/* Main Article Side */}
                            <div>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.5rem', marginBottom: '3rem' }}>
                                    <span style={{ fontSize: '6rem', fontWeight: 900, color: 'var(--primary-color)', opacity: 0.3, lineHeight: 1 }}>0{index + 1}</span>
                                    <h2 style={{ fontSize: '4.5rem', fontWeight: 900, marginBottom: '0.5rem', lineHeight: 1, letterSpacing: '-0.03em' }}>{anime.title.english || anime.title.romaji}</h2>
                                </div>

                                <div style={{ position: 'relative', height: '600px', borderRadius: '40px', overflow: 'hidden', marginBottom: '4rem', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}>
                                    <img src={anime.bannerImage || anime.coverImage.large} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <div style={{ position: 'absolute', bottom: '2rem', left: '2rem', background: 'rgba(0,0,0,0.8)', padding: '1rem 2rem', borderRadius: '20px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                                        <div style={{ color: 'var(--primary-color)', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '4px' }}>Status</div>
                                        <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{anime.status}</div>
                                    </div>
                                </div>

                                <div className="markdown-body" style={{ fontSize: '1.4rem', lineHeight: 1.8, color: 'var(--text-secondary)', marginBottom: '4rem' }}>
                                    <p dangerouslySetInnerHTML={{ __html: anime.description || '' }} />
                                </div>

                                {/* The Verdict Box */}
                                <div style={{ background: 'rgba(59, 130, 246, 0.05)', padding: '3rem', borderRadius: '40px', border: '1px solid rgba(59, 130, 246, 0.2)', position: 'relative' }}>
                                    <div style={{ position: 'absolute', top: '-20px', left: '40px', background: 'var(--primary-color)', color: 'white', padding: '10px 24px', borderRadius: '12px', fontWeight: 950, fontSize: '0.9rem', boxShadow: '0 10px 20px rgba(59, 130, 246, 0.4)' }}>THE VERDICT</div>
                                    <h4 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        Why this is your Next Obsession
                                    </h4>
                                    <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                        Based on our neural mapping of your preferences, this series hits the perfect equilibrium of thematic depth and visual storytelling that matches the "{slot?.name}" criteria. It's a high-priority discovery that we've specially flagged for your list.
                                    </p>
                                </div>
                            </div>

                            {/* Sidebar Stats Side */}
                            <aside style={{ position: 'sticky', top: '8rem' }}>
                                <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '40px' }}>
                                    <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '2.5rem', textAlign: 'center' }}>At a Glance</h3>
                                    
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ color: '#fbbf24', fontSize: '3rem', fontWeight: 900, lineHeight: 1 }}>{anime.averageScore}%</div>
                                            <div style={{ color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.75rem', marginTop: '10px' }}>Neural Score</div>
                                        </div>

                                        <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)' }} />

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                            <div>
                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px' }}>Released</div>
                                                <div style={{ fontWeight: 700 }}>{anime.seasonYear}</div>
                                            </div>
                                            <div>
                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px' }}>Length</div>
                                                <div style={{ fontWeight: 700 }}>{anime.episodes || '??'} eps</div>
                                            </div>
                                        </div>

                                        <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)' }} />

                                        <div>
                                            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '1rem' }}>Tags</div>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                {anime.genres.map(g => (
                                                    <span key={g} style={{ background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: 800 }}>{g}</span>
                                                ))}
                                            </div>
                                        </div>

                                        <button 
                                            onClick={() => navigate(`/anime/${anime.id}`)}
                                            className="glow-btn"
                                            style={{ background: 'white', color: 'black', border: 'none', padding: '1.25rem', borderRadius: '18px', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginTop: '1rem' }}
                                        >
                                            <Play size={18} fill="black" /> VIEW DETAILS
                                        </button>
                                    </div>
                                </div>
                            </aside>
                        </div>
                    </motion.article>
                ))}
            </main>

            {/* Footer */}
            <footer style={{ padding: '10rem 2rem', textAlign: 'center', background: 'linear-gradient(to top, rgba(59, 130, 246, 0.05), transparent)' }}>
                <img src="/anime_key_art_mascot_1774882231155.png" style={{ height: '150px', marginBottom: '3rem', filter: 'drop-shadow(0 0 20px var(--primary-glow))' }} />
                <h3 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '1rem' }}>The Journey Continues.</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Curated by the AniBaseAI Collective.</p>
            </footer>
        </div>
    );
};

export default CinematicStory;
