import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ProjectForm = ({ isEdit = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    technologies: '',
    teamSize: 1,
    expectedEndDate: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit && id) {
      fetchProject();
    }
  }, [isEdit, id]);

  const fetchProject = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const project = response.data;
      setFormData({
        name: project.name,
        description: project.description || '',
        technologies: project.technologies?.join(', ') || '',
        teamSize: project.teamSize || 1,
        expectedEndDate: project.expectedEndDate ? project.expectedEndDate.split('T')[0] : ''
      });
    } catch (err) {
      setError('Erreur lors du chargement du projet');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const projectData = {
        ...formData,
        technologies: formData.technologies.split(',').map(t => t.trim()).filter(t => t)
      };

      if (isEdit && id) {
        await axios.put(`http://localhost:5000/api/projects/${id}`, projectData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('http://localhost:5000/api/projects', projectData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      navigate('/projects');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la sauvegarde');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px' }}>
      <div style={{ background: 'white', borderRadius: '12px', padding: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h1 style={{ fontSize: '24px', color: '#2e4e79', marginBottom: '20px' }}>
          {isEdit ? 'Modifier le projet' : 'Créer un nouveau projet'}
        </h1>
        {error && <div style={{ backgroundColor: '#ffe6e6', color: '#ba3f62', padding: '10px', borderRadius: '6px', marginBottom: '20px' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <input type="text" name="name" placeholder="Nom du projet *" value={formData.name} onChange={handleChange} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px', marginBottom: '20px' }} />
          <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px', marginBottom: '20px', minHeight: '100px' }} />
          <input type="text" name="technologies" placeholder="Technologies (séparées par des virgules)" value={formData.technologies} onChange={handleChange} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px', marginBottom: '20px' }} />
          <input type="number" name="teamSize" placeholder="Taille équipe" value={formData.teamSize} onChange={handleChange} min="1" style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px', marginBottom: '20px' }} />
          <input type="date" name="expectedEndDate" value={formData.expectedEndDate} onChange={handleChange} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px', marginBottom: '20px' }} />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" disabled={loading} style={{ backgroundColor: '#ba3f62', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', flex: 1 }}>{loading ? 'Enregistrement...' : (isEdit ? 'Modifier' : 'Créer')}</button>
            <button type="button" onClick={() => navigate('/projects')} style={{ backgroundColor: '#f0f0f0', color: '#666', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', flex: 1 }}>Annuler</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;