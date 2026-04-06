import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TaskList = ({ projectId }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (projectId) {
      fetchTasks();
    }
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/tasks/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement tâches:', error);
      setLoading(false);
    }
  };

  const handleSubmitDocument = async (taskId, file) => {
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

  const getDeadlineStatus = (endDate) => {
    const now = new Date();
    const deadline = new Date(endDate);
    const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) return { color: '#dc3545', text: '⚠️ Date dépassée' };
    if (daysLeft <= 3) return { color: '#ffc107', text: `⏰ ${daysLeft} jour(s) restant` };
    return { color: '#28a745', text: `📅 ${daysLeft} jour(s) restant` };
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px' }}>Chargement des tâches...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
        <p>Aucune tâche pour le moment.</p>
      </div>
    );
  }

  return (
    <div>
      <h3 style={{ color: '#2e4e79', marginBottom: '20px' }}>📋 Tâches à réaliser</h3>
      {tasks.map(task => {
        const deadline = getDeadlineStatus(task.endDate);
        const isOverdue = new Date() > new Date(task.endDate);
        
        return (
          <div key={task._id} style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '16px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            borderLeft: `4px solid ${task.status === 'validated' ? '#28a745' : task.status === 'rejected' ? '#dc3545' : '#ba3f62'}`
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', marginBottom: '12px' }}>
              <div>
                <h4 style={{ margin: 0, color: '#2e4e79' }}>{task.title}</h4>
                {task.month && <span style={{ fontSize: '12px', color: '#66aaaf' }}>Mois {task.month}</span>}
              </div>
              {getStatusBadge(task.status)}
            </div>

            {task.description && (
              <p style={{ color: '#666', fontSize: '14px', marginBottom: '12px' }}>{task.description}</p>
            )}

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '12px',
              paddingTop: '12px',
              borderTop: '1px solid #f0f0f0'
            }}>
              <div>
                <span style={{ fontSize: '12px', color: deadline.color }}>{deadline.text}</span>
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  À rendre avant le {new Date(task.endDate).toLocaleDateString('fr-FR')}
                </div>
              </div>

              {task.status === 'pending' && !isOverdue && (
                <div>
                  <input
                    type="file"
                    id={`file-${task._id}`}
                    style={{ display: 'none' }}
                    onChange={(e) => handleSubmitDocument(task._id, e.target.files[0])}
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
                      fontSize: '13px'
                    }}
                  >
                    📤 Soumettre
                  </button>
                </div>
              )}

              {task.status === 'rejected' && task.rejectionReason && (
                <div style={{ fontSize: '12px', color: '#dc3545', backgroundColor: '#f8d7da', padding: '8px', borderRadius: '6px' }}>
                  ❌ Motif: {task.rejectionReason}
                </div>
              )}

              {task.documents && task.documents.length > 0 && (
                <div>
                  {task.documents.map((doc, idx) => (
                    <a key={idx} href={doc.fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#66aaaf', fontSize: '12px', marginRight: '8px' }}>
                      📄 Voir le document
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TaskList;
