import React from 'react';
import { useRecommendations } from '../../hooks/useRecommendations';
import { Trash2, CheckCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Library: React.FC = () => {
  const { globalExclusions, exclusionMetadata, removeFromExclusions } = useRecommendations();

  return (
    <div style={{ width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Your Anime Vault</h2>
        <p style={{ color: '#a1a1aa' }}>Anime you've watched or decided to skip. These are hidden from all recommendations.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        <AnimatePresence>
          {globalExclusions.map((id) => (
            <motion.div
              key={id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="glass-panel"
              style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', borderRadius: '50%', padding: '0.4rem' }}>
                  <Info size={16} />
                </div>
                <div>
                   <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{exclusionMetadata[id]?.title || `Anime #${id}`}</span>
                   <p style={{ fontSize: '0.75rem', color: '#52525b' }}>Permanently Excluded</p>
                </div>
              </div>
              <button
                onClick={() => removeFromExclusions(id)}
                style={{ padding: '8px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', cursor: 'pointer' }}
                title="Restore to Recommendations"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {globalExclusions.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem', color: '#52525b' }}>
            <p>Your library is currently empty. Start exploring to add anime here!</p>
          </div>
        )}
      </div>

      <div style={{ marginTop: '4rem', padding: '2rem', borderRadius: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px dashed rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <CheckCircle size={32} color="#10b981" />
        <div>
           <h4 style={{ fontWeight: 600, color: '#10b981' }}>Smart Sync Active</h4>
           <p style={{ fontSize: '0.9rem', color: '#a1a1aa' }}>All your "Watched" and "Dumped" marks are automatically synced across every recommendation slot for ultimate uniqueness.</p>
        </div>
      </div>
    </div>
  );
};

export default Library;
