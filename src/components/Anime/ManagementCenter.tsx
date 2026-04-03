import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRecommendations } from '../../hooks/useRecommendations';
import { Trash2, Eye, RotateCcw, CheckCircle, Star } from 'lucide-react';

const ManagementCenter: React.FC = () => {
  const { 
    globalExclusions, 
    dumpedExclusions, 
    exclusionMetadata, 
    selectedAnime, 
    removeFromExclusions, 
    toggleSelectAnime,
    addToWatched,
    addToDumped
  } = useRecommendations();

  const [activeTab, setActiveTab] = useState<'selected' | 'watched' | 'removed'>('selected');

  const renderGrid = (items: any[], type: 'selected' | 'watched' | 'removed') => {
    return (
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', 
        gap: '2rem',
        padding: '1rem 0'
      }}>
        <AnimatePresence>
          {items.map((item, index) => {
            const id = type === 'selected' ? item.id : item;
            const meta = type === 'selected' ? { title: item.title, coverImage: item.coverImage } : exclusionMetadata[id];
            
            if (!meta && type !== 'selected') return null;

            return (
              <motion.div
                key={id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.05 }}
                className="glass-panel"
                style={{ 
                  position: 'relative', 
                  height: '340px', 
                  borderRadius: '24px', 
                  overflow: 'hidden',
                  cursor: 'default'
                }}
              >
                <img 
                  src={meta.coverImage} 
                  alt={meta.title} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
                
                {/* Visual Overlay */}
                <div style={{ 
                  position: 'absolute', 
                  inset: 0, 
                  background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent 60%)',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end'
                }}>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white', marginBottom: '1rem', lineHeight: 1.2 }}>
                    {meta.title}
                  </h4>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {type === 'selected' ? (
                      <>
                        <button 
                          onClick={() => addToWatched(id, meta.title, meta.coverImage)}
                          className="glow-btn"
                          style={{ flex: 1, background: '#10b981', border: 'none', color: 'white', padding: '10px', borderRadius: '12px', cursor: 'pointer', display: 'flex', justifyContent: 'center' }}
                        >
                          <CheckCircle size={18} />
                        </button>
                        <button 
                          onClick={() => addToDumped(id, meta.title, meta.coverImage)}
                          className="glow-btn"
                          style={{ flex: 1, background: '#ef4444', border: 'none', color: 'white', padding: '10px', borderRadius: '12px', cursor: 'pointer', display: 'flex', justifyContent: 'center' }}
                        >
                          <Trash2 size={18} />
                        </button>
                        <button 
                          onClick={() => toggleSelectAnime(item)}
                          className="glow-btn"
                          style={{ flex: 1, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '10px', borderRadius: '12px', cursor: 'pointer', display: 'flex', justifyContent: 'center' }}
                        >
                          <RotateCcw size={18} />
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => removeFromExclusions(id)}
                        className="glow-btn"
                        style={{ width: '100%', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '12px', borderRadius: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 700, fontSize: '0.9rem' }}
                      >
                        <RotateCcw size={16} /> RESTORE TO SEARCH
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', paddingBottom: '5rem' }}>
      <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h2 style={{ fontSize: '3.5rem', fontWeight: 950, marginBottom: '1rem' }}>Discovery <span className="text-gradient">Control</span></h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>Manage your visual library and fine-tune your neural engine.</p>
      </header>

      <div className="tabs-container" style={{ justifyContent: 'center', marginBottom: '3rem', gap: '1.5rem' }}>
        <button className={`tab ${activeTab === 'selected' ? 'active' : ''}`} onClick={() => setActiveTab('selected')} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 24px', fontSize: '1rem', fontWeight: 700 }}>
          <Star size={20} /> Selection ({selectedAnime.length})
        </button>
        <button className={`tab ${activeTab === 'watched' ? 'active' : ''}`} onClick={() => setActiveTab('watched')} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 24px', fontSize: '1rem', fontWeight: 700 }}>
          <Eye size={20} /> Watched ({globalExclusions.length})
        </button>
        <button className={`tab ${activeTab === 'removed' ? 'active' : ''}`} onClick={() => setActiveTab('removed')} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 24px', fontSize: '1rem', fontWeight: 700 }}>
          <Trash2 size={20} /> Removed ({dumpedExclusions.length})
        </button>
      </div>

      <div style={{ minHeight: '600px' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {activeTab === 'selected' && renderGrid(selectedAnime, 'selected')}
            {activeTab === 'watched' && renderGrid(globalExclusions, 'watched')}
            {activeTab === 'removed' && renderGrid(dumpedExclusions, 'removed')}

            {((activeTab === 'selected' && selectedAnime.length === 0) || 
              (activeTab === 'watched' && globalExclusions.length === 0) || 
              (activeTab === 'removed' && dumpedExclusions.length === 0)) && (
              <div style={{ textAlign: 'center', padding: '10rem 2rem' }} className="glass-panel">
                <div style={{ opacity: 0.2, marginBottom: '2rem' }}>
                  <RotateCcw size={80} style={{ margin: '0 auto' }} />
                </div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>The archives are empty.</h3>
                <p style={{ color: 'var(--text-secondary)' }}>You haven't filtered or selected any masterpieces in this category.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ManagementCenter;
