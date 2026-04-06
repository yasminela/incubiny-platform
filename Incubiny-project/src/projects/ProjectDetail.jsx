import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProjectStatusBadge from './ProjectStatusBadge';

const ProjectDetail = ({ userRole }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProject(response.data);
      setLoading(false);
    } catch (err) {
      setError('Projet non trouvé');
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        navigate('/projects');
      } catch (error) {
        console.error('Erreur suppression:', error);
      }
    }
  };

  const containerStyle = {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '20px'
  };

  const headerStyle = {
    background: 'white',
    borderRadius: '12px',
    padding: '30px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  };

  const titleStyle = {
    fontSize: '28px',
    color: '#2e4e79',
    marginBottom: '10px'
  };

  const sectionStyle = {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  };

  const sectionTitleStyle = {
    fontSize: '20px',
    color: '#2e4e79',
    marginBottom: '15px',
    paddingBottom: '10px',
    borderBottom: '2px solid #f0f0f0'
  };

  const infoRowStyle = {
    display: 'flex',
    padding: '10px 0',
    borderBottom: '1px solid #f0f0f0'
  };

  const infoLabelStyle = {
    width: '150px',
    fontWeight: '600',
    color: '#666'
  };

  const infoValueStyle = {
    flex: 1,
    color: '#333'
  };

  const buttonGroupStyle = {
    display: 'flex',
    gap: '10px',
    marginTop: '20px'
  };

  const buttonStyle = {
    padding: '8px 16px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'background-color 0.2s'
  };

  const editButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#2e4e79',
    color: 'white'
  };

  const deleteButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#ba3f62',
    color: 'white'
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: '#ba3f62' }}>
        {error}
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <h1 style={titleStyle}>{project.name}</h1>
          <ProjectStatusBadge status={project.status} />
        </div>
      </div>

      <div style={sectionStyle}>
        <h3 style={sectionTitleStyle}>Informations générales</h3>
        <div style={infoRowStyle}>
          <div style={infoLabelStyle}>Description</div>
          <div style={infoValueStyle}>{project.description || 'Aucune description'}</div>
        </div>
        <div style={infoRowStyle}>
          <div style={infoLabelStyle}>Technologies</div>
          <div style={infoValueStyle}>
            {project.technologies?.length > 0 ? project.technologies.join(', ') : 'Non spécifié'}
          </div>
        </div>
        <div style={infoRowStyle}>
          <div style={infoLabelStyle}>Taille de l'équipe</div>
          <div style={infoValueStyle}>{project.teamSize} personne(s)</div>
        </div>
        <div style={infoRowStyle}>
          <div style={infoLabelStyle}>Date de début</div>
          <div style={infoValueStyle}>{new Date(project.startDate).toLocaleDateString('fr-FR')}</div>
        </div>
        {project.expectedEndDate && (
          <div style={infoRowStyle}>
            <div style={infoLabelStyle}>Date de fin prévue</div>
            <div style={infoValueStyle}>{new Date(project.expectedEndDate).toLocaleDateString('fr-FR')}</div>
          </div>
        )}
      </div>

      <div style={buttonGroupStyle}>
        <button 
          onClick={() => navigate(`/projects/${id}/edit`)}
          style={editButtonStyle}
        >
          Modifier le projet
        </button>
        <button 
          onClick={handleDelete}
          style={deleteButtonStyle}
        >
          Supprimer le projet
        </button>
      </div>
    </div>
  );
};

export default ProjectDetail;