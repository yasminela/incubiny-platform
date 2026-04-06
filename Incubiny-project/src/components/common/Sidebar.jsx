import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : false;
  });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
    
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    document.body.style.backgroundColor = isDarkMode ? '#1a1a2e' : '#f8f9fa';
  }, [isDarkMode]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const getMenuItems = () => {
    const items = [
      { path: '/', label: 'Accueil', icon: '🏠' },
      { path: '/profile', label: 'Mon Profil', icon: '👤' }
    ];
    if (user && user.role === 'admin') {
      items.push({ path: '/admin', label: 'Admin', icon: '🛡️' });
    }
    if (user && user.role === 'project_holder') {
      items.push({ path: '/dashboard', label: 'Dashboard', icon: '📊' });
      items.push({ path: '/projects', label: 'Mes Projets', icon: '📁' });
    }
    return items;
  };

  const menuItems = getMenuItems();

  // Styles principaux
  const sidebarStyle = {
    width: isCollapsed ? '80px' : '260px',
    backgroundColor: isDarkMode ? '#16213e' : '#ffffff',
    transition: 'width 0.3s ease, background-color 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    boxShadow: isDarkMode ? '2px 0 10px rgba(0,0,0,0.3)' : '2px 0 10px rgba(0,0,0,0.05)',
    borderRight: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e0e0e0',
    zIndex: 1000
  };

  const toggleButtonStyle = {
    position: 'absolute',
    right: '-12px',
    top: '20px',
    width: '24px',
    height: '24px',
    backgroundColor: '#ba3f62',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: 'white',
    fontSize: '12px',
    border: `2px solid ${isDarkMode ? '#16213e' : '#ffffff'}`,
    zIndex: 1001
  };

  const logoContainerStyle = {
    padding: isCollapsed ? '20px 0' : '24px 20px',
    borderBottom: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : '#e0e0e0'}`,
    marginBottom: '24px',
    display: 'flex',
    justifyContent: isCollapsed ? 'center' : 'flex-start'
  };

  const navStyle = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: isCollapsed ? '0 12px' : '0 16px'
  };

  // CORRECTION : Style pour les liens avec flex alignés correctement
  const linkStyle = (active) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: isCollapsed ? 'center' : 'flex-start',
    gap: isCollapsed ? '0' : '12px',
    padding: isCollapsed ? '12px' : '12px 16px',
    borderRadius: '12px',
    textDecoration: 'none',
    color: active ? '#ffffff' : (isDarkMode ? 'rgba(255,255,255,0.7)' : '#5a6e7c'),
    backgroundColor: active ? '#ba3f62' : 'transparent',
    transition: 'all 0.2s ease',
    fontWeight: active ? '600' : '500',
    width: '100%',
    minHeight: '44px',
    cursor: 'pointer'
  });

  const iconStyle = {
    fontSize: '20px',
    minWidth: isCollapsed ? 'auto' : '28px',
    width: isCollapsed ? 'auto' : '28px',
    textAlign: 'center',
    flexShrink: 0
  };

  const labelStyle = {
    fontSize: '14px',
    whiteSpace: 'nowrap',
    opacity: isCollapsed ? 0 : 1,
    transition: 'opacity 0.2s ease',
    display: isCollapsed ? 'none' : 'block',
    flexShrink: 0
  };

  const userInfoStyle = {
    padding: isCollapsed ? '16px 0' : '20px',
    borderTop: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : '#e0e0e0'}`,
    marginTop: 'auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: isCollapsed ? 'center' : 'stretch'
  };

  const avatarStyle = {
    width: isCollapsed ? '40px' : '48px',
    height: isCollapsed ? '40px' : '48px',
    backgroundColor: '#ba3f62',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: isCollapsed ? '18px' : '20px',
    fontWeight: 'bold',
    margin: isCollapsed ? '0 auto 12px auto' : '0 0 12px 0',
    color: 'white',
    flexShrink: 0
  };

  const userNameStyle = {
    fontSize: '14px',
    fontWeight: '600',
    whiteSpace: 'nowrap',
    opacity: isCollapsed ? 0 : 1,
    transition: 'opacity 0.2s ease',
    color: isDarkMode ? '#ffffff' : '#2e4e79',
    textAlign: 'left',
    display: isCollapsed ? 'none' : 'block'
  };

  const userRoleStyle = {
    fontSize: '12px',
    color: '#66aaaf',
    whiteSpace: 'nowrap',
    opacity: isCollapsed ? 0 : 1,
    transition: 'opacity 0.2s ease',
    textAlign: 'left',
    display: isCollapsed ? 'none' : 'block'
  };

  const themeToggleStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: isCollapsed ? 'center' : 'flex-start',
    gap: isCollapsed ? '0' : '12px',
    padding: isCollapsed ? '10px' : '10px 16px',
    borderRadius: '10px',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    marginBottom: '8px',
    transition: 'all 0.2s ease',
    color: isDarkMode ? '#ffffff' : '#5a6e7c'
  };

  const logoutButtonStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: isCollapsed ? 'center' : 'flex-start',
    gap: isCollapsed ? '0' : '12px',
    padding: isCollapsed ? '10px' : '10px 16px',
    borderRadius: '10px',
    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
    cursor: 'pointer',
    marginTop: '8px',
    transition: 'all 0.2s ease',
    color: isDarkMode ? '#ffffff' : '#5a6e7c'
  };

  if (!user) {
    return null;
  }

  return (
    <div style={sidebarStyle}>
      <div style={toggleButtonStyle} onClick={() => setIsCollapsed(!isCollapsed)}>
        {isCollapsed ? '→' : '←'}
      </div>

      <div style={logoContainerStyle}>
        {isCollapsed ? (
          <Logo size="36px" variant="icon" />
        ) : (
          <Logo size="36px" variant="full" />
        )}
      </div>

      {/* Navigation Menu */}
      <div style={navStyle}>
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            style={linkStyle(isActive(item.path))}
            onMouseEnter={(e) => {
              if (!isActive(item.path)) {
                e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(255,255,255,0.08)' : '#f5f5f5';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive(item.path)) {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            <span style={iconStyle}>{item.icon}</span>
            <span style={labelStyle}>{item.label}</span>
          </Link>
        ))}
      </div>

      {/* Footer Section */}
      <div style={userInfoStyle}>
        {/* Theme Toggle */}
        <div
          style={themeToggleStyle}
          onClick={() => setIsDarkMode(!isDarkMode)}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(255,255,255,0.08)' : '#f5f5f5'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <span style={iconStyle}>{isDarkMode ? '☀️' : '🌙'}</span>
          <span style={labelStyle}>{isDarkMode ? 'Mode clair' : 'Mode sombre'}</span>
        </div>

        {/* User Avatar */}
        <div style={avatarStyle}>
          {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
        </div>
        
        {/* User Info */}
        <div style={userNameStyle}>
          {user.firstName} {user.lastName}
        </div>
        <div style={userRoleStyle}>
          {user.role === 'admin' ? 'Administrateur' : 'Porteur de projet'}
        </div>
        
        {/* Logout Button */}
        <div
          style={logoutButtonStyle}
          onClick={handleLogout}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(255,255,255,0.12)' : '#e8e8e8'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(255,255,255,0.05)' : '#f5f5f5'}
        >
          <span style={iconStyle}>🚪</span>
          <span style={labelStyle}>Déconnexion</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;