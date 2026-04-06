import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from './Logo';

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAuthenticated = !!localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  const navStyle = {
    backgroundColor: 'white',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    padding: '12px 0',
    position: 'sticky',
    top: 0,
    zIndex: 1000
  };

  const containerStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  };

  const navLinksStyle = {
    display: 'flex',
    gap: '24px',
    alignItems: 'center'
  };

  const linkStyle = {
    color: '#2e4e79',
    textDecoration: 'none',
    fontWeight: '500',
    transition: 'color 0.2s',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  const buttonStyle = {
    backgroundColor: '#ba3f62',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'background-color 0.2s',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        <Logo size="40px" variant="full" onClick={() => navigate('/')} />
        
        <div style={navLinksStyle}>
          <Link to="/" style={linkStyle}>Accueil</Link>
          
          {user.role === 'admin' && (
            <Link to="/admin" style={linkStyle}>Admin</Link>
          )}
          
          {user.role === 'project_holder' && (
            <Link to="/dashboard" style={linkStyle}>Mon Dashboard</Link>
          )}
          
          <Link to="/profile" style={linkStyle}>Profil</Link>
          
          <button 
            onClick={handleLogout} 
            style={buttonStyle}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#9e3352'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#ba3f62'}
          >
            Déconnexion
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;