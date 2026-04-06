import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StartupHeader from '../components/common/StartupHeader';
import TaskManagement from '../components/tasks/TaskManagement';
import EarlyStageProgram from '../components/incubation/EarlyStageProgram';
import NotificationBell from '../components/common/NotificationBell';

const AdminDashboard = () => {
  const [projectHolders, setProjectHolders] = useState([]);
  const [filteredHolders, setFilteredHolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingHolder, setEditingHolder] = useState(null);
  const [activeTab, setActiveTab] = useState('holders');
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [adminDocuments, setAdminDocuments] = useState([]);
  const [stats, setStats] = useState({
    totalPorteurs: 0,
    ratioHommesFemmes: { hommes: 0, femmes: 0 },
    ecolePlusRepresentee: '',
    totalProjects: 0,
    documentsDeposited: 0,
    documentsValidated: 0
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    dateOfBirth: '',
    gender: '',
    school: '',
    projectName: ''
  });

  useEffect(() => {
    fetchData();
    fetchNotifications();
    fetchAdminDocuments();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const filtered = projectHolders.filter(holder =>
      holder.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      holder.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      holder.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      holder.projectHolderId?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredHolders(filtered);
  }, [searchTerm, projectHolders]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [holdersRes, statsRes, projectsRes, docsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/project-holders', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/projects', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/incubation/documents', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setProjectHolders(holdersRes.data);
      setFilteredHolders(holdersRes.data);
      setStats({
        ...statsRes.data,
        totalProjects: projectsRes.data.length,
        documentsDeposited: docsRes.data.filter(d => d.status === 'deposited').length,
        documentsValidated: docsRes.data.filter(d => d.status === 'validated').length
      });
      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement données:', error);
      setLoading(false);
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

  const fetchAdminDocuments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/documents', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAdminDocuments(response.data);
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

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddHolder = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/admin/project-holders', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ type: 'success', text: `✅ Porteur ajouté avec succès ! Mot de passe: ${response.data.password}` });
      setShowModal(false);
      setFormData({
        firstName: '', lastName: '', email: '', username: '',
        dateOfBirth: '', gender: '', school: '', projectName: ''
      });
      fetchData();
      setTimeout(() => setMessage({ type: '', text: '' }), 5000);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || '❌ Erreur lors de l\'ajout' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleEditHolder = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/admin/project-holders/${editingHolder._id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ type: 'success', text: '✅ Porteur modifié avec succès !' });
      setShowModal(false);
      setEditingHolder(null);
      setFormData({
        firstName: '', lastName: '', email: '', username: '',
        dateOfBirth: '', gender: '', school: '', projectName: ''
      });
      fetchData();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || '❌ Erreur lors de la modification' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleDeleteHolder = async (id) => {
    if (window.confirm('⚠️ Êtes-vous sûr de vouloir supprimer ce porteur ? Cette action est irréversible.')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/admin/project-holders/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessage({ type: 'success', text: '✅ Porteur supprimé avec succès !' });
        fetchData();
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } catch (error) {
        setMessage({ type: 'error', text: error.response?.data?.error || '❌ Erreur lors de la suppression' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    }
  };

  const openEditModal = (holder) => {
    setEditingHolder(holder);
    setFormData({
      firstName: holder.firstName,
      lastName: holder.lastName,
      email: holder.email,
      username: holder.username || '',
      dateOfBirth: holder.dateOfBirth ? holder.dateOfBirth.split('T')[0] : '',
      gender: holder.gender || '',
      school: holder.school || '',
      projectName: holder.projectName || ''
    });
    setShowModal(true);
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
    padding: '20px',
    backgroundColor: '#f8f9fa',
    minHeight: '100vh'
  };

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

  const statsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  };

  const statCardStyle = {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    textAlign: 'center'
  };

  const statNumberStyle = {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#ba3f62',
    marginBottom: '8px'
  };

  const searchBarStyle = {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px'
  };

  const searchInputStyle = {
    flex: 1,
    padding: '12px 16px',
    border: '1px solid #e0e0e0',
    borderRadius: '12px',
    fontSize: '14px',
    outline: 'none'
  };

  const addButtonStyle = {
    backgroundColor: '#ba3f62',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  };

  const tableStyle = {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  };

  const thStyle = {
    backgroundColor: '#2e4e79',
    color: 'white',
    padding: '14px 16px',
    textAlign: 'left'
  };

  const tdStyle = {
    padding: '12px 16px',
    borderBottom: '1px solid #f0f0f0'
  };

  const editButtonStyle = {
    backgroundColor: '#66aaaf',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    marginRight: '5px'
  };

  const deleteButtonStyle = {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer'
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
    color: '#333'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px'
  };

  const selectStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: 'white'
  };

  const rowStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px'
  };

  const messageStyle = {
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px',
    backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
    color: message.type === 'success' ? '#155724' : '#721c24',
    border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
  };

  const notificationDropdownStyle = {
    position: 'absolute',
    top: '50px',
    right: '0',
    width: '350px',
    maxHeight: '400px',
    overflowY: 'auto',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    zIndex: 1000
  };

  const notificationItemStyle = (notif) => ({
    padding: '12px',
    borderBottom: '1px solid #f0f0f0',
    backgroundColor: getNotificationBg(notif.type, notif.read),
    cursor: 'pointer'
  });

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
            Dashboard Admin
          </h1>
          <p style={{ color: '#666' }}>
            Gérez les porteurs de projets et suivez le programme d'incubation
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <NotificationBell />
          <Link to="/" style={{ color: '#ba3f62', textDecoration: 'none' }}>
            ← Retour à l'accueil
          </Link>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '2px solid #e0e0e0', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('holders')} style={tabButtonStyle(activeTab === 'holders')}>
          👥 Porteurs de projets ({projectHolders.length})
        </button>
        <button onClick={() => setActiveTab('program')} style={tabButtonStyle(activeTab === 'program')}>
          📅 Programme Incubation
        </button>
        <button onClick={() => setActiveTab('tasks')} style={tabButtonStyle(activeTab === 'tasks')}>
          📋 Gestion des tâches
        </button>
        <button onClick={() => setActiveTab('documents')} style={tabButtonStyle(activeTab === 'documents')}>
          📄 Documents soumis ({adminDocuments.filter(d => d.status === 'pending').length})
        </button>
      </div>

      {activeTab === 'holders' && (
        <>
          <div style={statsGridStyle}>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{stats.totalPorteurs || 0}</div>
              <div>Porteurs de projets</div>
            </div>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{stats.ratioHommesFemmes?.hommes || 0} / {stats.ratioHommesFemmes?.femmes || 0}</div>
              <div>Ratio Hommes / Femmes</div>
            </div>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{stats.ecolePlusRepresentee || 'N/A'}</div>
              <div>École la plus représentée</div>
            </div>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{stats.totalProjects || 0}</div>
              <div>Projets</div>
            </div>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{stats.documentsDeposited || 0}</div>
              <div>Documents déposés</div>
            </div>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{stats.documentsValidated || 0}</div>
              <div>Documents validés</div>
            </div>
          </div>

          {message.text && <div style={messageStyle}>{message.text}</div>}

          <div style={searchBarStyle}>
            <input
              type="text"
              placeholder="Rechercher par nom, email ou ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={searchInputStyle}
            />
            <button
              onClick={() => {
                setEditingHolder(null);
                setFormData({
                  firstName: '', lastName: '', email: '', username: '',
                  dateOfBirth: '', gender: '', school: '', projectName: ''
                });
                setShowModal(true);
              }}
              style={addButtonStyle}
            >
              + Ajouter un porteur
            </button>
          </div>

          <div style={tableStyle}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={thStyle}>ID</th>
                  <th style={thStyle}>Nom complet</th>
                  <th style={thStyle}>Email</th>
                  <th style={thStyle}>École</th>
                  <th style={thStyle}>Projet</th>
                  <th style={thStyle}>Statut</th>
                  <th style={thStyle}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredHolders.map(holder => (
                  <tr key={holder._id}>
                    <td style={tdStyle}>{holder.projectHolderId}</td>
                    <td style={tdStyle}>{holder.firstName} {holder.lastName}</td>
                    <td style={tdStyle}>{holder.email}</td>
                    <td style={tdStyle}>{holder.school || '-'}</td>
                    <td style={tdStyle}>{holder.projectName || '-'}</td>
                    <td style={tdStyle}>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        backgroundColor: holder.status === 'active' ? '#d4edda' : '#f8d7da',
                        color: holder.status === 'active' ? '#155724' : '#721c24'
                      }}>
                        {holder.status === 'active' ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <button onClick={() => openEditModal(holder)} style={editButtonStyle}>Modifier</button>
                      <button onClick={() => handleDeleteHolder(holder._id)} style={deleteButtonStyle}>Supprimer</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredHolders.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                Aucun porteur trouvé
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'program' && (
        <EarlyStageProgram userRole="admin" />
      )}

      {activeTab === 'tasks' && <TaskManagement />}

      {activeTab === 'documents' && (
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: '#2e4e79', marginBottom: '20px' }}>📄 Documents soumis par les porteurs</h3>
          {adminDocuments.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '40px' }}>Aucun document soumis.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Porteur</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Document</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Statut</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminDocuments.map(doc => {
                    let fileUrl = '';
                    if (doc.fileUrl) {
                      fileUrl = doc.fileUrl.startsWith('http') ? doc.fileUrl : `http://localhost:5000${doc.fileUrl}`;
                    } else if (doc.fileId) {
                      fileUrl = `http://localhost:5000/api/documents/${doc.fileId}`;
                    }
                    
                    return (
                      <tr key={doc._id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '12px' }}>{doc.userName || doc.userEmail}</td>
                        <td style={{ padding: '12px' }}>{doc.filename || doc.documentName}</td>
                        <td style={{ padding: '12px' }}>{doc.docType}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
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
                        <td style={{ padding: '12px' }}>{new Date(doc.uploadedAt).toLocaleDateString()}</td>
                        <td style={{ padding: '12px' }}>
                          {fileUrl && (
                            <button
                              onClick={() => {
                                window.open(fileUrl, '_blank');
                              }}
                              style={{
                                backgroundColor: '#66aaaf',
                                color: 'white',
                                border: 'none',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                marginRight: '8px'
                              }}
                            >
                              📄 Ouvrir
                            </button>
                          )}
                          {doc.status === 'pending' && (
                            <>
                              <button
                                onClick={async () => {
                                  try {
                                    const token = localStorage.getItem('token');
                                    await axios.put(`http://localhost:5000/api/documents/${doc.fileId}/validate`, {
                                      status: 'validated',
                                      comment: prompt('Commentaire (optionnel):')
                                    }, {
                                      headers: { Authorization: `Bearer ${token}` }
                                    });
                                    alert('Document validé avec succès !');
                                    fetchAdminDocuments();
                                  } catch (error) {
                                    alert('Erreur lors de la validation');
                                  }
                                }}
                                style={{
                                  backgroundColor: '#28a745',
                                  color: 'white',
                                  border: 'none',
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  marginRight: '8px'
                                }}
                              >
                                ✅ Valider
                              </button>
                              <button
                                onClick={async () => {
                                  const reason = prompt('Motif du rejet:');
                                  if (reason) {
                                    try {
                                      const token = localStorage.getItem('token');
                                      await axios.put(`http://localhost:5000/api/documents/${doc.fileId}/validate`, {
                                        status: 'rejected',
                                        comment: reason
                                      }, {
                                        headers: { Authorization: `Bearer ${token}` }
                                      });
                                      alert('Document rejeté avec succès !');
                                      fetchAdminDocuments();
                                    } catch (error) {
                                      alert('Erreur lors du rejet');
                                    }
                                  }
                                }}
                                style={{
                                  backgroundColor: '#dc3545',
                                  color: 'white',
                                  border: 'none',
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  cursor: 'pointer'
                                }}
                              >
                                ❌ Rejeter
                              </button>
                            </>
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

      {showModal && (
        <div style={modalOverlayStyle} onClick={() => setShowModal(false)}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ color: '#2e4e79', marginBottom: '20px' }}>
              {editingHolder ? '✏️ Modifier le porteur' : '➕ Ajouter un porteur'}
            </h2>
            <form onSubmit={editingHolder ? handleEditHolder : handleAddHolder}>
              <div style={rowStyle}>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Prénom *</label>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} required style={inputStyle} />
                </div>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Nom *</label>
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} required style={inputStyle} />
                </div>
              </div>

              <div style={rowStyle}>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Email *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} required style={inputStyle} />
                </div>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Nom d'utilisateur</label>
                  <input type="text" name="username" value={formData.username} onChange={handleInputChange} style={inputStyle} />
                </div>
              </div>

              <div style={rowStyle}>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Date de naissance *</label>
                  <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange} required style={inputStyle} />
                </div>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Genre *</label>
                  <select name="gender" value={formData.gender} onChange={handleInputChange} required style={selectStyle}>
                    <option value="">Sélectionner</option>
                    <option value="Homme">Homme</option>
                    <option value="Femme">Femme</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>
              </div>

              <div style={rowStyle}>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>École</label>
                  <input type="text" name="school" value={formData.school} onChange={handleInputChange} style={inputStyle} />
                </div>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Nom du projet</label>
                  <input type="text" name="projectName" value={formData.projectName} onChange={handleInputChange} style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" style={addButtonStyle}>
                  {editingHolder ? '💾 Modifier' : '✅ Ajouter'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} style={deleteButtonStyle}>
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

export default AdminDashboard;