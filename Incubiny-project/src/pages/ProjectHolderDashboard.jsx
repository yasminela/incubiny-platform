import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StartupHeader from '../components/common/StartupHeader';
import NotificationBell from '../components/common/NotificationBell';

const ProjectHolderDashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState({
    totalProjects: 0,
    documentsDeposited: 0,
    documentsValidated: 0,
    pendingDocuments: 0,
    tasksPending: 0,
    tasksCompleted: 0
  });
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    technologies: '',
    teamSize: 1,
    expectedEndDate: ''
  });

  const months = [
    {
      number: 1,
      title: 'Idéation',
      icon: '💡',
      workshops: [
        { name: 'Atelier « Posture entrepreneuriale »', speaker: 'Mme Lamine Ben Ammar', date: '15 Mars 2024', time: '09:00-12:00' },
        { name: 'Atelier « Design Thinking »', speaker: 'Mme Samah Chemsi', date: '22 Mars 2024', time: '09:00-12:00' }
      ],
      documents: ['Formulaire pré-atelier', 'Formulaire post-atelier', 'Idéation Canvas'],
      resources: ['Guide Idéation PDF', 'Template Canvas']
    },
    {
      number: 2,
      title: 'Business Model & Stratégie',
      icon: '📊',
      workshops: [
        { name: 'Atelier « Green BMC »', speaker: 'Mme Doray Fekri', date: '5 Avril 2024', time: '09:00-12:00' },
        { name: 'Vente marchande', speaker: 'J. Mamouchi & M.Chammoun', date: '12 Avril 2024', time: '14:00-17:00' }
      ],
      documents: ['BMC', 'Base de données', 'Analyse concurrentielle'],
      resources: ['Template BMC', 'Guide Stratégie']
    },
    {
      number: 3,
      title: 'Etude de faisabilité',
      icon: '🔍',
      workshops: [
        { name: 'Initiation à la Propriété Intellectuelle', speaker: 'Mme Valérie Ben Slimon', date: '3 Mai 2024', time: '09:00-12:00' },
        { name: 'Etude de faisabilité financière', speaker: 'Mme Lamine Ben Ammar', date: '10 Mai 2024', time: '14:00-17:00' }
      ],
      documents: ['Étude de faisabilité', 'Dossier de demande d\'aide', 'Plan financier'],
      resources: ['Template Étude', 'Guide Financement']
    },
    {
      number: 4,
      title: 'Solution et Prototypage',
      icon: '⚙️',
      workshops: [
        { name: 'Atelier « POC Theme Vendor »', speaker: 'LIAACentre', date: '7 Juin 2024', time: '09:00-17:00' },
        { name: 'Immersion avec des startups', speaker: 'Pépinière S27', date: '14 Juin 2024', time: '10:00-16:00' }
      ],
      documents: ['Prototype fonctionnel', 'Documentation technique', 'Maquettes'],
      resources: ['Guide Prototypage', 'Outils recommandés']
    },
    {
      number: 5,
      title: 'Branding',
      icon: '🎨',
      workshops: [
        { name: 'Introduction au marketing digital', speaker: 'L. Massaroni', date: '5 Juillet 2024', time: '09:00-12:00' },
        { name: 'Atelier « Techniques de communication »', speaker: 'Mme Lamine Ben Ammar', date: '12 Juillet 2024', time: '14:00-17:00' }
      ],
      documents: ['Stratégie marketing', 'Branding guide', 'Présentation commerciale'],
      resources: ['Template Branding', 'Guide Marketing']
    },
    {
      number: 6,
      title: 'Préparation à l\'incubation',
      icon: '🚀',
      workshops: [
        { name: 'Atelier « Pré-incubation »', speaker: 'Coaching individuel', date: '2 Août 2024', time: 'Sur RDV' },
        { name: 'Networking avec investisseurs', speaker: 'Réseau S27', date: '9 Août 2024', time: '18:00-21:00' },
        { name: 'Pitch devant un comité d\'experts', speaker: 'Comité d\'évaluation', date: '16 Août 2024', time: '14:00-18:00' }
      ],
      documents: ['Pitch deck', 'Business plan final', 'Dossier d\'incubation'],
      resources: ['Template Pitch', 'Guide Business Plan']
    }
  ];

  useEffect(() => {
    fetchProfile();
    fetchProjects();
    fetchNotifications();
    fetchTasks();
    fetchDocuments();
    const interval = setInterval(() => {
      fetchNotifications();
      fetchTasks();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement profil:', error);
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/projects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(response.data);
      setStats(prev => ({ ...prev, totalProjects: response.data.length }));
      if (response.data.length > 0 && !selectedProject) {
        setSelectedProject(response.data[0]);
      }
    } catch (error) {
      console.error('Erreur chargement projets:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const [notifRes, countRes] = await Promise.all([
        axios.get('http://localhost:5000/api/notifications', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/notifications/unread/count', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setNotifications(notifRes.data);
      setUnreadCount(countRes.data.count);
    } catch (error) {
      console.error('Erreur chargement notifications:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(response.data);
      const pending = response.data.filter(t => t.status === 'pending' || t.status === 'rejected').length;
      const completed = response.data.filter(t => t.status === 'validated').length;
      setStats(prev => ({ ...prev, tasksPending: pending, tasksCompleted: completed }));
    } catch (error) {
      console.error('Erreur chargement tâches:', error);
    }
  };

  const fetchDocuments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/documents', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDocuments(response.data);
      const deposited = response.data.filter(d => d.status === 'pending').length;
      const validated = response.data.filter(d => d.status === 'validated').length;
      setStats(prev => ({ ...prev, documentsDeposited: deposited, documentsValidated: validated, pendingDocuments: deposited }));
    } catch (error) {
      console.error('Erreur chargement documents:', error);
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.name) {
      alert('Veuillez saisir un nom de projet');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const projectData = {
        name: newProject.name,
        description: newProject.description,
        technologies: newProject.technologies.split(',').map(t => t.trim()).filter(t => t),
        teamSize: parseInt(newProject.teamSize) || 1,
        expectedEndDate: newProject.expectedEndDate || null
      };

      await axios.post('http://localhost:5000/api/projects', projectData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('✅ Projet créé avec succès !');
      setShowProjectModal(false);
      setNewProject({
        name: '',
        description: '',
        technologies: '',
        teamSize: 1,
        expectedEndDate: ''
      });
      fetchProjects();
    } catch (error) {
      console.error('Erreur création projet:', error);
      alert(error.response?.data?.error || '❌ Erreur lors de la création du projet');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitTask = async (taskId, file) => {
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('document', file);

    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/tasks/${taskId}/submit`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      alert('✅ Document soumis avec succès !');
      fetchTasks();
    } catch (error) {
      alert(error.response?.data?.error || '❌ Erreur lors de la soumission');
    } finally {
      setUploading(false);
    }
  };

  const getNotificationIcon = (type) => {
    switch(type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return '🔔';
    }
  };

  const getNotificationBg = (type, read) => {
    if (read) return '#f9f9f9';
    switch(type) {
      case 'success': return '#d4edda';
      case 'warning': return '#fff3cd';
      case 'error': return '#f8d7da';
      default: return '#e3f2fd';
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      pending: { label: '⏳ En attente', color: '#ffc107', bg: '#fff3cd' },
      submitted: { label: '📄 Soumis', color: '#17a2b8', bg: '#d1ecf1' },
      validated: { label: '✅ Validé', color: '#28a745', bg: '#d4edda' },
      rejected: { label: '❌ Rejeté', color: '#dc3545', bg: '#f8d7da' }
    };
    const c = config[status] || config.pending;
    return (
      <span style={{
        display: 'inline-block',
        padding: '4px 12px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '600',
        backgroundColor: c.bg,
        color: c.color
      }}>
        {c.label}
      </span>
    );
  };

  const getDeadlineStatus = (task) => {
    const deadline = task.newEndDate || task.endDate;
    const now = new Date();
    const end = new Date(deadline);
    const daysLeft = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) return { color: '#dc3545', text: '⚠️ Date dépassée' };
    if (daysLeft <= 3) return { color: '#ffc107', text: `⏰ ${daysLeft} jour(s) restant` };
    return { color: '#28a745', text: `📅 ${daysLeft} jour(s) restant` };
  };

  const tabButtonStyle = (isActive) => ({
    padding: '10px 20px',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: isActive ? '3px solid #ba3f62' : 'none',
    color: isActive ? '#ba3f62' : '#666',
    cursor: 'pointer',
    fontWeight: isActive ? '600' : '400',
    fontSize: '15px'
  });

  const containerStyle = {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '20px'
  };

  const welcomeCardStyle = {
    background: 'linear-gradient(135deg, #ba3f62 0%, #66aaaf 100%)',
    borderRadius: '20px',
    padding: '32px',
    color: 'white',
    marginBottom: '30px'
  };

  const statsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '20px',
    marginBottom: '40px'
  };

  const statCardStyle = {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    textAlign: 'center'
  };

  const statNumberStyle = {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#ba3f62',
    marginBottom: '5px'
  };

  const sectionTitleStyle = {
    fontSize: '24px',
    color: '#2e4e79',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  };

  const monthsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '20px',
    marginBottom: '40px'
  };

  const monthCardStyle = {
    backgroundColor: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  };

  const monthHeaderStyle = {
    background: 'linear-gradient(135deg, #2e4e79 0%, #66aaaf 100%)',
    color: 'white',
    padding: '16px 20px'
  };

  const monthContentStyle = {
    padding: '20px'
  };

  const workshopStyle = {
    padding: '12px 0',
    borderBottom: '1px solid #f0f0f0'
  };

  const workshopNameStyle = {
    fontWeight: '600',
    color: '#2e4e79',
    marginBottom: '4px'
  };

  const workshopSpeakerStyle = {
    fontSize: '12px',
    color: '#66aaaf'
  };

  const workshopDateStyle = {
    fontSize: '11px',
    color: '#999',
    marginTop: '4px'
  };

  const deliverablesStyle = {
    marginTop: '16px',
    paddingTop: '12px',
    borderTop: '1px solid #e0e0e0'
  };

  const deliverableTagStyle = {
    display: 'inline-block',
    padding: '4px 12px',
    backgroundColor: '#e8f4f5',
    color: '#66aaaf',
    borderRadius: '20px',
    fontSize: '12px',
    marginRight: '8px',
    marginBottom: '8px'
  };

  const projectsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
    marginBottom: '40px'
  };

  const projectCardStyle = {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    borderLeft: '4px solid #ba3f62',
    cursor: 'pointer',
    transition: 'transform 0.2s'
  };

  const createProjectButtonStyle = {
    backgroundColor: '#ba3f62',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  };

  const modalOverlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
  };

  const modalStyle = {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '30px',
    width: '90%',
    maxWidth: '500px',
    maxHeight: '90vh',
    overflow: 'auto'
  };

  const formGroupStyle = {
    marginBottom: '15px'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '5px',
    fontWeight: '600',
    color: '#333',
    fontSize: '13px'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box'
  };

  const addButtonStyle = {
    backgroundColor: '#ba3f62',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    flex: 1
  };

  const deleteButtonStyle = {
    backgroundColor: '#f0f0f0',
    color: '#666',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    flex: 1
  };

  const notificationDropdownStyle = {
    position: 'absolute',
    top: '45px',
    right: '0',
    width: '380px',
    maxHeight: '400px',
    overflowY: 'auto',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    zIndex: 1000
  };

  const notificationItemStyle = (notif) => ({
    padding: '12px 16px',
    borderBottom: '1px solid #f0f0f0',
    backgroundColor: notif.read ? 'white' : getNotificationBg(notif.type, notif.read),
    cursor: 'pointer'
  });

  const headerStyle = {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '20px 30px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap'
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <StartupHeader 
        title="Inspiring Tech Startup"
        subtitle="Startup Incubator Platform"
      />

      <div style={headerStyle}>
        <div>
          <h1 style={{ fontSize: '24px', color: '#2e4e79', marginBottom: '5px' }}>
            Dashboard Porteur de Projet
          </h1>
          <p style={{ color: '#666' }}>
            Bienvenue, {user?.firstName} {user?.lastName} !
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <NotificationBell />
          <Link to="/profile" style={{
            backgroundColor: '#66aaaf',
            color: 'white',
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600'
          }}>
            ✏️ Mon Profil
          </Link>
        </div>
      </div>

      <div style={statsGridStyle}>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.totalProjects || 0}</div>
          <div>Mes projets</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.documentsDeposited || 0}</div>
          <div>Documents déposés</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.documentsValidated || 0}</div>
          <div>Documents validés</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.pendingDocuments || 0}</div>
          <div>Documents à déposer</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.tasksPending || 0}</div>
          <div>Tâches à faire</div>
        </div>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{stats.tasksCompleted || 0}</div>
          <div>Tâches terminées</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', borderBottom: '2px solid #e0e0e0', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('profile')} style={tabButtonStyle(activeTab === 'profile')}>
          👤 Mon Profil
        </button>
        <button onClick={() => setActiveTab('projects')} style={tabButtonStyle(activeTab === 'projects')}>
          📁 Mes Projets ({projects.length})
        </button>
        <button onClick={() => setActiveTab('tasks')} style={tabButtonStyle(activeTab === 'tasks')}>
          📋 Mes Tâches ({stats.tasksPending})
        </button>
        <button onClick={() => setActiveTab('program')} style={tabButtonStyle(activeTab === 'program')}>
          📅 Programme Incubation
        </button>
        <button onClick={() => setActiveTab('documents')} style={tabButtonStyle(activeTab === 'documents')}>
          📄 Mes Documents ({documents.length})
        </button>
      </div>

      {activeTab === 'profile' && (
        <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: '#2e4e79', marginBottom: '20px' }}>Mes informations</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div><strong>Email:</strong> {user?.email}</div>
            <div><strong>Téléphone:</strong> {user?.phone || 'Non renseigné'}</div>
            <div><strong>École:</strong> {user?.school || 'Non renseignée'}</div>
            <div><strong>Compétences:</strong> {user?.skills || 'Non renseignées'}</div>
            <div><strong>Expérience:</strong> {user?.experience || 'Non renseignée'}</div>
            <div><strong>Formation:</strong> {user?.education || 'Non renseignée'}</div>
          </div>
          {user?.bio && (
            <div style={{ marginTop: '20px' }}>
              <strong>Biographie:</strong>
              <p style={{ marginTop: '8px', color: '#666' }}>{user.bio}</p>
            </div>
          )}
          {(user?.portfolio || user?.linkedin || user?.github) && (
            <div style={{ marginTop: '20px' }}>
              <strong>Liens:</strong>
              <div style={{ display: 'flex', gap: '15px', marginTop: '10px', flexWrap: 'wrap' }}>
                {user?.portfolio && <a href={user.portfolio} target="_blank" rel="noopener noreferrer" style={{ color: '#ba3f62' }}>🔗 Portfolio</a>}
                {user?.linkedin && <a href={user.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: '#ba3f62' }}>💼 LinkedIn</a>}
                {user?.github && <a href={user.github} target="_blank" rel="noopener noreferrer" style={{ color: '#ba3f62' }}>🐙 GitHub</a>}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'projects' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ color: '#2e4e79' }}>Mes Projets</h3>
            <button onClick={() => setShowProjectModal(true)} style={createProjectButtonStyle}>
              + Créer un projet
            </button>
          </div>

          {projects.length === 0 ? (
            <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '60px', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚀</div>
              <h3 style={{ color: '#2e4e79', marginBottom: '8px' }}>Vous n'avez pas encore de projet</h3>
              <p style={{ color: '#666', marginBottom: '20px' }}>Créez votre premier projet pour commencer votre aventure d'incubation !</p>
              <button onClick={() => setShowProjectModal(true)} style={createProjectButtonStyle}>
                + Créer mon premier projet
              </button>
            </div>
          ) : (
            <div style={projectsGridStyle}>
              {projects.map(project => (
                <div key={project._id} style={projectCardStyle}>
                  <h4 style={{ color: '#2e4e79', marginBottom: '8px', fontSize: '16px' }}>{project.name}</h4>
                  <p style={{ color: '#666', fontSize: '13px', marginBottom: '12px' }}>
                    {project.description?.substring(0, 100) || 'Aucune description'}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      backgroundColor: '#fff3cd',
                      color: '#856404'
                    }}>
                      {project.status === 'idea' ? '💡 Idée' : 
                       project.status === 'development' ? '⚙️ En développement' :
                       project.status === 'presentation' ? '🎤 Présentation' : '📋 En cours'}
                    </span>
                    <Link to={`/projects/${project._id}`} style={{ color: '#66aaaf', fontSize: '12px', textDecoration: 'none' }}>
                      Voir détails →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'tasks' && (
        <div>
          <h2 style={{ color: '#2e4e79', marginBottom: '20px' }}>📋 Mes tâches</h2>
          {tasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '12px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
              <p style={{ color: '#666' }}>Aucune tâche pour le moment.</p>
            </div>
          ) : (
            tasks.map(task => {
              const deadline = getDeadlineStatus(task);
              const isOverdue = new Date() > new Date(task.newEndDate || task.endDate);
              
              return (
                <div key={task._id} style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  borderLeft: `4px solid ${task.status === 'validated' ? '#28a745' : task.status === 'rejected' ? '#dc3545' : '#ba3f62'}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                    <h3 style={{ margin: 0, color: '#2e4e79', fontSize: '18px' }}>{task.title}</h3>
                    {getStatusBadge(task.status)}
                  </div>

                  {task.description && (
                    <p style={{ color: '#666', marginBottom: '12px' }}>{task.description}</p>
                  )}

                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    paddingTop: '12px',
                    borderTop: '1px solid #f0f0f0'
                  }}>
                    <div>
                      <span style={{ fontSize: '13px', color: deadline.color }}>{deadline.text}</span>
                      <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                        À rendre avant le {new Date(task.newEndDate || task.endDate).toLocaleDateString('fr-FR')}
                      </div>
                    </div>

                    {(task.status === 'pending' || task.status === 'rejected') && !isOverdue && (
                      <div>
                        <input
                          type="file"
                          id={`file-${task._id}`}
                          style={{ display: 'none' }}
                          onChange={(e) => handleSubmitTask(task._id, e.target.files[0])}
                          accept=".pdf,.doc,.docx,.jpg,.png"
                        />
                        <button
                          onClick={() => document.getElementById(`file-${task._id}`).click()}
                          disabled={uploading}
                          style={{
                            backgroundColor: '#66aaaf',
                            color: 'white',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '600'
                          }}
                        >
                          📤 {task.status === 'rejected' ? 'Résoumettre' : 'Soumettre'}
                        </button>
                      </div>
                    )}

                    {task.status === 'rejected' && task.rejectionReason && (
                      <div style={{ fontSize: '12px', backgroundColor: '#f8d7da', padding: '8px', borderRadius: '6px', maxWidth: '300px' }}>
                        <strong style={{ color: '#dc3545' }}>Motif du rejet :</strong>
                        <p style={{ margin: '5px 0 0', color: '#721c24' }}>{task.rejectionReason}</p>
                        {task.feedback && (
                          <p style={{ margin: '8px 0 0', color: '#ba3f62', fontSize: '11px' }}>
                            💬 Feedback: {task.feedback}
                          </p>
                        )}
                      </div>
                    )}

                    {task.status === 'validated' && task.feedback && (
                      <div style={{ fontSize: '12px', backgroundColor: '#d4edda', padding: '8px', borderRadius: '6px' }}>
                        <strong style={{ color: '#155724' }}>Feedback:</strong> {task.feedback}
                      </div>
                    )}

                    {task.documents && task.documents.length > 0 && (
                      <a href={`http://localhost:5000${task.documents[0].fileUrl}`} target="_blank" rel="noopener noreferrer" style={{ color: '#66aaaf', fontSize: '12px' }}>
                        📄 Voir mon document
                      </a>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'program' && (
        <>
          <div style={sectionTitleStyle}>
            <span>📅</span>
            <span>Programme Early Stage Incubation</span>
          </div>
          <p style={{ color: '#666', marginBottom: '20px' }}>
            Accompagnement à la pré-incubation pour une période de 6 mois
          </p>

          <div style={monthsGridStyle}>
            {months.map(month => (
              <div key={month.number} style={monthCardStyle}>
                <div style={monthHeaderStyle}>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>
                    <span style={{ marginRight: '8px' }}>{month.icon}</span>
                    Mois {month.number}
                  </h3>
                  <p style={{ margin: '5px 0 0', fontSize: '14px', opacity: 0.9 }}>{month.title}</p>
                </div>
                <div style={monthContentStyle}>
                  <h4 style={{ marginBottom: '12px', color: '#2e4e79', fontSize: '14px' }}>📋 Ateliers</h4>
                  {month.workshops.map((workshop, idx) => (
                    <div key={idx} style={workshopStyle}>
                      <div style={workshopNameStyle}>{workshop.name}</div>
                      <div style={workshopSpeakerStyle}>🎤 {workshop.speaker}</div>
                      <div style={workshopDateStyle}>📅 {workshop.date} • ⏰ {workshop.time}</div>
                    </div>
                  ))}

                  <div style={deliverablesStyle}>
                    <h4 style={{ marginBottom: '12px', color: '#2e4e79', fontSize: '14px' }}>📄 Livrables</h4>
                    <div>
                      {month.documents.map((doc, idx) => (
                        <span key={idx} style={deliverableTagStyle}>{doc}</span>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginTop: '12px' }}>
                    <h4 style={{ marginBottom: '8px', color: '#2e4e79', fontSize: '14px' }}>📚 Ressources</h4>
                    <div>
                      {month.resources.map((res, idx) => (
                        <span key={idx} style={{ ...deliverableTagStyle, backgroundColor: '#fff3cd', color: '#856404' }}>
                          📖 {res}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'documents' && (
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: '#2e4e79', marginBottom: '20px' }}>📄 Mes documents</h3>
          {documents.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '40px' }}>Aucun document déposé pour le moment.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '10px', textAlign: 'left', borderBottom: '2px solid #f0f0f0' }}>Document</th>
                    <th style={{ padding: '10px', textAlign: 'left', borderBottom: '2px solid #f0f0f0' }}>Type</th>
                    <th style={{ padding: '10px', textAlign: 'left', borderBottom: '2px solid #f0f0f0' }}>Statut</th>
                    <th style={{ padding: '10px', textAlign: 'left', borderBottom: '2px solid #f0f0f0' }}>Date</th>
                    <th style={{ padding: '10px', textAlign: 'left', borderBottom: '2px solid #f0f0f0' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map(doc => {
                    let fileUrl = '';
                    if (doc.fileUrl) {
                      fileUrl = doc.fileUrl.startsWith('http') ? doc.fileUrl : `http://localhost:5000${doc.fileUrl}`;
                    } else if (doc.fileId) {
                      fileUrl = `http://localhost:5000/api/documents/${doc.fileId}`;
                    }
                    
                    return (
                      <tr key={doc._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '10px' }}>{doc.filename || doc.documentName || 'Document'}</td>
                        <td style={{ padding: '10px' }}>{doc.docType || 'Général'}</td>
                        <td style={{ padding: '10px' }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600',
                            backgroundColor: doc.status === 'validated' ? '#d4edda' : doc.status === 'rejected' ? '#f8d7da' : '#fff3cd',
                            color: doc.status === 'validated' ? '#155724' : doc.status === 'rejected' ? '#721c24' : '#856404'
                          }}>
                            {doc.status === 'validated' ? '✅ Validé' : doc.status === 'rejected' ? '❌ Rejeté' : '⏳ En attente'}
                          </span>
                        </td>
                        <td style={{ padding: '10px' }}>{new Date(doc.uploadedAt || doc.createdAt).toLocaleDateString('fr-FR')}</td>
                        <td style={{ padding: '10px' }}>
                          {fileUrl && (
                            <a 
                              href={fileUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              style={{ color: '#66aaaf', textDecoration: 'none' }}
                            >
                              📄 Voir le document
                            </a>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal de création de projet */}
      {showProjectModal && (
        <div style={modalOverlayStyle} onClick={() => setShowProjectModal(false)}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ color: '#2e4e79', marginBottom: '20px' }}>🚀 Créer un nouveau projet</h2>
            <form onSubmit={handleCreateProject}>
              <div style={formGroupStyle}>
                <label style={labelStyle}>Nom du projet *</label>
                <input
                  type="text"
                  value={newProject.name}
                  onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                  required
                  style={inputStyle}
                  placeholder="Ex: Application Mobile Innovante"
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Description</label>
                <textarea
                  value={newProject.description}
                  onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                  style={{...inputStyle, minHeight: '80px', resize: 'vertical'}}
                  placeholder="Décrivez votre projet..."
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Technologies (séparées par des virgules)</label>
                <input
                  type="text"
                  value={newProject.technologies}
                  onChange={(e) => setNewProject({...newProject, technologies: e.target.value})}
                  style={inputStyle}
                  placeholder="React, Node.js, MongoDB..."
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Taille de l'équipe</label>
                <input
                  type="number"
                  value={newProject.teamSize}
                  onChange={(e) => setNewProject({...newProject, teamSize: e.target.value})}
                  min="1"
                  style={inputStyle}
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Date de fin prévue</label>
                <input
                  type="date"
                  value={newProject.expectedEndDate}
                  onChange={(e) => setNewProject({...newProject, expectedEndDate: e.target.value})}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" style={addButtonStyle} disabled={loading}>
                  {loading ? 'Création...' : '✅ Créer le projet'}
                </button>
                <button type="button" onClick={() => setShowProjectModal(false)} style={deleteButtonStyle}>
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectHolderDashboard;