import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRecommendations } from '../../hooks/useRecommendations';
import { Plus, MessageSquare, ArrowRight, X, Activity, Star, Zap } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import BackgroundSpline from '../Spline/BackgroundSpline';

const Dashboard: React.FC = () => {
  const { slots, createSlot, deleteSlot, updateSlotRecommendations } = useRecommendations();
  const [showNewSlotModal, setShowNewSlotModal] = useState(false);
  const [newSlotName, setNewSlotName] = useState('');
  const [newSlotDesc, setNewSlotDesc] = useState('');
  const [greeting, setGreeting] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const importData = params.get('import');
    
    if (importData) {
      try {
        const decoded = JSON.parse(atob(importData));
        const { n, r } = decoded;
        
        if (n && Array.isArray(r)) {
          const newId = createSlot(n, `Imported from shared link. Initial picks: ${r.length}`);
          updateSlotRecommendations(newId, r);
          
          // Clear the URL param
          window.history.replaceState({}, '', window.location.pathname);
          
          // Navigate to the new slot
          navigate(`/slot/${newId}`);
        }
      } catch (e) {
        console.error('Failed to import slot:', e);
      }
    }
  }, [location, createSlot, updateSlotRecommendations, navigate]);

  const handleCreateSlot = () => {
    if (!newSlotName.trim()) return;
    const id = createSlot(newSlotName, newSlotDesc);
    setNewSlotName('');
    setNewSlotDesc('');
    setShowNewSlotModal(false);
    navigate(`/slot/${id}`);
  };

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '3rem', position: 'relative' }}>
      <BackgroundSpline scene="https://prod.spline.design/7L9WioCWuWBbjZO3eWI0jdPb/scene.splinecode" opacity={0.5} />
      
      {/* Premium Greeting Banner */}
      <motion.section 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel" 
        style={{ 
          padding: '2.5rem', 
          display: 'flex', 
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between', 
          alignItems: 'center',
          gap: '2rem',
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1))',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          overflow: 'hidden'
        }}
      >
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', flex: 1 }}>
          <h1 style={{ fontSize: '2.8rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            {greeting}, <span style={{ color: 'var(--primary-color)' }}>Explorer</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', fontWeight: 500 }}>
            Ready to find your next favorite anime?
          </p>
        </div>

        <div style={{ display: 'flex', gap: '3rem', textAlign: 'center', background: 'var(--bg-color)', padding: '1.5rem 2.5rem', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: 800, fontSize: '1.5rem' }}>
              <Activity size={20} /> {slots.length * 5}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 600 }}>Total Picks</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b', fontWeight: 800, fontSize: '1.5rem' }}>
              <Star size={20} /> {slots.length}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 600 }}>Sessions</span>
          </div>
        </div>

        {/* Abstract Glow Decorations */}
        <div style={{ position: 'absolute', right: '-100px', top: '-100px', width: '300px', height: '300px', background: 'var(--primary-glow)', filter: 'blur(120px)', borderRadius: '50%', zIndex: 0, opacity: 0.4 }} />
      </motion.section>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '10px', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', borderRadius: '12px' }}>
            <Zap size={24} fill="currentColor" />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>Active Recommendation Hub</h2>
        </div>
        <button
          onClick={() => setShowNewSlotModal(true)}
          style={{
            background: 'var(--primary-color)',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: 'pointer',
            fontWeight: 600
          }}
        >
          <Plus size={20} />
          Create New Slot
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {slots.map((slot) => (
          <motion.div
            key={slot.id}
            whileHover={{ y: -5, scale: 1.02 }}
            className="glass-panel"
            onClick={() => navigate(`/slot/${slot.id}`)}
            style={{ padding: '1.5rem', cursor: 'pointer', position: 'relative' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', borderRadius: '8px', padding: '0.5rem' }}>
                <MessageSquare size={20} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{slot.name}</h3>
              <button 
                onClick={(e) => { 
                  e.stopPropagation(); 
                  deleteSlot(slot.id); 
                }}
                className="delete-slot-btn"
                style={{ 
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'rgba(239, 68, 68, 0.2)', 
                  border: '1px solid rgba(239, 68, 68, 0.3)', 
                  borderRadius: '6px',
                  color: '#ef4444', 
                  cursor: 'pointer', 
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 50,
                  opacity: 0.8,
                  transition: 'all 0.2s'
                }}
                title="Delete Slot"
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ color: '#a1a1aa', fontSize: '0.9rem', marginBottom: '1.5rem', minHeight: '3rem' }}>
              {slot.description || 'No description provided.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#52525b' }}>{slot.messages.length} messages</span>
              <ArrowRight size={18} color="var(--primary-color)" />
            </div>
          </motion.div>
        ))}

        {slots.length === 0 && !showNewSlotModal && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: '#a1a1aa' }}>
            <p>No slots created yet. Click "Create New Slot" to get started!</p>
          </div>
        )}
      </div>

      {showNewSlotModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel"
            style={{ width: '100%', maxWidth: '450px', padding: '2rem' }}
          >
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>Start a New Recommendation Journey</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input
                type="text"
                placeholder="Slot Name (e.g., 'Gory Seinen', 'Heartfelt Romance')"
                value={newSlotName}
                onChange={(e) => setNewSlotName(e.target.value)}
                style={{ background: 'var(--bg-color)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '10px', color: 'var(--text-primary)', outline: 'none' }}
              />
              <textarea
                placeholder="Describe your general mood for this slot... (optional)"
                value={newSlotDesc}
                onChange={(e) => setNewSlotDesc(e.target.value)}
                style={{ background: 'var(--bg-color)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '10px', color: 'var(--text-primary)', outline: 'none', minHeight: '80px', resize: 'vertical' }}
              />
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button
                  onClick={() => setShowNewSlotModal(false)}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', background: 'transparent', border: '1px solid var(--glass-border)', color: 'white', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateSlot}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', background: 'var(--primary-color)', border: 'none', color: 'white', fontWeight: 600, cursor: 'pointer' }}
                >
                  Create slot
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
