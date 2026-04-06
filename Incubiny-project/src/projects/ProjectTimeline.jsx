import React from 'react';

const ProjectTimeline = ({ project }) => {
  const containerStyle = {
    marginTop: '30px'
  };

  const titleStyle = {
    fontSize: '20px',
    color: '#2e4e79',
    marginBottom: '20px'
  };

  const timelineStyle = {
    position: 'relative',
    paddingLeft: '30px'
  };

  const stepStyle = {
    position: 'relative',
    paddingBottom: '30px'
  };

  const stepCircleStyle = (isCompleted) => ({
    position: 'absolute',
    left: '-30px',
    top: '0',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: isCompleted ? '#28a745' : '#ddd',
    border: `2px solid ${isCompleted ? '#28a745' : '#999'}`
  });

  const stepContentStyle = {
    paddingLeft: '15px',
    borderLeft: '2px solid #e0e0e0',
    paddingBottom: '20px'
  };

  const stepNameStyle = {
    fontSize: '16px',
    fontWeight: '600',
    color: '#333',
    marginBottom: '5px'
  };

  const stepDateStyle = {
    fontSize: '12px',
    color: '#999',
    marginBottom: '5px'
  };

  const completedCount = project.timeline?.filter(step => step.completed).length || 0;
  const totalSteps = project.timeline?.length || 0;
  const progress = totalSteps > 0 ? (completedCount / totalSteps) * 100 : 0;

  return (
    <div style={containerStyle}>
      <h3 style={titleStyle}>Timeline du projet</h3>
      
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '14px', color: '#666' }}>Progression</span>
          <span style={{ fontSize: '14px', fontWeight: '600', color: '#2e4e79' }}>
            {completedCount}/{totalSteps} étapes
          </span>
        </div>
        <div style={{ 
          height: '8px', 
          backgroundColor: '#f0f0f0', 
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${progress}%`,
            height: '100%',
            backgroundColor: '#28a745',
            transition: 'width 0.3s'
          }} />
        </div>
      </div>

      <div style={timelineStyle}>
        {project.timeline?.map((step, index) => (
          <div key={index} style={stepStyle}>
            <div style={stepCircleStyle(step.completed)} />
            <div style={stepContentStyle}>
              <div style={stepNameStyle}>{step.step}</div>
              {step.date && (
                <div style={stepDateStyle}>
                  Complété le {new Date(step.date).toLocaleDateString('fr-FR')}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectTimeline;