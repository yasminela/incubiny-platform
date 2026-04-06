import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import config from '../config';
import Logo from '../components/common/Logo';

function ProgramDetail() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedMonth, setExpandedMonth] = useState(1);
  const navigate = useNavigate();

  const colors = {
    primary: '#ba3f62',
    secondary: '#66aaaf',
    accent: '#2e4e79',
    gradient: 'linear-gradient(135deg, #ba3f62 0%, #66aaaf 100%)',
    gradientDark: 'linear-gradient(135deg, #ba3f62 0%, #2e4e79 100%)'
  };

  // Programme détaillé avec les informations fournies
  const programDetails = [
    {
      id: 1,
      title: 'Idéation',
      period: 'Mois 1',
      icon: 'fas fa-lightbulb',
      color: '#ffc107',
      workshops: [
        { title: 'Atelier Posture entrepreneuriale', speaker: 'Mme Lamia Ben Ammar', role: 'Experte en entrepreneuriat', date: 'Semaine 1' },
        { title: 'Atelier Design Thinking', speaker: 'Mme Sameh Chemli', role: 'Maître assistante FSGET', date: 'Semaine 2' }
      ],
      objectives: [
        'Comprendre les fondamentaux de l\'entrepreneuriat',
        'Maîtriser la méthodologie Design Thinking',
        'Développer la posture entrepreneuriale'
      ]
    },
    {
      id: 2,
      title: 'Business Model & Stratégie',
      period: 'Mois 2',
      icon: 'fas fa-chart-line',
      color: '#28a745',
      workshops: [
        { title: 'Atelier Green BMC', speaker: 'Mme Dorsaf Hel', role: 'Experte en Développement Durable', date: 'Semaine 1' },
        { title: 'Veille marché - Collecte et analyse de données', speaker: 'I. Masmoudi, M. Chammem', role: 'Experts en analyse de données', date: 'Semaine 2' }
      ],
      objectives: [
        'Maîtriser le Business Model Canvas',
        'Apprendre les techniques de veille marché',
        'Développer une stratégie durable'
      ]
    },
    {
      id: 3,
      title: 'Étude de faisabilité',
      period: 'Mois 3',
      icon: 'fas fa-chart-simple',
      color: '#17a2b8',
      workshops: [
        { title: 'Initiation à la Propriété Intellectuelle', speaker: 'Mme Neila Ben Slima', role: 'MERS', date: 'Semaine 1' },
        { title: 'Étude de faisabilité financière', speaker: 'Mme Lamia Ben Ammar', role: 'Experte en entrepreneuriat', date: 'Semaine 2' }
      ],
      objectives: [
        'Comprendre les enjeux de la propriété intellectuelle',
        'Savoir réaliser une étude de faisabilité',
        'Protéger son innovation'
      ]
    },
    {
      id: 4,
      title: 'Solution & Prototypage',
      period: 'Mois 4',
      icon: 'fas fa-code',
      color: '#fd7e14',
      workshops: [
        { title: 'Atelier PoC (Proof of Concept)', speaker: 'Timmo Vander beek', role: 'LLA/Centre d\'innovation S2T', date: 'Semaine 1' },
        { title: 'Immersion avec des startups', speaker: 'Startups de la pépinière S2T', role: 'Écosystème entrepreneurial', date: 'Semaine 2' }
      ],
      objectives: [
        'Développer un Proof of Concept',
        'S\'immerger dans l\'écosystème startup',
        'Valider la faisabilité technique'
      ]
    },
    {
      id: 5,
      title: 'Branding',
      period: 'Mois 5',
      icon: 'fas fa-chart-simple',
      color: '#6f42c1',
      workshops: [
        { title: 'Initiation au marketing digital', speaker: 'I. Masmoudi', role: 'Experte marketing', date: 'Semaine 1' },
        { title: 'Veille e-réputation', speaker: 'I. Masmoudi', role: 'Experte marketing', date: 'Semaine 1' },
        { title: 'Atelier Techniques de communication', speaker: 'Mme Lamia Ben Ammar', role: 'Experte en entrepreneuriat', date: 'Semaine 2' }
      ],
      objectives: [
        'Maîtriser les bases du marketing digital',
        'Gérer sa e-réputation',
        'Développer des compétences en communication'
      ]
    },
    {
      id: 6,
      title: 'Préparation à l\'incubation',
      period: 'Mois 6',
      icon: 'fas fa-rocket',
      color: '#20c997',
      workshops: [
        { title: 'Atelier pré label Startup ACT', speaker: 'Experts', role: 'Coaching supplémentaire (3 mois)', date: 'Semaine 1' },
        { title: 'Networking avec des investisseurs', speaker: 'Réseau d\'investisseurs', role: 'Opportunités de financement', date: 'Semaine 2' },
        { title: 'Pitch devant un comité d\'experts', speaker: 'Comité d\'évaluation', role: 'Validation finale', date: 'Semaine 3' }
      ],
      objectives: [
        'Préparer la candidature au label Startup ACT',
        'Construire un réseau professionnel',
        'Maîtriser l\'art du pitch'
      ]
    }
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token) {
      navigate('/login');
      return;
    }
    
    if (userData) {
      const parsedUser = JSON.parse(userData);
      if (parsedUser.role !== 'project_holder' && parsedUser.role !== 'admin') {
        navigate('/home');
        return;
      }
      setUser(parsedUser);
    }
    
    setLoading(false);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border" style={{ color: colors.primary }} role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <div className="container-fluid px-4 py-4">
        {/* Header */}
        <div className="rounded-4 p-4 mb-4 text-white" style={{ background: colors.gradientDark }}>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <Logo size="sm" variant="icon" />
              <div>
                <h1 className="display-6 fw-bold mb-0">Programme d'Incubation</h1>
                <p className="mb-0 opacity-75">Smart Tunisian Technoparks - تونس للأقطاب التكنولوجية الذكية</p>
              </div>
            </div>
            <div>
              <Link to="/profile" className="btn btn-light btn-sm me-2 rounded-pill px-3">
                <i className="fas fa-user-circle me-1"></i> Mon Profil
              </Link>
              <button onClick={handleLogout} className="btn btn-danger btn-sm rounded-pill px-3">
                <i className="fas fa-sign-out-alt me-1"></i> Déconnexion
              </button>
            </div>
          </div>
        </div>

        {/* Timeline des 6 mois */}
        <div className="row g-3 mb-4">
          {programDetails.map(month => (
            <div className="col-md-2" key={month.id}>
              <div 
                className={`text-center p-3 rounded-4 cursor-pointer transition-all ${expandedMonth === month.id ? 'shadow-lg' : ''}`}
                style={{ 
                  backgroundColor: expandedMonth === month.id ? 'white' : '#f8f9fa',
                  border: expandedMonth === month.id ? `2px solid ${colors.primary}` : '1px solid #e0e0e0',
                  cursor: 'pointer'
                }}
                onClick={() => setExpandedMonth(month.id)}
              >
                <div className="rounded-circle p-2 d-inline-block mb-2" style={{ backgroundColor: `${month.color}20` }}>
                  <i className={`${month.icon} fs-3`} style={{ color: month.color }}></i>
                </div>
                <h6 className="fw-bold mb-1" style={{ color: colors.accent }}>{month.period}</h6>
                <p className="small text-muted mb-0">{month.title}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Détail du mois sélectionné */}
        {programDetails.filter(m => m.id === expandedMonth).map(month => (
          <div key={month.id} className="card border-0 shadow-lg rounded-4 overflow-hidden mb-4">
            {/* En-tête du mois */}
            <div className="card-header border-0 p-4" style={{ background: `${month.color}10` }}>
              <div className="d-flex align-items-center gap-3">
                <div className="rounded-circle p-3" style={{ backgroundColor: month.color, color: 'white' }}>
                  <i className={`${month.icon} fs-3`}></i>
                </div>
                <div>
                  <h2 className="fw-bold mb-1" style={{ color: colors.accent }}>
                    {month.period} : {month.title}
                  </h2>
                  <p className="text-muted mb-0">Programme détaillé d'incubation</p>
                </div>
              </div>
            </div>
            
            <div className="card-body p-4">
              {/* Ateliers */}
              <div className="mb-4">
                <h4 className="fw-bold mb-3" style={{ color: colors.accent }}>
                  <i className="fas fa-chalkboard-user me-2" style={{ color: colors.primary }}></i>
                  Ateliers & Formations
                </h4>
                <div className="row g-3">
                  {month.workshops.map((workshop, idx) => (
                    <div className="col-md-6" key={idx}>
                      <div className="card border-0 shadow-sm rounded-3 h-100">
                        <div className="card-body">
                          <div className="d-flex align-items-start gap-3">
                            <div className="rounded-circle p-2" style={{ backgroundColor: `${month.color}20` }}>
                              <i className="fas fa-users" style={{ color: month.color }}></i>
                            </div>
                            <div className="flex-grow-1">
                              <h6 className="fw-bold mb-1" style={{ color: colors.accent }}>{workshop.title}</h6>
                              <p className="mb-1 text-muted small">
                                <i className="fas fa-user me-1"></i> {workshop.speaker}
                              </p>
                              <p className="mb-0 text-muted small">
                                <i className="fas fa-briefcase me-1"></i> {workshop.role}
                              </p>
                              <span className="badge mt-2" style={{ backgroundColor: month.color, color: 'white' }}>
                                <i className="fas fa-calendar me-1"></i> {workshop.date}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Objectifs */}
              <div>
                <h4 className="fw-bold mb-3" style={{ color: colors.accent }}>
                  <i className="fas fa-bullseye me-2" style={{ color: colors.primary }}></i>
                  Objectifs pédagogiques
                </h4>
                <div className="row g-2">
                  {month.objectives.map((obj, idx) => (
                    <div className="col-md-4" key={idx}>
                      <div className="d-flex align-items-center gap-2 p-2 rounded-2" style={{ backgroundColor: `${month.color}10` }}>
                        <i className="fas fa-check-circle" style={{ color: month.color }}></i>
                        <span className="small">{obj}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Informations supplémentaires */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-3" style={{ color: colors.accent }}>
              <i className="fas fa-info-circle me-2" style={{ color: colors.primary }}></i>
              Informations pratiques
            </h5>
            <div className="row g-3">
              <div className="col-md-6">
                <div className="d-flex align-items-center gap-2 p-2 rounded-2" style={{ backgroundColor: '#f8f9fa' }}>
                  <i className="fas fa-clock" style={{ color: colors.primary }}></i>
                  <span>Durée totale : 6 mois</span>
                </div>
              </div>
              <div className="col-md-6">
                <div className="d-flex align-items-center gap-2 p-2 rounded-2" style={{ backgroundColor: '#f8f9fa' }}>
                  <i className="fas fa-certificate" style={{ color: colors.primary }}></i>
                  <span>Certificat : Attestation de fin de programme</span>
                </div>
              </div>
              <div className="col-md-6">
                <div className="d-flex align-items-center gap-2 p-2 rounded-2" style={{ backgroundColor: '#f8f9fa' }}>
                  <i className="fas fa-users" style={{ color: colors.primary }}></i>
                  <span>Format : Présentiel & Ateliers pratiques</span>
                </div>
              </div>
              <div className="col-md-6">
                <div className="d-flex align-items-center gap-2 p-2 rounded-2" style={{ backgroundColor: '#f8f9fa' }}>
                  <i className="fas fa-language" style={{ color: colors.primary }}></i>
                  <span>Langues : Français, Arabe, Anglais</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .transition-all {
          transition: all 0.3s ease;
        }
        .cursor-pointer {
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

export default ProgramDetail;