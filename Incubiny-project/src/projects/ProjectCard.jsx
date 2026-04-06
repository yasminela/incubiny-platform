import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProjectStatusBadge from './ProjectStatusBadge';

const ProjectCard = ({ project }) => {
  const navigate = useNavigate();

  const cardStyle = {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    border: '1px solid #e0e0e0'
  };

  const handleClick = () => {
    navigate(`/projects/${project._id}`);
  };

  return (
    <div style={cardStyle} onClick={handleClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
        <h3 style={{ margin: 0, fontSize: '18px', color: '#2e4e79' }}>{project.name}</h3>
        <ProjectStatusBadge status={project.status} />
      </div>
      <p style={{ color: '#666', fontSize: '14px', marginBottom: '16px', lineHeight: '1.5' }}>
        {project.description?.substring(0, 120)}
        {project.description?.length > 120 && '...'}
      </p>
      <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#999', marginTop: '12px' }}>
        {project.technologies?.length > 0 && <span>💻 {project.technologies.slice(0, 3).join(', ')}</span>}
        <span>📅 {new Date(project.createdAt).toLocaleDateString('fr-FR')}</span>
      </div>
      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f0f0f0', fontSize: '12px', color: '#ba3f62' }}>
        Cliquez pour voir les détails →
      </div>
    </div>
  );
};

export default ProjectCard;