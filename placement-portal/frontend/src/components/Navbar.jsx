/**
 * Navbar — role-aware navigation with notification bell.
 */
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout, isStudent, isCompany, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname.startsWith(path);

  const navLinks = isStudent ? [
    { to: '/dashboard', label: '📊 Dashboard' },
    { to: '/jobs', label: '💼 Jobs' },
    { to: '/my-applications', label: '📋 Applications' },
    { to: '/skill-gaps', label: '🎯 Skill Gaps' },
    { to: '/profile', label: '👤 Profile' },
  ] : isCompany ? [
    { to: '/company/dashboard', label: '📊 Dashboard' },
    { to: '/company/jobs/new', label: '➕ Post Job' },
  ] : isAdmin ? [
    { to: '/admin/dashboard', label: '📊 Dashboard' },
    { to: '/admin/students', label: '🎓 Students' },
    { to: '/admin/companies', label: '🏢 Companies' },
    { to: '/admin/drives', label: '📅 Drives' },
    { to: '/admin/drive-predictor', label: '🔮 Predictor' },
    { to: '/admin/alumni', label: '👥 Alumni' },
    { to: '/admin/analytics', label: '📈 Analytics' },
  ] : [];

  if (!user) return null;

  return (
    <nav style={{
      background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.95), rgba(15, 11, 46, 0.98))',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>🎓</span>
          <span style={{ fontSize: 18, fontWeight: 700, background: 'linear-gradient(135deg, #818cf8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            PlaceHub
          </span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                textDecoration: 'none',
                padding: '8px 14px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 500,
                color: isActive(link.to) ? '#fff' : 'var(--text-secondary)',
                background: isActive(link.to) ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                transition: 'all 0.2s ease',
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <NotificationBell />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>{user.role}</span>
            <button onClick={handleLogout} className="btn-secondary" style={{ padding: '6px 16px', fontSize: 12 }}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
