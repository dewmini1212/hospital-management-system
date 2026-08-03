import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Bell } from 'lucide-react';

export const Navbar = ({ title, subtitle }) => {
  const { user } = useAuth();

  return (
    <header className="top-navbar">
      <div className="page-title-group">
        <h1>{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px', 
          padding: '6px 12px', 
          backgroundColor: '#f1f5f9', 
          borderRadius: '9999px',
          fontSize: '0.8rem',
          fontWeight: 600,
          color: '#475569'
        }}>
          <Shield size={14} color="#0284c7" />
          <span>Role: <strong style={{ color: '#0f172a' }}>{user?.role}</strong></span>
        </div>
      </div>
    </header>
  );
};
