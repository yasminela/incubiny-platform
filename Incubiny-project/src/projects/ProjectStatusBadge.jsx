import React from 'react';

const ProjectStatusBadge = ({ status }) => {
  const statusConfig = {
    idea: { label: 'Idée', color: '#66aaaf', bg: '#66aaaf20' },
    development: { label: 'En développement', color: '#2e4e79', bg: '#2e4e7920' },
    presentation: { label: 'Présentation', color: '#ba3f62', bg: '#ba3f6220' },
    validated: { label: 'Validé', color: '#28a745', bg: '#28a74520' },
    paused: { label: 'En pause', color: '#ffc107', bg: '#ffc10720' }
  };

  const config = statusConfig[status] || statusConfig.idea;
  const badgeStyle = {
    display: 'inline-block',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    backgroundColor: config.bg,
    color: config.color,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  return <span style={badgeStyle}>{config.label}</span>;
};

export default ProjectStatusBadge;