import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap, LayoutDashboard, Users, ScanLine,
  BarChart3, LogOut, BookOpen
} from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/students', icon: Users, label: 'Students' },
  { to: '/attendance', icon: ScanLine, label: 'ID Scanner' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [showLogout, setShowLogout] = useState(false);

  const initials = user?.name
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('') ?? 'AD';

  return (
    <nav className="sidebar" role="navigation" aria-label="Main navigation">
      <div className="sidebar-logo">
        <div className="flex items-center gap-8" style={{ gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0
          }}>
            <GraduationCap size={20} color="white" />
          </div>
          <div>
            <h1>AttendEase</h1>
            <p>Attendance System</p>
          </div>
        </div>
      </div>

      <span className="nav-section-label">Main Menu</span>

      {navItems.map(({ to, icon: Icon, label }) => {
        const isActive = to === '/'
          ? location.pathname === '/'
          : location.pathname.startsWith(to);
        return (
          <NavLink
            key={to}
            to={to}
            className={`nav-item ${isActive ? 'active' : ''}`}
            id={`nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <Icon size={18} className="nav-icon" />
            {label}
          </NavLink>
        );
      })}

      <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="user-card" style={{ padding: '8px 12px', background: 'var(--bg-700)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="name">{user?.name}</div>
            <div className="role" style={{ color: user?.role === 'admin' ? 'var(--primary-light)' : 'var(--accent)' }}>{user?.role}</div>
          </div>
        </div>
        <button
          id="btn-logout"
          onClick={() => setShowLogout(true)}
          className="btn btn-secondary"
          style={{ width: '100%', justifyContent: 'center', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'var(--danger-bg)' }}
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>

      <ConfirmDialog
        open={showLogout}
        title="Sign Out"
        message="Are you sure you want to sign out of your account?"
        variant="danger"
        confirmLabel="Sign Out"
        onConfirm={() => {
          setShowLogout(false);
          logout();
        }}
        onCancel={() => setShowLogout(false)}
      />
    </nav>
  );
}
