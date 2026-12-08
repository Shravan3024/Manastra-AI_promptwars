import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiFetch } from '../utils/api';
import {
  FaHome, FaUser, FaFileAlt, FaCompass, FaClipboardList,
  FaRobot, FaChartPie, FaChalkboardTeacher, FaCode,
  FaLightbulb, FaCog, FaSignOutAlt, FaBolt, FaFire,
  FaChevronLeft, FaChevronRight, FaBars, FaTimes, FaGraduationCap
} from 'react-icons/fa';
import logoIcon from '../assets/logo/manastra-icon.png';

const navItems = [
  { to: '/dashboard', icon: <FaHome />, label: 'Dashboard' },
  { to: '/profile', icon: <FaUser />, label: 'Profile' },
  { to: '/resume-analyzer', icon: <FaFileAlt />, label: 'Resume Analyzer' },
  { to: '/career-paths', icon: <FaCompass />, label: 'Career Paths' },
  { to: '/test', icon: <FaClipboardList />, label: 'Aptitude Test' },
  { to: '/interview-select', icon: <FaRobot />, label: 'Mock Interview' },
  { to: '/recommendations', icon: <FaLightbulb />, label: 'Recommendations' },
  { to: '/tutorials', icon: <FaChalkboardTeacher />, label: 'Tutorials' },
  { to: '/skills', icon: <FaCode />, label: 'Skills' },
];

export default function DashboardSidebar({ children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [readiness, setReadiness] = useState(0);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [enrolledCount, setEnrolledCount] = useState(0);
  const isLight = theme === 'light';

  useEffect(() => {
    loadWidgetData();
    const interval = setInterval(loadWidgetData, 30000); // Less frequent poll for sidebar
    return () => clearInterval(interval);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const loadWidgetData = async () => {
    try {
      const [scoreData, interviewData, profileData, learningData] = await Promise.all([
        apiFetch('/tests/results').catch(() => ({ results: [] })),
        apiFetch('/interviews/history').catch(() => ({ sessions: [] })),
        apiFetch('/users/profile').catch(() => ({ user: {} })),
        apiFetch('/users/learning-summary').catch(() => ({ xp: 0, streak: { count: 0 }, enrolledCount: 0 }))
      ]);
      
      const aptitude = scoreData.results?.[0];
      const apt = aptitude?.total > 0 ? Math.round((aptitude.score / aptitude.total) * 100) : 0;
      const intv = interviewData.sessions?.[0] ? Math.round((interviewData.sessions[0].avgScore || 0) * 10) : 0;
      const prof = profileData.user ? (() => {
        const u = profileData.user;
        const f = [u.name, u.email, u.phone, u.education, u.experience, u.skills?.length > 0 ? 'y' : ''];
        return Math.round((f.filter(Boolean).length / f.length) * 100);
      })() : 0;

      setReadiness(apt > 0 || intv > 0 ? Math.round(apt * 0.4 + intv * 0.4 + prof * 0.2) : 0);
      setXp(learningData.xp || 0);
      setStreak(learningData.streak?.count || 0);
      setEnrolledCount(learningData.enrolledCount || 0);
    } catch { }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;
  const emerald = isLight ? '#006C49' : '#4edea2';
  const purple = '#6366f1';
  const sideW = collapsed ? 72 : 260;

  const sidebarContent = (
    <>
      {/* Logo */}
      <div style={{ padding: collapsed ? '20px 0' : '20px 16px', textAlign: collapsed ? 'center' : 'left', borderBottom: `1px solid ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)'}`, marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <div className="sb-logo-float" style={{
            width: 36, height: 36, borderRadius: 10,
            overflow: 'hidden',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 0 16px rgba(99,102,241,0.3)'
          }}>
            <img src={logoIcon} alt="Manastra AI" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          {!collapsed && (
            <div>
              <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--on-surface)', letterSpacing: '-0.02em' }}>Manastra AI</div>
              <div style={{ fontSize: 10, color: 'var(--on-surface-variant)', fontWeight: 600, letterSpacing: '0.04em' }}>AI Career Platform</div>
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <div style={{ flex: 1, padding: collapsed ? '4px' : '4px 8px', overflowY: 'auto' }}>
        {navItems.map((item) => {
          const active = isActive(item.to);
          return (
            <Link key={item.to} to={item.to} title={collapsed ? item.label : undefined} className="sb-nav-item" style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: collapsed ? '12px 0' : '10px 14px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius: 10, marginBottom: 2, textDecoration: 'none',
              position: 'relative', transition: 'all 0.2s',
              background: active ? (isLight ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.12)') : 'transparent',
              color: active ? purple : 'var(--on-surface-variant)',
            }}>
              {active && <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: 3, height: 20, borderRadius: 2, background: 'linear-gradient(180deg, #6366f1, #4edea2)', boxShadow: '0 0 8px rgba(99,102,241,0.5)' }} />}
              <span style={{ fontSize: 16, flexShrink: 0, transition: 'transform 0.2s', color: active ? purple : 'var(--on-surface-variant)' }}>{item.icon}</span>
              {!collapsed && <span style={{ fontSize: 13, fontWeight: active ? 700 : 500 }}>{item.label}</span>}
            </Link>
          );
        })}
      </div>

      {/* Widgets */}
      {!collapsed && (
        <div style={{ padding: '0 12px 8px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {/* Readiness */}
          <div style={{ padding: '10px 12px', borderRadius: 10, background: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.03)', border: `1px solid ${isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 600, marginBottom: 4 }}>
              <span style={{ color: 'var(--on-surface-variant)' }}>Readiness</span>
              <span style={{ color: readiness >= 70 ? emerald : '#f59e0b' }}>{readiness}%</span>
            </div>
            <div style={{ height: 4, borderRadius: 2, background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${readiness}%`, background: 'linear-gradient(90deg, #6366f1, #4edea2)', borderRadius: 2, transition: 'width 0.8s' }} />
            </div>
          </div>
          {/* Streak + XP + Pathways */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            <div style={{ padding: '8px', borderRadius: 8, background: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.03)', border: `1px solid ${isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'}`, textAlign: 'center' }}>
              <FaFire style={{ color: '#f97316', fontSize: 12 }} />
              <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--on-surface)' }}>{streak}</div>
              <div style={{ fontSize: 8, color: 'var(--on-surface-variant)', fontWeight: 600 }}>Days</div>
            </div>
            <div style={{ padding: '8px', borderRadius: 8, background: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.03)', border: `1px solid ${isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'}`, textAlign: 'center' }}>
              <FaBolt style={{ color: '#f59e0b', fontSize: 12 }} />
              <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--on-surface)' }}>{xp}</div>
              <div style={{ fontSize: 8, color: 'var(--on-surface-variant)', fontWeight: 600 }}>XP</div>
            </div>
            <div style={{ padding: '8px', borderRadius: 8, background: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.03)', border: `1px solid ${isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'}`, textAlign: 'center' }}>
              <FaGraduationCap style={{ color: purple, fontSize: 12 }} />
              <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--on-surface)' }}>{enrolledCount}</div>
              <div style={{ fontSize: 8, color: 'var(--on-surface-variant)', fontWeight: 600 }}>Paths</div>
            </div>
          </div>
        </div>
      )}

      {/* User Profile */}
      <div style={{ padding: collapsed ? '12px 6px' : '12px', borderTop: `1px solid ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)'}` }}>
        {!collapsed ? (
          <div style={{ padding: '10px 12px', borderRadius: 12, background: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.03)', border: `1px solid ${isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14, fontWeight: 800, flexShrink: 0 }}>
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--on-surface)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'Student'}</div>
                <div style={{ fontSize: 10, color: 'var(--on-surface-variant)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: emerald, boxShadow: `0 0 6px ${emerald}` }} />
                  Online
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={handleLogout} title="Logout" style={{ flex: 1, padding: '6px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: 'rgba(239,68,68,0.08)', color: '#ef4444', transition: 'background 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <FaSignOutAlt /> Logout
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 800 }}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <button onClick={handleLogout} title="Logout" style={{ width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer', background: 'rgba(239,68,68,0.08)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
              <FaSignOutAlt />
            </button>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Desktop Sidebar */}
      <aside className="sb-desktop" style={{
        width: sideW, minHeight: '100vh', position: 'fixed', left: 0, top: 0,
        display: 'flex', flexDirection: 'column',
        background: isLight ? 'rgba(248,250,255,0.85)' : 'rgba(13,18,35,0.9)',
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderRight: `1px solid ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)'}`,
        transition: 'width 0.25s ease', zIndex: 100
      }}>
        {sidebarContent}
        
        {/* Collapse toggle (desktop) */}
        <button onClick={() => setCollapsed(c => !c)} className="sb-collapse-btn" style={{
          position: 'absolute', top: 24, right: -14, width: 28, height: 28,
          borderRadius: '50%', border: `1px solid ${isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)'}`,
          background: isLight ? '#fff' : '#1a1f33', color: 'var(--on-surface-variant)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, zIndex: 1001, boxShadow: '0 2px 8px rgba(0,0,0,0.15)', transition: 'transform 0.2s'
        }}>
          {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </button>
      </aside>

      {/* Mobile hamburger */}
      <button className="sb-mobile-toggle" onClick={() => setMobileOpen(true)} style={{
        position: 'fixed', top: 14, left: 14, zIndex: 110, width: 40, height: 40,
        borderRadius: 10, border: 'none', cursor: 'pointer',
        background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)',
        color: 'var(--on-surface)', fontSize: 16,
        display: 'none', alignItems: 'center', justifyContent: 'center',
        backdropFilter: 'blur(10px)'
      }}>
        <FaBars />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="sb-mobile-overlay" style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} onClick={() => setMobileOpen(false)} />
          <aside style={{
            width: 280, minHeight: '100vh', position: 'relative', zIndex: 1,
            display: 'flex', flexDirection: 'column',
            background: isLight ? '#f8faff' : '#0d1223',
            boxShadow: '4px 0 24px rgba(0,0,0,0.3)',
            animation: 'fadeSlideUp 0.2s ease'
          }}>
            <button onClick={() => setMobileOpen(false)} style={{
              position: 'absolute', top: 14, right: 14, width: 32, height: 32,
              borderRadius: 8, border: 'none', cursor: 'pointer',
              background: 'rgba(239,68,68,0.08)', color: '#ef4444',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, zIndex: 5
            }}>
              <FaTimes />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <main style={{ flex: 1, marginLeft: sideW, transition: 'margin-left 0.25s ease', minHeight: '100vh', position: 'relative' }} className="sb-main-content">
        {/* Floating Top Theme Toggle */}
        <div style={{
          position: 'fixed', top: 20, right: 24, zIndex: 90,
          display: 'flex', gap: 12, alignItems: 'center'
        }}>
          <button onClick={toggleTheme} title="Toggle theme" style={{
            width: 40, height: 40, borderRadius: 12, border: 'none', cursor: 'pointer',
            background: isLight ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.1)',
            backdropFilter: 'blur(10px)', color: 'var(--on-surface)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', transition: 'transform 0.2s'
          }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
            {isLight ? '🌙' : '☀️'}
          </button>
        </div>

        {children}
      </main>
    </div>
  );
}
