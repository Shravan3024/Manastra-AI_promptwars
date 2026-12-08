import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaChartLine, FaUsers, FaRobot, FaFileAlt, FaRoad,
  FaBookOpen, FaClipboardList, FaShieldAlt, FaServer,
  FaSignOutAlt, FaBars, FaTimes, FaChevronLeft, FaChevronRight, FaMoon, FaSun
} from 'react-icons/fa';
import logoIcon from '../assets/logo/manastra-icon.png';

const navItems = [
  { to: '/admin', icon: <FaChartLine />, label: 'Command Center', exact: true },
  { to: '/admin/students', icon: <FaUsers />, label: 'Students' },
  { to: '/admin/interviews', icon: <FaRobot />, label: 'Interviews' },
  { to: '/admin/resume', icon: <FaFileAlt />, label: 'Resume Analytics' },
  { to: '/admin/careers', icon: <FaRoad />, label: 'Career Paths' },
  { to: '/admin/content', icon: <FaBookOpen />, label: 'Content' },
  { to: '/admin/tests', icon: <FaClipboardList />, label: 'Tests' },
  { to: '/admin/audit', icon: <FaShieldAlt />, label: 'Audit Logs' },
  { to: '/admin/system', icon: <FaServer />, label: 'System' },
];

export default function AdminSidebar({ children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleLogout = async () => { await logout(); navigate('/'); };

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  const sideW = collapsed ? 72 : 260;
  const isLight = theme === 'light';

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="adm-sb-logo">
        <div className="adm-sb-logo-icon sb-logo-float" style={{ overflow: 'hidden' }}>
          <img src={logoIcon} alt="Manastra AI" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        {!collapsed && (
          <div className="adm-sb-logo-text">
            <span className="adm-sb-logo-name">Manastra AI</span>
            <span className="adm-sb-logo-badge">ADMIN</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="adm-sb-nav">
        {navItems.map((item) => {
          const active = isActive(item);
          return (
            <Link key={item.to} to={item.to} className={`adm-sb-item ${active ? 'adm-sb-active' : ''}`}
              title={collapsed ? item.label : undefined}>
              {active && (
                <motion.div className="adm-sb-indicator" layoutId="adminSidebarIndicator"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
              )}
              <span className="adm-sb-icon">{item.icon}</span>
              {!collapsed && <span className="adm-sb-label">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="adm-sb-bottom">
        {!collapsed && (
          <div className="adm-sb-profile">
            <div className="adm-sb-avatar">{user?.name?.charAt(0) || 'A'}</div>
            <div>
              <div className="adm-sb-uname">{user?.name || 'Admin'}</div>
              <div className="adm-sb-urole">Super Admin</div>
            </div>
          </div>
        )}
        <button className="adm-sb-logout" onClick={handleLogout} title="Logout">
          <FaSignOutAlt />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="adm-layout">
      {/* Desktop sidebar */}
      <aside className="adm-sidebar" style={{ width: sideW }}>
        {sidebarContent}
        <button className="adm-sb-collapse" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <FaChevronRight size={12} /> : <FaChevronLeft size={12} />}
        </button>
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div className="adm-sb-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.aside className="adm-sidebar adm-sidebar-mobile"
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', damping: 25 }}>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="adm-main" style={{ marginLeft: sideW }}>
        <header className="adm-topbar">
          <button className="adm-mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <FaTimes /> : <FaBars />}
          </button>
          <div className="adm-topbar-title">
            {navItems.find(i => isActive(i))?.label || 'Admin'}
          </div>
          <div className="adm-topbar-right">
            <button 
              onClick={toggleTheme} 
              title="Toggle Theme"
              style={{
                width: 36, height: 36, borderRadius: 10, border: 'none', cursor: 'pointer',
                background: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)',
                color: isLight ? '#111827' : '#f8fafc',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, transition: 'all 0.2s ease', marginRight: 12
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={theme}
                  initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
                  transition={{ duration: 0.2 }}
                >
                  {isLight ? <FaMoon /> : <FaSun />}
                </motion.div>
              </AnimatePresence>
            </button>
            <div className="adm-topbar-status"><span className="adm-status-dot" />System Online</div>
          </div>
        </header>
        <div className="adm-content">
          {children}
        </div>
      </main>
    </div>
  );
}
