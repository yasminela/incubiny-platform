import React, { useState } from 'react';

const ProjectCard = ({ project, onValidate, onReject }) => {
  const [showDetails, setShowDetails] = useState(false);

  const cardStyle = {
    backgroundColor: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  };

  const headerStyle = {
    backgroundColor: '#2e4e79',
    color: 'white',
    padding: '15px 20px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  };

  const contentStyle = {
    padding: '20px'
  };

  const docRowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid #f0f0f0'
  };

  const statusBadgeStyle = (status) => ({
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    backgroundColor: status === 'validated' ? '#d4edda' : status === 'deposited' ? '#fff3cd' : '#f8d7da',
    color: status === 'validated' ? '#155724' : status === 'deposited' ? '#856404' : '#721c24'
  });

  const buttonStyle = {
    backgroundColor: '#66aaaf',
    color: 'white',
    border: 'none',
    padding: '5px 10px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    marginRight: '5px'
  };

  const rejectButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#dc3545'
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'validated': return '✅ Validé';
      case 'deposited': return '📄 Déposé';
      case 'rejected': return '❌ Rejeté';
      default: return '⏳ En attente';
    }
  };

  return (
    <div style={cardStyle}>
      <div style={headerStyle} onClick={() => setShowDetails(!showDetails)}>
        <span style={{ fontWeight: '600' }}>{project.name}</span>
        <span>{showDetails ? '▲' : '▼'}</span>
      </div>
      {showDetails && (
        <div style={contentStyle}>
          <p><strong>Porteur:</strong> {project.holderName}</p>
          <p><strong>Email:</strong> {project.email}</p>
          <p><strong>Projet:</strong> {project.projectName}</p>
          
          <h4 style={{ marginTop: '15px', marginBottom: '10px', color: '#2e4e79' }}>Documents</h4>
          {project.documents?.map((doc, idx) => (
            <div key={idx} style={docRowStyle}>
              <div>
                <strong>{doc.name}</strong>
                <div style={{ marginTop: '4px' }}>
                  <span style={statusBadgeStyle(doc.status)}>
                    {getStatusText(doc.status)}
                  </span>
                </div>
              </div>
              {doc.status === 'deposited' && (
                <div>
                  <button onClick={() => onValidate(doc.id)} style={buttonStyle}>
                    ✓ Valider
                  </button>
                  <button onClick={() => onReject(doc.id)} style={rejectButtonStyle}>
                    ✗ Rejeter
                  </button>
                </div>
              )}
              {doc.url && (
                <a href={doc.url} target="_blank" rel="noopener noreferrer" style={{ color: '#ba3f62', fontSize: '12px' }}>
                  Voir
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectCard;