import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MonthCard from './MonthCard';
import LoadingSpinner from '../common/LoadingSpinner';

const IncubationProgram = ({ userRole, projectId }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalHolders: 0,
    documentsDeposited: 0,
    documentsValidated: 0
  });

  const months = [
    {
      number: 1,
      title: 'Idéation',
      workshops: [
        { name: 'Atelier « Posture entrepreneuriale »', speaker: 'Mme Lamine Ben Ammar', type: 'workshop' },
        { name: 'Atelier « Design Thinking »', speaker: 'Mme Samah Chemsi', type: 'workshop' }
      ],
      documents: ['Formulaire pré-atelier', 'Formulaire post-atelier']
    },
    {
      number: 2,
      title: 'Business Model & Stratégie (BMC)',
      workshops: [
        { name: 'Atelier « Green BMC »', speaker: 'Mme Doray Fekri', type: 'workshop' },
        { name: 'Vente marchande', speaker: 'J. Mamouchi & M.Chammoun', type: 'practical' }
      ],
      documents: ['Formulaire pré-atelier', 'Formulaire post-atelier', 'Déposer BMC', 'Déposer base de données']
    },
    {
      number: 3,
      title: 'Etude de faisabilité',
      workshops: [
        { name: 'Initiation à la Propriété Intellectuelle', speaker: 'Mme Valérie Ben Slimon', type: 'workshop' },
        { name: 'Etude de faisabilité financière', speaker: 'Mme Lamine Ben Ammar', type: 'workshop' }
      ],
      documents: ['Étude de faisabilité', 'Dossier de demande d\'aide']
    },
    {
      number: 4,
      title: 'Solution et Prototypage',
      workshops: [
        { name: 'Atelier « POC Theme Vendor »', speaker: 'LIAACentre', type: 'workshop' },
        { name: 'Immersion avec des startups', speaker: 'Pépinière S27', type: 'immersion' }
      ],
      documents: ['Prototype', 'Documentation technique']
    },
    {
      number: 5,
      title: 'Branding',
      workshops: [
        { name: 'Introduction au marketing digital', speaker: 'L. Massaroni', type: 'workshop' },
        { name: 'Atelier « Techniques de communication »', speaker: 'Mme Lamine Ben Ammar', type: 'workshop' }
      ],
      documents: ['Stratégie marketing', 'Branding guide']
    },
    {
      number: 6,
      title: 'Préparation à l\'incubation',
      workshops: [
        { name: 'Atelier « Pré-incubation »', speaker: 'Coaching individuel', type: 'workshop' },
        { name: 'Networking avec investisseurs', speaker: 'Réseau S27', type: 'networking' },
        { name: 'Pitch devant un comité d\'experts', speaker: 'Comité d\'évaluation', type: 'pitch' }
      ],
      documents: ['Pitch deck', 'Business plan final']
    }
  ];

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/incubation/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement stats:', error);
      setLoading(false);
    }
  };

  const containerStyle = {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '20px'
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #ba3f62 0%, #66aaaf 100%)',
    color: 'white',
    padding: '40px',
    borderRadius: '16px',
    marginBottom: '30px',
    textAlign: 'center'
  };

  const statsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  };

  const statCardStyle = {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  };

  const statNumberStyle = {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#ba3f62',
    marginBottom: '5px'
  };

  const monthsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '20px'
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={{ fontSize: '28px', marginBottom: '10px' }}>
          Programme Early Stage Incubation
        </h1>
        <p style={{ fontSize: '16px', opacity: 0.9 }}>
          Accompagnement à la pré-incubation pour une période de 6 mois
        </p>
      </div>

      <div style={statsGridStyle}>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.totalProjects || 3}</div>
          <div>Projets</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.totalHolders || 9}</div>
          <div>Porteurs de projets</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.documentsDeposited || 5}</div>
          <div>Documents déposés</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.documentsValidated || 4}</div>
          <div>Documents validés</div>
        </div>
      </div>

      <div style={monthsGridStyle}>
        {months.map(month => (
          <MonthCard
            key={month.number}
            month={month}
            userRole={userRole}
            projectId={projectId}
            onUpdate={fetchStats}
          />
        ))}
      </div>
    </div>
  );
};

export default IncubationProgram;