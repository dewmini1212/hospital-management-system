import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Activity, 
  Users, 
  UserPlus, 
  Receipt, 
  Package, 
  LogOut,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = () => {
  const { user, logout } = useAuth();

  const navItems = [
    { label: 'Dashboard', path: '/', icon: Activity },
    { label: 'Staff Directory', path: '/staff', icon: Users, roles: ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'] },
    { label: 'Patients & Care', path: '/patients', icon: UserPlus },
    { label: 'Billing & Invoicing', path: '/billing', icon: Receipt, roles: ['ADMIN', 'BILLING_STAFF', 'RECEPTIONIST'] },
    { label: 'Inventory & Supplies', path: '/inventory', icon: Package, roles: ['ADMIN', 'NURSE', 'RECEPTIONIST'] },
  ];

  const filteredNavItems = navItems.filter(item => 
    !item.roles || (user && item.roles.includes(user.role))
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand-icon">
          <Activity size={22} />
        </div>
        <div>
          <div className="brand-title">CarePulse</div>
          <span style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Hospital OS
          </span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {filteredNavItems.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              end={item.path === '/'}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-badge">
          <div className="user-info">
            <div className="user-name">{user?.name || user?.email}</div>
            <div className="user-role">{user?.role}</div>
          </div>
          <button onClick={logout} className="btn-logout" title="Log Out">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
};
