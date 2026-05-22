import { useRouter } from 'next/router';
import { useState } from 'react';

export default function Navbar({ user, onLogout }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: '/dashboard',         label: 'Dashboard', icon: '🏠' },
    { path: '/dashboard/mood',    label: 'Mood Log',  icon: '😊' },
    { path: '/dashboard/chat',    label: 'AI Chat',   icon: '💬' },
    { path: '/dashboard/history', label: 'History',   icon: '📊' },
  ];

  const navigate = (path) => {
    router.push(path);
    setMobileOpen(false);
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-brand">
          <span>🧠</span> MindEase
        </div>

        {/* Desktop nav */}
        <div className="nav-links desktop-nav">
          {navItems.map(item => (
            <button
              key={item.path}
              className={`nav-link ${router.pathname === item.path ? 'active' : ''}`}
              onClick={() => router.push(item.path)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}

          <div className="nav-user">
            <div className="avatar">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="user-name">{user?.name}</span>
            <button className="btn-ghost logout-btn" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>

        {/* Mobile hamburger */}
        <button
          className="hamburger"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <span className={`ham-line ${mobileOpen ? 'open-1' : ''}`} />
          <span className={`ham-line ${mobileOpen ? 'open-2' : ''}`} />
          <span className={`ham-line ${mobileOpen ? 'open-3' : ''}`} />
        </button>
      </nav>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="mobile-menu">
          <div className="mobile-user">
            <div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{user?.name}</span>
          </div>
          {navItems.map(item => (
            <button
              key={item.path}
              className={`mobile-nav-item ${router.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
          <button className="mobile-nav-item logout" onClick={() => { onLogout(); setMobileOpen(false); }}>
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      )}

      <style jsx>{`
        .desktop-nav { display: flex; }
        .hamburger   { display: none; }

        .nav-user {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-left: 12px;
          padding-left: 12px;
          border-left: 1px solid var(--border);
        }

        .avatar {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: var(--gradient-main);
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; font-weight: 700; color: white;
          flex-shrink: 0;
        }

        .user-name {
          font-size: 13px;
          color: var(--text-secondary);
        }

        .logout-btn {
          padding: 7px 14px;
          font-size: 13px;
        }

        .ham-line {
          display: block;
          width: 22px; height: 2px;
          background: var(--text-secondary);
          border-radius: 2px;
          transition: all 0.25s ease;
        }

        .mobile-menu {
          display: none;
          position: fixed;
          top: 60px; left: 0; right: 0;
          background: rgba(8, 11, 18, 0.97);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
          padding: 12px 16px 20px;
          z-index: 99;
          flex-direction: column;
          gap: 6px;
        }

        .mobile-user {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 4px 16px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 8px;
          color: var(--text-secondary);
          font-size: 14px;
        }

        .mobile-nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 16px;
          border-radius: 12px;
          width: 100%;
          text-align: left;
          font-size: 15px;
          font-weight: 500;
          color: var(--text-secondary);
          background: transparent;
          border: 1px solid transparent;
          transition: all 0.2s ease;
          font-family: var(--font-body);
        }

        .mobile-nav-item:hover {
          background: var(--bg-card);
          color: var(--text-primary);
          border-color: var(--border);
        }

        .mobile-nav-item.active {
          background: rgba(99,120,255,0.1);
          color: var(--accent-2);
          border-color: rgba(99,120,255,0.25);
        }

        .mobile-nav-item.logout {
          color: var(--red);
          margin-top: 8px;
        }

        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .hamburger {
            display: flex;
            flex-direction: column;
            gap: 5px;
            background: none;
            border: none;
            padding: 6px;
            cursor: pointer;
          }
          .mobile-menu { display: flex; }
        }

        @media (min-width: 769px) {
          .user-name { display: inline; }
          .mobile-menu { display: none !important; }
        }

        @media (max-width: 900px) and (min-width: 769px) {
          .user-name { display: none; }
        }
      `}</style>
    </>
  );
}
