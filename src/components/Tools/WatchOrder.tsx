import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ListOrdered, Search, Loader2, Sparkles, Clock, Calendar, CheckCircle2 } from 'lucide-react';
import { getGroqCompletion } from '../../services/GroqService';

const WatchOrder: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setResult(null);

    const prompt = [
      {
        role: 'system' as const,
        content: `You are an expert anime chronologist. When given a series name, provide the optimal watch order. 
        Format your response in a clean, structured way using Markdown. 
        Include:
        1. Recommended Order (Release or Chronological)
        2. A simple numbered list of Titles (TV, Movies, OVAs)
        3. Brief notes on why this order is best.
        Keep it concise and readable.`
      },
      { role: 'user' as const, content: `What is the best watch order for the "${query}" franchise?` }
    ];

    try {
      const response = await getGroqCompletion(prompt);
      setResult(response);
    } catch (e) {
      console.error('Watch order error:', e);
      setResult('Failed to generate watch order. Please try a different series.');
    }
    setIsLoading(false);
  };

  return (
    <div style={{ width: '100%', maxWidth: '850px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <header style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ background: '#10b981', borderRadius: '14px', padding: '0.75rem' }}>
            <ListOrdered size={32} color="#fff" />
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            Series <span style={{ color: '#10b981' }}>Order</span> Helper
          </h2>
        </div>
        <p style={{ color: '#a1a1aa', fontSize: '1.1rem' }}>
          Confused about Fate, Monogatari, or Gundam? Let AI guide your timeline.
        </p>
      </header>

      <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={20} style={{ position: 'absolute', left: '1.25rem', color: '#71717a' }} />
          <input
            type="text"
            placeholder="Type a complex franchise (e.g., Fate Series, Monogatari, Toaru)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            style={{
              width: '100%',
              background: 'rgba(0, 0, 0, 0.04)',
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: '16px',
              padding: '1.25rem 3.5rem',
              color: 'var(--text-primary)',
              fontSize: '1.05rem',
              outline: 'none'
            }}
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !query.trim()}
            style={{
              position: 'absolute',
              right: '0.75rem',
              background: 'var(--primary-color)',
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
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            Analyze
          </button>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                background: 'rgba(0, 0, 0, 0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: '16px',
                padding: '2rem',
                color: 'var(--text-primary)',
                lineHeight: '1.8',
                fontSize: '1.05rem',
                whiteSpace: 'pre-wrap'
              }}
            >
              {result}
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginTop: '1rem' }}>
          {[
            { icon: Clock, text: 'Chronological vs Release' },
            { icon: Calendar, text: 'Includes Movies & OVAs' },
            { icon: CheckCircle2, text: 'Recommended for Newcomers' }
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#71717a', fontSize: '0.85rem' }}>
              <item.icon size={16} color="#10b981" />
              {item.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WatchOrder;
