import React, { useState, useEffect } from 'react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';

const TaskManagement = () => {
  const [tasks, setTasks] = useState([]);
  const [projectHolders, setProjectHolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showValidateModal, setShowValidateModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [formData, setFormData] = useState({
    projectId: '',
    title: '',
    description: '',
    startDate: '',
    endDate: ''
  });
  const [validationData, setValidationData] = useState({
    approved: true,
    feedback: '',
    newEndDate: '',
    rejectionReason: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchTasks();
    fetchProjectHolders();
  }, []);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement tâches:', error);
      setLoading(false);
    }
  };

  const fetchProjectHolders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/project-holders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjectHolders(response.data);
    } catch (error) {
      console.error('Erreur chargement porteurs:', error);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!formData.projectId || !formData.title || !formData.startDate || !formData.endDate) {
      setMessage({ type: 'error', text: 'Veuillez remplir tous les champs obligatoires' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/tasks', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ type: 'success', text: '✅ Tâche créée avec succès !' });
      setShowCreateModal(false);
      setFormData({
        projectId: '', title: '', description: '', startDate: '', endDate: ''
      });
      fetchTasks();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || '❌ Erreur lors de la création' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleValidateTask = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/tasks/${selectedTask._id}/validate`, validationData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ type: 'success', text: validationData.approved ? '✅ Tâche validée avec succès !' : '❌ Tâche rejetée avec feedback envoyé' });
      setShowValidateModal(false);
      setValidationData({
        approved: true,
        feedback: '',
        newEndDate: '',
        rejectionReason: ''
      });
      fetchTasks();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || '❌ Erreur lors de la validation' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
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

  const getProjectName = (projectId) => {
    const holder = projectHolders.find(h => h._id === projectId);
    return holder ? `${holder.firstName} ${holder.lastName}` : 'Projet inconnu';
  };

  const containerStyle = {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '15px'
  };

  const titleStyle = {
    fontSize: '20px',
    fontWeight: '600',
    color: '#2e4e79',
    margin: 0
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
    transition: 'background-color 0.2s'
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    overflowX: 'auto',
    display: 'block'
  };

  const thStyle = {
    backgroundColor: '#2e4e79',
    color: 'white',
    padding: '12px 16px',
    textAlign: 'left',
    fontWeight: '600'
  };

  const tdStyle = {
    padding: '12px 16px',
    borderBottom: '1px solid #f0f0f0',
    verticalAlign: 'top'
  };

  const buttonStyle = {
    backgroundColor: '#66aaaf',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    marginRight: '8px',
    transition: 'background-color 0.2s'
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
    maxWidth: '550px',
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

  const textareaStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    minHeight: '80px',
    resize: 'vertical',
    boxSizing: 'border-box'
  };

  const selectStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: 'white'
  };

  const messageStyle = {
    padding: '10px',
    borderRadius: '8px',
    marginBottom: '15px',
    fontSize: '14px',
    textAlign: 'center',
    backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
    color: message.type === 'success' ? '#155724' : '#721c24'
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2 style={titleStyle}>📋 Gestion des tâches</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          style={addButtonStyle}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#9e3352'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#ba3f62'}
        >
          + Créer une tâche
        </button>
      </div>

      {message.text && <div style={messageStyle}>{message.text}</div>}

      {tasks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
          Aucune tâche pour le moment. Créez votre première tâche !
        </div>
      ) : (
        <div style={tableStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thStyle}>Projet</th>
                <th style={thStyle}>Tâche</th>
                <th style={thStyle}>Date limite</th>
                <th style={thStyle}>Statut</th>
                <th style={thStyle}>Document</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task._id}>
                  <td style={tdStyle}>
                    <div><strong>{task.projectName}</strong></div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{task.holderEmail}</div>
                  </td>
                  <td style={tdStyle}>
                    <div><strong>{task.title}</strong></div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{task.description}</div>
                    {task.feedback && (
                      <div style={{ fontSize: '11px', color: '#ba3f62', marginTop: '5px' }}>
                        💬 Feedback: {task.feedback}
                      </div>
                    )}
                  </td>
                  <td style={tdStyle}>
                    <div>📅 {new Date(task.endDate).toLocaleDateString('fr-FR')}</div>
                    {task.newEndDate && (
                      <div style={{ fontSize: '11px', color: '#dc3545', marginTop: '4px' }}>
                        Nouvelle date: {new Date(task.newEndDate).toLocaleDateString('fr-FR')}
                      </div>
                    )}
                  </td>
                  <td style={tdStyle}>{getStatusBadge(task.status)}</td>
                  <td style={tdStyle}>
                    {task.documents && task.documents.length > 0 ? (
                      <a 
                        href={task.documents[0].fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        style={{ color: '#66aaaf', textDecoration: 'none' }}
                      >
                        📄 Voir le document
                      </a>
                    ) : (
                      <span style={{ color: '#999' }}>Aucun document</span>
                    )}
                  </td>
                  <td style={tdStyle}>
                    {task.status === 'submitted' && (
                      <button
                        onClick={() => {
                          setSelectedTask(task);
                          setValidationData({
                            approved: true,
                            feedback: '',
                            newEndDate: '',
                            rejectionReason: ''
                          });
                          setShowValidateModal(true);
                        }}
                        style={buttonStyle}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#559999'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#66aaaf'}
                      >
                        Valider/Rejeter
                      </button>
                    )}
                    {task.status === 'rejected' && (
                      <div style={{ fontSize: '11px', color: '#dc3545', marginTop: '5px' }}>
                        Motif: {task.rejectionReason}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal de création de tâche */}
      {showCreateModal && (
        <div style={modalOverlayStyle} onClick={() => setShowCreateModal(false)}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ color: '#2e4e79', marginBottom: '20px' }}>➕ Créer une nouvelle tâche</h2>
            <form onSubmit={handleCreateTask}>
              <div style={formGroupStyle}>
                <label style={labelStyle}>Porteur de projet *</label>
                <select
                  value={formData.projectId}
                  onChange={(e) => setFormData({...formData, projectId: e.target.value})}
                  required
                  style={selectStyle}
                >
                  <option value="">Sélectionner un porteur</option>
                  {projectHolders.map(holder => (
                    <option key={holder._id} value={holder._id}>
                      {holder.firstName} {holder.lastName} - {holder.projectName || 'Aucun projet'}
                    </option>
                  ))}
                </select>
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Titre de la tâche *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                  style={inputStyle}
                  placeholder="Ex: Déposer le BMC"
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  style={textareaStyle}
                  placeholder="Description détaillée de la tâche..."
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Date de début *</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Date limite *</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" style={addButtonStyle}>
                  Créer la tâche
                </button>
                <button type="button" onClick={() => setShowCreateModal(false)} style={{ ...addButtonStyle, backgroundColor: '#999' }}>
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de validation/rejet de tâche */}
      {showValidateModal && selectedTask && (
        <div style={modalOverlayStyle} onClick={() => setShowValidateModal(false)}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ color: '#2e4e79', marginBottom: '20px' }}>
              {validationData.approved ? '✅ Valider la tâche' : '❌ Rejeter la tâche'}
            </h2>
            
            <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
              <p><strong>Projet:</strong> {selectedTask.projectName}</p>
              <p><strong>Porteur:</strong> {selectedTask.holderName}</p>
              <p><strong>Tâche:</strong> {selectedTask.title}</p>
              {selectedTask.documents && selectedTask.documents.length > 0 && (
                <p>
                  <strong>Document:</strong>{' '}
                  <a href={selectedTask.documents[0].fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#66aaaf' }}>
                    Voir le document
                  </a>
                </p>
              )}
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Décision *</label>
              <select
                value={validationData.approved ? 'approved' : 'rejected'}
                onChange={(e) => setValidationData({...validationData, approved: e.target.value === 'approved'})}
                style={selectStyle}
              >
                <option value="approved">✅ Valider la tâche</option>
                <option value="rejected">❌ Rejeter la tâche</option>
              </select>
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Feedback (optionnel)</label>
              <textarea
                value={validationData.feedback}
                onChange={(e) => setValidationData({...validationData, feedback: e.target.value})}
                style={textareaStyle}
                placeholder="Donnez un feedback au porteur..."
              />
            </div>

            {!validationData.approved && (
              <>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Motif du rejet *</label>
                  <textarea
                    value={validationData.rejectionReason}
                    onChange={(e) => setValidationData({...validationData, rejectionReason: e.target.value})}
                    required
                    style={textareaStyle}
                    placeholder="Expliquez pourquoi le document est rejeté..."
                  />
                </div>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Nouvelle date limite</label>
                  <input
                    type="date"
                    value={validationData.newEndDate}
                    onChange={(e) => setValidationData({...validationData, newEndDate: e.target.value})}
                    style={inputStyle}
                  />
                  <small style={{ color: '#666', fontSize: '11px' }}>
                    Laissez vide pour garder la date initiale
                  </small>
                </div>
              </>
            )}

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button onClick={handleValidateTask} style={addButtonStyle}>
                {validationData.approved ? 'Valider' : 'Rejeter et envoyer feedback'}
              </button>
              <button onClick={() => setShowValidateModal(false)} style={{ ...addButtonStyle, backgroundColor: '#999' }}>
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskManagement;