import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import StartupHeader from '../components/common/StartupHeader';

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
  }, []);

  const welcomeCardStyle = {
    background: 'linear-gradient(135deg, #ba3f62 0%, #66aaaf 100%)',
    borderRadius: '20px',
    padding: '32px',
    color: 'white',
    marginBottom: '30px'
  };

  const statsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '40px'
  };

  const statCardStyle = {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    textAlign: 'center'
  };

  const statNumberStyle = {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#ba3f62',
    marginBottom: '8px'
  };

  const quickActionsStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px'
  };

  const actionCardStyle = {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    cursor: 'pointer',
    transition: 'transform 0.2s',
    textAlign: 'center'
  };

  return (
    <>
      <StartupHeader 
        title="Inspiring Tech Startup"
        subtitle="Startup Incubator Platform"
      />

      <div style={welcomeCardStyle}>
        <h1 style={{ fontSize: '28px', marginBottom: '10px' }}>
          Bienvenue, {user?.firstName} {user?.lastName} ! 👋
        </h1>
        <p style={{ fontSize: '16px', opacity: 0.9 }}>
          {user?.role === 'admin' 
            ? 'Gérez les porteurs de projets et suivez le programme d\'incubation'
            : 'Suivez votre progression et déposez vos documents'}
        </p>
      </div>

      <div style={statsGridStyle}>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>6</div>
          <div>Mois d'incubation</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>12</div>
          <div>Ateliers</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>15</div>
          <div>Documents à déposer</div>
        </div>
      </div>

      <h2 style={{ marginBottom: '20px', color: '#2e4e79' }}>Actions rapides</h2>
      <div style={quickActionsStyle}>
        {user?.role === 'admin' && (
          <div 
            style={actionCardStyle}
            onClick={() => navigate('/admin')}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>🛡️</div>
            <h3 style={{ color: '#2e4e79' }}>Dashboard Admin</h3>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Gérez les porteurs de projets et consultez les statistiques
            </p>
          </div>
        )}
        
        {user?.role === 'project_holder' && (
          <div 
            style={actionCardStyle}
            onClick={() => navigate('/dashboard')}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📊</div>
            <h3 style={{ color: '#2e4e79' }}>Mon Dashboard</h3>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Suivez votre progression et gérez vos documents
            </p>
          </div>
        )}
        
        <div 
          style={actionCardStyle}
          onClick={() => navigate('/profile')}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>👤</div>
          <h3 style={{ color: '#2e4e79' }}>Mon Profil</h3>
          <p style={{ color: '#666', fontSize: '14px' }}>
            Modifiez vos informations personnelles
          </p>
        </div>
      </div>
    </>
  );
};

export default Home;