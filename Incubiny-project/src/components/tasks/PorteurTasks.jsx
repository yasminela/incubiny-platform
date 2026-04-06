import React, { useState, useEffect } from 'react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';

const PorteurTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement tâches:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (taskId, file) => {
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

  const getDeadlineStatus = (task) => {
    const deadline = task.newEndDate || task.endDate;
    const now = new Date();
    const end = new Date(deadline);
    const daysLeft = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) return { color: '#dc3545', text: '⚠️ Date dépassée' };
    if (daysLeft <= 3) return { color: '#ffc107', text: `⏰ ${daysLeft} jour(s) restant` };
    return { color: '#28a745', text: `📅 ${daysLeft} jour(s) restant` };
  };

  const getFileUrl = (task) => {
    if (task.documents && task.documents.length > 0) {
      const fileUrl = task.documents[0].fileUrl;
      // S'assurer que l'URL est complète
      if (fileUrl.startsWith('/uploads/')) {
        return `http://localhost:5000${fileUrl}`;
      }
      return fileUrl;
    }
    return null;
  };

  if (loading) return <LoadingSpinner />;

  return (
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
          const fileUrl = getFileUrl(task);
          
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
                      onChange={(e) => handleSubmit(task._id, e.target.files[0])}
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

                {task.status === 'rejected' && (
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

                {/* Afficher le document soumis avec un lien cliquable */}
                {fileUrl && (
                  <div>
                    <a 
                      href={fileUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{
                        color: '#66aaaf',
                        fontSize: '12px',
                        textDecoration: 'none',
                        backgroundColor: '#e8f4f5',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      📄 Voir mon document
                    </a>
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default PorteurTasks;