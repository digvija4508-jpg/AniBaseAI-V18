import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRecommendations } from '../../hooks/useRecommendations';
import { X } from 'lucide-react';

const InventoryBar: React.FC = () => {
  const { selectedAnime, toggleSelectAnime } = useRecommendations();

  if (selectedAnime.length === 0) return null;

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        padding: '10px 20px',
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(12px)',
        border: '1px solid var(--glass-border)',
        borderRadius: '24px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        width: 'auto',
        maxWidth: '90vw',
        overflow: 'hidden'
      }}
    >
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        paddingRight: '12px',
        overflowX: 'auto',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none'
      }}>
        <AnimatePresence>
          {selectedAnime.map(anime => (
            <motion.div
              key={anime.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              layout
              style={{
                position: 'relative',
                flexShrink: 0,
                width: '60px',
                height: '85px',
                borderRadius: '8px',
                overflow: 'hidden',
                border: '2px solid rgba(59, 130, 246, 0.3)',
                cursor: 'pointer'
              }}
              title={anime.title}
              onClick={() => toggleSelectAnime(anime)}
            >
              <img src={anime.coverImage} alt={anime.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{
                position: 'absolute',
                top: '2px',
                right: '2px',
                background: 'rgba(239, 68, 68, 0.8)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px'
              }}>
                <X size={10} color="white" />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div style={{ 
        borderLeft: '1px solid rgba(255,255,255,0.1)', 
        paddingLeft: '15px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary-color)' }}>{selectedAnime.length}</span>
        <span style={{ fontSize: '0.65rem', color: '#a1a1aa', whiteSpace: 'nowrap' }}>Selected</span>
      </div>
    </motion.div>
  );
};

export default InventoryBar;
