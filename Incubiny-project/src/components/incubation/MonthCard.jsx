import React, { useState } from 'react';
import DocumentUpload from './DocumentUpload';

const MonthCard = ({ month, userRole, projectId, onUpdate }) => {
  const [showDocuments, setShowDocuments] = useState(false);

  const cardStyle = {
    backgroundColor: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s'
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #2e4e79 0%, #66aaaf 100%)',
    color: 'white',
    padding: '15px 20px'
  };

  const contentStyle = {
    padding: '20px'
  };

  const workshopStyle = {
    padding: '10px 0',
    borderBottom: '1px solid #f0f0f0'
  };

  const workshopNameStyle = {
    fontWeight: '600',
    color: '#2e4e79',
    marginBottom: '5px'
  };

  const speakerStyle = {
    fontSize: '12px',
    color: '#666'
  };

  const badgeStyle = (type) => ({
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '10px',
    fontWeight: '600',
    marginLeft: '8px',
    backgroundColor: type === 'workshop' ? '#66aaaf20' : type === 'practical' ? '#ba3f6220' : '#2e4e7920',
    color: type === 'workshop' ? '#2e4e79' : type === 'practical' ? '#ba3f62' : '#2e4e79'
  });

  const buttonStyle = {
    backgroundColor: '#ba3f62',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600',
    marginTop: '15px',
    width: '100%'
  };

  const getBadgeText = (type) => {
    switch(type) {
      case 'workshop': return 'Atelier';
      case 'practical': return 'Pratique';
      case 'immersion': return 'Immersion';
      case 'networking': return 'Networking';
      case 'pitch': return 'Pitch';
      default: return type;
    }
  };

  return (
    <div style={cardStyle}>
      <div style={headerStyle}>
        <h3 style={{ margin: 0, fontSize: '18px' }}>
          Mois {month.number}
        </h3>
        <p style={{ margin: '5px 0 0', fontSize: '14px', opacity: 0.9 }}>
          {month.title}
        </p>
      </div>
      <div style={contentStyle}>
        {month.workshops.map((workshop, idx) => (
          <div key={idx} style={workshopStyle}>
            <div style={workshopNameStyle}>
              {workshop.name}
              <span style={badgeStyle(workshop.type)}>
                {getBadgeText(workshop.type)}
              </span>
            </div>
            <div style={speakerStyle}>🎤 {workshop.speaker}</div>
          </div>
        ))}

        <button
          style={buttonStyle}
          onClick={() => setShowDocuments(!showDocuments)}
        >
          {showDocuments ? '📄 Masquer les documents' : '📄 Documents à déposer'}
        </button>

        {showDocuments && (
          <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '2px solid #f0f0f0' }}>
            {month.documents.map((doc, idx) => (
              <div key={idx} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 0',
                borderBottom: '1px solid #f0f0f0'
              }}>
                <span style={{ fontSize: '13px' }}>{doc}</span>
                {userRole === 'project_holder' && (
                  <DocumentUpload
                    documentName={doc}
                    month={month.number}
                    projectId={projectId}
                    onUpload={onUpdate}
                  />
                )}
                {userRole === 'admin' && (
                  <span style={{ fontSize: '11px', color: '#ffc107' }}>En attente</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MonthCard;