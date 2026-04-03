import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Import, Loader2, CheckCircle2, AlertCircle, X, ShieldCheck } from 'lucide-react';
import { request, gql } from 'graphql-request';
import { useRecommendations } from '../../hooks/useRecommendations';

const ANILIST_URL = 'https://graphql.anilist.co';

const FETCH_USER_LISTS = gql`
  query ($userName: String) {
    MediaListCollection(userName: $userName, type: ANIME, status_in: [COMPLETED, DROPPED]) {
      lists {
        entries {
          media {
            id
            title { romaji english }
          }
        }
      }
    }
  }
`;

const ListImport: React.FC = () => {
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({ type: 'idle', message: '' });
  const { addToWatched } = useRecommendations();

  const handleImport = async () => {
    if (!userName.trim()) return;
    setIsLoading(true);
    setStatus({ type: 'idle', message: '' });

    try {
      const data: any = await request(ANILIST_URL, FETCH_USER_LISTS, { userName });
      const lists = data.MediaListCollection.lists;
      
      let count = 0;
      lists.forEach((list: any) => {
        list.entries.forEach((entry: any) => {
          const id = entry.media.id;
          const title = entry.media.title.english || entry.media.title.romaji;
          // Simple heuristic: if it's in a list, user definitely seen/interacted with it
          // Default placeholder for imports since we don't have images in the hash
          addToWatched(id, title, "https://images.unsplash.com/photo-1541562232579-512a21360020?auto=format&fit=crop&q=80&w=1000");
          count++;
        });
      });

      setStatus({ type: 'success', message: `Successfully imported ${count} anime from your AniList account!` });
    } catch (e: any) {
      console.error('Import error:', e);
      setStatus({ type: 'error', message: 'User not found or list is private. Please check your username.' });
    }
    setIsLoading(false);
  };

  return (
    <div style={{ width: '100%', maxWidth: '850px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <header style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ background: '#f43f5e', borderRadius: '14px', padding: '0.75rem' }}>
            <Import size={32} color="#fff" />
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            List <span style={{ color: '#f43f5e' }}>Importer</span>
          </h2>
        </div>
        <p style={{ color: '#a1a1aa', fontSize: '1.1rem' }}>
          Sync your AniList library to avoid recommendations you've already seen.
        </p>
      </header>

      <div className="glass-panel" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(244, 63, 94, 0.05)', border: '1px solid rgba(244, 63, 94, 0.15)', borderRadius: '12px' }}>
          <ShieldCheck size={24} color="#f43f5e" />
          <p style={{ fontSize: '0.9rem', color: '#e11d48', lineHeight: '1.5' }}>
            We only fetch <strong>Public lists</strong>. No password required. Your data is stored locally in your browser.
          </p>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Your AniList Username..."
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            style={{
              width: '100%',
              background: 'rgba(0, 0, 0, 0.04)',
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: '16px',
              padding: '1.25rem 1.5rem',
              paddingRight: '120px',
              color: 'var(--text-primary)',
              fontSize: '1.05rem',
              outline: 'none'
            }}
          />
          <button
            onClick={handleImport}
            disabled={isLoading || !userName.trim()}
            style={{
              position: 'absolute',
              right: '0.75rem',
              background: '#f43f5e',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 16px',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <span>Fetch List</span>}
          </button>
        </div>

        <AnimatePresence>
          {status.type !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '1rem 1.5rem',
                borderRadius: '12px',
                background: status.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                border: `1px solid ${status.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                color: status.type === 'success' ? '#10b981' : '#ef4444'
              }}
            >
              {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <span style={{ fontSize: '0.95rem', flex: 1 }}>{status.message}</span>
              <button 
                onClick={() => setStatus({ type: 'idle', message: '' })}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem', color: '#52525b' }}>
          <p>• Only imports <strong>Completed</strong> and <strong>Dropped</strong> statuses.</p>
          <p>• IDs are added to your Management Center's global exclusion list.</p>
          <p>• AI will never suggest these titles again.</p>
        </div>
      </div>
    </div>
  );
};

export default ListImport;
