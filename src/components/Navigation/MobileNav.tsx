import React from 'react';
import { NavLink } from 'react-router-dom';
import { MessageSquare, Zap, Layout, Flame, BookOpen } from 'lucide-react';

const MobileNav: React.FC = () => {
  return (
    <nav className="mobile-nav">
      <NavLink to="/hub" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <MessageSquare size={20} />
        <span>Recommend</span>
      </NavLink>
      <NavLink to="/quick" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <Zap size={20} />
        <span>Quick</span>
      </NavLink>
      <NavLink to="/trending" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <Flame size={20} />
        <span>Hot</span>
      </NavLink>
      <NavLink to="/library" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <BookOpen size={20} />
        <span>Vault</span>
      </NavLink>
      <NavLink to="/manage" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <Layout size={20} />
        <span>Manage</span>
      </NavLink>
    </nav>
  );
};

export default MobileNav;
