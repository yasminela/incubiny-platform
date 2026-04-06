import React, { useState } from 'react';
import TaskManagement from '../components/tasks/TaskManagement';

function ProgramTasks() {
  const [selectedMonth, setSelectedMonth] = useState(1);
  const [showTasks, setShowTasks] = useState(false);

  const months = [
    { id: 1, title: 'Idéation', description: 'Ateliers de posture entrepreneuriale et design thinking' },
    { id: 2, title: 'Business Model & Stratégie', description: 'Green BMC, vente marchande, analyse concurrentielle' },
    { id: 3, title: 'Prototypage', description: 'MVP et tests utilisateurs' },
    { id: 4, title: 'Marketing & Communication', description: 'Branding et stratégie digitale' },
    { id: 5, title: 'Financement', description: 'Préparation des pitchs et recherche d\'investisseurs' },
    { id: 6, title: 'Lancement', description: 'Préparation au lancement et suivi post-incubation' }
  ];

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="fas fa-calendar-alt text-primary me-2"></i>
          Programme Early Stage Incubation
        </h2>
        <button className="btn btn-outline-secondary" onClick={() => setShowTasks(false)}>
          <i className="fas fa-arrow-left me-2"></i>Retour
        </button>
      </div>

      {!showTasks ? (
        <>
          <div className="alert alert-info mb-4">
            <i className="fas fa-info-circle me-2"></i>
            Accompagnement à la pré-incubation pour une période de 6 mois
          </div>
          
          <div className="row">
            {months.map(month => (
              <div className="col-md-4 mb-4" key={month.id}>
                <div className="card h-100 shadow-sm">
                  <div className="card-header bg-primary text-white">
                    <h5 className="mb-0">Mois {month.id}</h5>
                  </div>
                  <div className="card-body">
                    <h6 className="fw-bold">{month.title}</h6>
                    <p className="text-muted small">{month.description}</p>
                  </div>
                  <div className="card-footer bg-white">
                    <button 
                      className="btn btn-primary w-100"
                      onClick={() => {
                        setSelectedMonth(month.id);
                        setShowTasks(true);
                      }}
                    >
                      <i className="fas fa-tasks me-2"></i>Gérer les tâches
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <TaskManagement 
          program="early_stage" 
          month={selectedMonth} 
          onClose={() => setShowTasks(false)} 
        />
      )}
    </div>
  );
}

export default ProgramTasks;