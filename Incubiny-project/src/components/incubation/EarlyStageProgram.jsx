import React, { useState } from 'react';

const EarlyStageProgram = ({ userRole }) => {
  const months = [
    { number: 1, title: 'Idéation', icon: '💡', description: 'Ateliers de posture entrepreneuriale et design thinking' },
    { number: 2, title: 'Business Model & Stratégie', icon: '📊', description: 'Green BMC, vente marchande, analyse concurrentielle' },
    { number: 3, title: 'Etude de faisabilité', icon: '🔍', description: 'Propriété intellectuelle, étude financière' },
    { number: 4, title: 'Solution et Prototypage', icon: '⚙️', description: 'POC, immersion startups' },
    { number: 5, title: 'Branding', icon: '🎨', description: 'Marketing digital, techniques de communication' },
    { number: 6, title: 'Préparation à l\'incubation', icon: '🚀', description: 'Pitch, networking, business plan' }
  ];

  return (
    <div>
      <h2 style={{ color: '#2e4e79', marginBottom: '20px' }}>📅 Programme Early Stage Incubation</h2>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Accompagnement à la pré-incubation pour une période de 6 mois
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {months.map(month => (
          <div key={month.number} style={{ backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <div style={{ background: 'linear-gradient(135deg, #2e4e79 0%, #66aaaf 100%)', color: 'white', padding: '16px 20px' }}>
              <h3 style={{ margin: 0 }}>{month.icon} Mois {month.number}</h3>
              <p style={{ margin: '5px 0 0', fontSize: '14px' }}>{month.title}</p>
            </div>
            <div style={{ padding: '20px' }}>
              <p style={{ color: '#666' }}>{month.description}</p>
              {userRole === 'admin' && (
                <button style={{ marginTop: '15px', backgroundColor: '#66aaaf', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>
                  Gérer les tâches
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EarlyStageProgram;