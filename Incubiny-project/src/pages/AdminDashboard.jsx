import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import config from '../config';

const AdminDashboard = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const colors = {
    primary: '#ba3f62',
    secondary: '#66aaaf',
    accent: '#2e4e79'
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border" style={{ color: colors.primary }}></div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', padding: '20px' }}>
      <div className="container-fluid">
        {/* Header */}
        <div className="rounded-4 p-4 mb-4 text-white" style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.accent})` }}>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h1 className="display-6 fw-bold mb-0">Dashboard Admin</h1>
              <p className="mb-0 opacity-75">Gérez les porteurs de projets et suivez le programme d'incubation</p>
            </div>
            <div>
              <Link to="/" className="btn btn-light btn-sm me-2 rounded-pill px-3">
                <i className="fas fa-home me-1"></i> Accueil
              </Link>
              <button onClick={handleLogout} className="btn btn-danger btn-sm rounded-pill px-3">
                <i className="fas fa-sign-out-alt me-1"></i> Déconnexion
              </button>
            </div>
          </div>
        </div>

        {/* Message de bienvenue */}
        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body p-4 text-center">
            <i className="fas fa-check-circle fa-3x text-success mb-3"></i>
            <h3 className="fw-bold" style={{ color: colors.accent }}>Bienvenue sur votre espace administrateur</h3>
            <p className="text-muted">Utilisez le menu de gauche pour naviguer entre les différentes sections</p>
          </div>
        </div>

        {/* Cartes statistiques */}
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4 text-center">
                <div className="rounded-circle p-3 d-inline-block mb-2" style={{ backgroundColor: `${colors.primary}20` }}>
                  <i className="fas fa-users fs-3" style={{ color: colors.primary }}></i>
                </div>
                <h3 className="fw-bold mb-0" style={{ color: colors.accent }}>Porteurs</h3>
                <p className="text-muted mb-0">Gestion des porteurs de projets</p>
                <Link to="/admin" className="btn btn-sm mt-3 rounded-pill px-3" style={{ backgroundColor: colors.primary, color: 'white' }}>
                  <i className="fas fa-arrow-right me-1"></i> Gérer
                </Link>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4 text-center">
                <div className="rounded-circle p-3 d-inline-block mb-2" style={{ backgroundColor: `${colors.secondary}20` }}>
                  <i className="fas fa-calendar-alt fs-3" style={{ color: colors.secondary }}></i>
                </div>
                <h3 className="fw-bold mb-0" style={{ color: colors.accent }}>Programme</h3>
                <p className="text-muted mb-0">Suivi du programme d'incubation</p>
                <Link to="/admin" className="btn btn-sm mt-3 rounded-pill px-3" style={{ backgroundColor: colors.secondary, color: 'white' }}>
                  <i className="fas fa-arrow-right me-1"></i> Voir
                </Link>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4 text-center">
                <div className="rounded-circle p-3 d-inline-block mb-2" style={{ backgroundColor: `${colors.accent}20` }}>
                  <i className="fas fa-tasks fs-3" style={{ color: colors.accent }}></i>
                </div>
                <h3 className="fw-bold mb-0" style={{ color: colors.accent }}>Tâches</h3>
                <p className="text-muted mb-0">Gestion des tâches</p>
                <Link to="/admin" className="btn btn-sm mt-3 rounded-pill px-3" style={{ backgroundColor: colors.accent, color: 'white' }}>
                  <i className="fas fa-arrow-right me-1"></i> Gérer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;