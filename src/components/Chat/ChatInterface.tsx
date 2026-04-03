import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
}

interface ChatInterfaceProps {
  onConfirmPreferences: (preferences: string[]) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onConfirmPreferences }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hello! I'm your AI anime assistant. Let's find some anime for you to watch. What kind of genres do you like?", sender: 'ai' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), text: inputValue, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Simulated AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: `Got it! You like ${inputValue}. Searching for recommendations based on that...`,
        sender: 'ai'
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
      
      // After a short delay, confirm preferences and trigger recommendations
      setTimeout(() => {
        onConfirmPreferences([inputValue]);
      }, 1000);
    }, 1500);
  };

  return (
    <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', height: '500px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ background: 'var(--primary-color)', borderRadius: '50%', padding: '0.5rem' }}>
          <Bot size={20} color="#fff" />
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>AniReco Assistant</h2>
      </div>

      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              style={{
                alignSelf: msg.sender === 'ai' ? 'flex-start' : 'flex-end',
                maxWidth: '80%',
                padding: '1rem',
                borderRadius: '16px',
                background: msg.sender === 'ai' ? 'rgba(0, 0, 0, 0.05)' : 'var(--primary-color)',
                color: msg.sender === 'ai' ? 'var(--text-primary)' : '#fff',
                border: msg.sender === 'ai' ? '1px solid var(--glass-border)' : 'none',
                position: 'relative'
              }}
            >
              <p style={{ fontSize: '0.95rem', lineHeight: 1.5 }}>
                {msg.text}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ alignSelf: 'flex-start', padding: '0.5rem 1rem', background: 'rgba(0, 0, 0, 0.05)', borderRadius: '12px' }}
          >
            <span style={{ fontSize: '0.875rem', color: '#a1a1aa' }}>Assistant is typing...</span>
          </motion.div>
        )}
      </div>

      <div style={{ padding: '1.5rem', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '1rem' }}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Type your favorite genre or anime..."
          style={{
            flex: 1,
            background: 'rgba(0, 0, 0, 0.05)',
            border: '1px solid var(--glass-border)',
            borderRadius: '12px',
            padding: '0.75rem 1rem',
            color: 'var(--text-primary)',
            outline: 'none'
          }}
        />
        <button
          onClick={handleSendMessage}
          style={{
            background: 'var(--primary-color)',
            border: 'none',
            borderRadius: '12px',
            padding: '0.75rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.2s'
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <Send size={20} color="#fff" />
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;
