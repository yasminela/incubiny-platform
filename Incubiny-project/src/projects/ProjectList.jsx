import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ProjectCard from './ProjectCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ProjectList = ({ userRole }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/projects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(response.data);
      setLoading(false);
    } catch (err) {
      setError('Erreur lors du chargement des projets');
      setLoading(false);
    }
  };

  const filteredProjects = projects.filter(project => {
    if (filter === 'all') return true;
    return project.status === filter;
  });

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '24px', color: '#2e4e79' }}>Mes Projets</h1>
        {userRole === 'project_holder' && (
          <button onClick={() => navigate('/projects/new')} style={{ backgroundColor: '#ba3f62', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer' }}>
            + Nouveau Projet
          </button>
        )}
      </div>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        {['all', 'idea', 'development', 'presentation', 'validated'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '8px 16px', backgroundColor: filter === f ? '#ba3f62' : 'white', color: filter === f ? 'white' : '#666', border: '1px solid #ddd', borderRadius: '20px', cursor: 'pointer' }}>
            {f === 'all' ? 'Tous' : f === 'idea' ? 'Idées' : f === 'development' ? 'En développement' : f === 'presentation' ? 'Présentation' : 'Validés'}
          </button>
        ))}
      </div>
      {error && <div style={{ color: '#ba3f62', textAlign: 'center' }}>{error}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
        {filteredProjects.map(project => <ProjectCard key={project._id} project={project} />)}
      </div>
    </div>
  );
};

export default ProjectList;