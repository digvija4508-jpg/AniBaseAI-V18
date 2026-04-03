import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Brain, Search, Heart, Globe, CodeXml } from 'lucide-react';

const Landing: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: 'Neural Plot Decoding',
      desc: 'Our advanced models analyze character arcs, thematic depth, and emotional resonance to find your perfect match.',
      color: 'var(--accent-blue)',
      img: '/assets/illustrations/feature_brain.png'
    },
    {
      icon: Sparkles,
      title: 'Cognitive Taste Engine',
      desc: 'The platform organically evolves with your preferences, learning every subtle nuance of your aesthetic soul.',
      color: 'var(--accent-pink)',
      img: '/assets/illustrations/hero.png'
    },
    {
      icon: Search,
      title: 'Omniversal Search',
      desc: 'A boundary-less gateway connecting you to every masterpiece ever created across the anime multiverse.',
      color: 'var(--accent-mint)',
      img: '/assets/illustrations/feature_search.png'
    }
  ];

  return (
    <div style={{ 
      width: '100%', 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center',
      color: 'var(--text-primary)',
      background: 'var(--bg-color)',
      fontFamily: 'var(--font-family)',
      overflowX: 'hidden'
    }}>
      {/* Hero Section - V18.0 Centered Godly Layout */}
      <section style={{ 
        width: '100%',
        maxWidth: '1200px',
        minHeight: '90vh',
        padding: '8rem 2rem 4rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        justifyContent: 'center',
        position: 'relative'
      }}>
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
           style={{ zIndex: 10 }}
        >
          <span style={{ 
            padding: '0.6rem 1.2rem', 
            background: 'var(--accent-blue)', 
            color: '#fff', 
            borderRadius: '100px', 
            fontSize: '0.85rem', 
            fontWeight: 800, 
            letterSpacing: '2px', 
            textTransform: 'uppercase',
            marginBottom: '2.5rem',
            display: 'inline-block'
          }}>
            INTELLIGENCE UNIFIED
          </span>
          <h1 style={{ 
            fontSize: 'min(7rem, 12vw)', 
            fontWeight: 900, 
            lineHeight: 0.85, 
            marginBottom: '2.5rem',
            letterSpacing: '-4px',
            color: 'var(--text-primary)'
          }}>
            ANI<span style={{ color: 'var(--text-secondary)' }}>base</span>AI
          </h1>
          <p style={{ 
            fontSize: '1.5rem', 
            color: 'var(--text-secondary)', 
            maxWidth: '750px', 
            margin: '0 auto 4rem',
            lineHeight: 1.5,
            fontWeight: 500
          }}>
            Step into a curated multiverse. Where neural intelligence meets your obsession. <br />
            Discover your next cinematic soulmate.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginBottom: '6rem' }}>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/hub')}
              style={{
                background: 'var(--text-primary)',
                color: '#fff',
                padding: '1.5rem 4rem',
                borderRadius: '60px',
                fontSize: '1.2rem',
                fontWeight: 900,
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                boxShadow: '0 20px 40px rgba(45, 27, 77, 0.2)'
              }}
            >
              Unlock the Universe <ArrowRight size={24} />
            </motion.button>
          </div>
        </motion.div>

        {/* Hero Decorative Illustration Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1 }}
          style={{
            width: '100%',
            maxWidth: '1100px',
            height: '600px',
            position: 'relative',
            borderRadius: '60px',
            overflow: 'hidden',
            boxShadow: '0 50px 120px -20px rgba(45, 27, 77, 0.12)',
            background: 'var(--bg-color)'
          }}
        >
          <img 
            src="/assets/illustrations/hero.png" 
            alt="AniBaseAI Cinematic Universe" 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
          />
        </motion.div>
      </section>

      {/* Features Showcase Section */}
      <section style={{ 
        width: '100%', 
        padding: '12rem 2rem 15rem', 
        background: 'var(--bg-color)',
        borderRadius: '120px 120px 0 0',
        marginTop: '-60px',
        zIndex: 20,
        position: 'relative'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '10rem' }}>
            <h2 style={{ fontSize: '5rem', fontWeight: 900, marginBottom: '2rem', letterSpacing: '-3px' }}>
              The Visual <span style={{ color: 'var(--accent-pink)' }}>Universe</span>
            </h2>
            <p style={{ fontSize: '1.5rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Immersing you in high-fidelity anime aesthetics.
            </p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', 
            gap: '5rem' 
          }}>
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -25 }}
                transition={{ duration: 0.6 }}
                style={{
                  background: 'var(--bg-color)',
                  padding: '5rem 4rem',
                  borderRadius: '80px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: '3rem',
                  border: '1px solid rgba(45, 27, 77, 0.04)',
                  boxShadow: '0 30px 60px -15px rgba(45, 27, 77, 0.03)'
                }}
              >
                <div style={{
                  width: '320px',
                  height: '320px',
                  borderRadius: '50px',
                  background: 'var(--bg-color)',
                  overflow: 'hidden',
                  padding: '2rem',
                  boxShadow: 'inset 0 0 40px rgba(0,0,0,0.02)'
                }}>
                  <img 
                    src={feature.img} 
                    alt={feature.title} 
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
                  />
                </div>
                <div>
                   <h3 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '1.5rem', letterSpacing: '-1px' }}>
                    {feature.title}
                   </h3>
                   <p style={{ 
                     color: 'var(--text-secondary)', 
                     lineHeight: 1.6, 
                     fontSize: '1.2rem',
                     fontWeight: 500
                   }}>
                    {feature.desc}
                   </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Global Expansion CTA */}
      <section style={{ 
        width: '100%', 
        padding: '15rem 2rem', 
        textAlign: 'center',
        background: 'var(--text-primary)',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 10 }}>
          <h2 style={{ fontSize: 'min(6rem, 10vw)', fontWeight: 900, marginBottom: '4rem', letterSpacing: '-4px', lineHeight: 0.95 }}>
            Ready to find <br /> your next obsession?
          </h2>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/hub')}
            style={{
              background: 'var(--accent-yellow)',
              color: 'var(--text-primary)',
              padding: '1.75rem 5rem',
              borderRadius: '70px',
              fontSize: '1.5rem',
              fontWeight: 900,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 25px 60px rgba(255, 209, 102, 0.3)'
            }}
          >
            Get Started 
          </motion.button>
        </div>
        
        {/* Abstract background elements */}
        <div style={{ 
          position: 'absolute', 
          top: '-10%', 
          right: '-5%', 
          width: '600px', 
          height: '600px', 
          background: 'var(--accent-blue)', 
          filter: 'blur(150px)', 
          opacity: 0.15,
          borderRadius: '50%'
        }} />
        <div style={{ 
          position: 'absolute', 
          bottom: '-10%', 
          left: '-5%', 
          width: '600px', 
          height: '600px', 
          background: 'var(--accent-pink)', 
          filter: 'blur(150px)', 
          opacity: 0.15,
          borderRadius: '50%'
        }} />
      </section>

      {/* Modern Footer */}
      <footer style={{ 
        width: '100%', 
        padding: '8rem 2rem', 
        background: 'var(--text-primary)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '5rem', marginBottom: '5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)' }}>
            <Globe size={22} />
            <span style={{ fontWeight: 700, letterSpacing: '1px' }}>ALIST NODE-01</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)' }}>
            <CodeXml size={22} />
            <span style={{ fontWeight: 700, letterSpacing: '1px' }}>AI-CORE UNIT</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)' }}>
            <Heart size={22} fill="rgba(255,255,255,0.1)" />
            <span style={{ fontWeight: 700, letterSpacing: '1px' }}>BUILT FOR OTAKU</span>
          </div>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '1rem', maxWidth: '700px', margin: '0 auto', lineHeight: 1.6, fontWeight: 500 }}>
          Designed with geometric precision by the AniBaseAI Collective. <br />
          Experience the pinnacle of anime discovery.
        </p>
      </footer>
    </div>
  );
};

export default Landing;
