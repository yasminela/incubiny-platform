import React, { useState, useEffect } from 'react';
import axios from 'axios';
import config from '../../config';

function TaskManagement({ program, month, onClose, programTitle }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: ''
  });

  const API_URL = config.apiUrl || 'http://localhost:5000';

  // Couleurs Incubiny
  const colors = {
    primary: '#ba3f62',
    secondary: '#66aaaf',
    accent: '#2e4e79',
    gradient: 'linear-gradient(135deg, #ba3f62 0%, #66aaaf 100%)',
    gradientDark: 'linear-gradient(135deg, #ba3f62 0%, #2e4e79 100%)'
  };

  useEffect(() => {
    fetchTasks();
  }, [program, month]);

  const fetchTasks = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get(`${API_URL}/api/program-tasks`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { program, month }
      });
      if (response.data.status === 'success') {
        setTasks(Array.isArray(response.data.tasks) ? response.data.tasks : []);
      }
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(`${API_URL}/api/program-tasks`, {
        ...newTask,
        program,
        month
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.status === 'success') {
        setTasks([response.data.task, ...tasks]);
        setShowAddModal(false);
        setNewTask({ title: '', description: '', priority: 'medium', dueDate: '' });
      }
    } catch (err) {
      alert('Erreur lors de la création');
    }
  };

  const updateStatus = async (taskId, newStatus) => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.put(`${API_URL}/api/program-tasks/${taskId}`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.status === 'success') {
        setTasks(tasks.map(t => t._id === taskId ? response.data.task : t));
      }
    } catch (err) {
      alert('Erreur');
    }
  };

  const deleteTask = async (taskId) => {
    if (!confirm('Supprimer cette tâche ?')) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API_URL}/api/program-tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(tasks.filter(t => t._id !== taskId));
    } catch (err) {
      alert('Erreur');
    }
  };

  const getStatusBadge = (status) => {
    const configStatus = {
      pending: { class: 'bg-secondary', text: 'À faire', color: '#6c757d' },
      in_progress: { class: 'bg-info', text: 'En cours', color: '#0dcaf0' },
      completed: { class: 'bg-success', text: 'Terminé', color: '#28a745' },
      validated: { class: 'bg-primary', text: 'Validé', color: colors.primary }
    };
    const s = configStatus[status] || configStatus.pending;
    return <span className={`badge ${s.class} px-3 py-2 rounded-pill`}>{s.text}</span>;
  };

  const filteredTasks = tasks.filter(task => {
    const matchFilter = filter === 'all' || task.status === filter;
    const matchSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchFilter && matchSearch;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed' || t.status === 'validated').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    pending: tasks.filter(t => t.status === 'pending').length,
    rate: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed' || t.status === 'validated').length / tasks.length) * 100) : 0
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem', color: colors.primary }}></div>
      </div>
    );
  }

  return (
    <div className="container-fluid px-4 py-4">
      {/* Header avec les couleurs Incubiny */}
      <div className="rounded-4 p-4 mb-4 text-white" style={{ background: colors.gradientDark }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h2 className="mb-1 fw-bold">
              <i className="fas fa-tasks me-3"></i>
              Gestion des tâches
            </h2>
            <p className="mb-0 opacity-75">
              <i className="fas fa-calendar-alt me-2"></i>
              Mois {month} - {programTitle || `Programme ${program === 'early_stage' ? 'Early Stage' : program}`}
            </p>
          </div>
          <button className="btn btn-light rounded-pill px-4" onClick={onClose}>
            <i className="fas fa-arrow-left me-2"></i>Retour
          </button>
        </div>
      </div>

      {/* Cartes statistiques avec couleurs Incubiny */}
      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4 text-center">
              <div className="rounded-circle p-3 d-inline-block mb-2" style={{ backgroundColor: 'rgba(186, 63, 98, 0.1)' }}>
                <i className="fas fa-list-check fs-3" style={{ color: colors.primary }}></i>
              </div>
              <h3 className="fw-bold mb-0" style={{ color: colors.accent }}>{stats.total}</h3>
              <p className="text-muted mb-0">Total tâches</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4 text-center">
              <div className="rounded-circle p-3 d-inline-block mb-2" style={{ backgroundColor: 'rgba(40, 167, 69, 0.1)' }}>
                <i className="fas fa-check-circle fs-3 text-success"></i>
              </div>
              <h3 className="fw-bold mb-0" style={{ color: colors.accent }}>{stats.completed}</h3>
              <p className="text-muted mb-0">Terminées</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4 text-center">
              <div className="rounded-circle p-3 d-inline-block mb-2" style={{ backgroundColor: 'rgba(13, 202, 240, 0.1)' }}>
                <i className="fas fa-spinner fs-3 text-info"></i>
              </div>
              <h3 className="fw-bold mb-0" style={{ color: colors.accent }}>{stats.inProgress}</h3>
              <p className="text-muted mb-0">En cours</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4 text-center">
              <div className="rounded-circle p-3 d-inline-block mb-2" style={{ backgroundColor: 'rgba(108, 117, 125, 0.1)' }}>
                <i className="fas fa-clock fs-3 text-secondary"></i>
              </div>
              <h3 className="fw-bold mb-0" style={{ color: colors.accent }}>{stats.pending}</h3>
              <p className="text-muted mb-0">À faire</p>
            </div>
          </div>
        </div>
      </div>

      {/* Barre de progression avec couleurs Incubiny */}
      <div className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between mb-2">
            <span className="fw-semibold" style={{ color: colors.accent }}>Progression du mois</span>
            <span className="fw-bold" style={{ color: colors.primary }}>{stats.rate}%</span>
          </div>
          <div className="progress" style={{ height: '10px', borderRadius: '10px' }}>
            <div className="progress-bar" style={{ width: `${stats.rate}%`, background: colors.gradient, borderRadius: '10px' }}></div>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div className="d-flex gap-2 flex-wrap">
          <button className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-secondary'} rounded-pill px-4`} onClick={() => setFilter('all')} style={filter === 'all' ? { backgroundColor: colors.primary, borderColor: colors.primary } : {}}>
            <i className="fas fa-list me-2"></i>Toutes
          </button>
          <button className={`btn ${filter === 'pending' ? 'btn-secondary' : 'btn-outline-secondary'} rounded-pill px-4`} onClick={() => setFilter('pending')}>
            <i className="fas fa-clock me-2"></i>À faire
          </button>
          <button className={`btn ${filter === 'in_progress' ? 'btn-info' : 'btn-outline-secondary'} rounded-pill px-4`} onClick={() => setFilter('in_progress')}>
            <i className="fas fa-spinner me-2"></i>En cours
          </button>
          <button className={`btn ${filter === 'completed' ? 'btn-success' : 'btn-outline-secondary'} rounded-pill px-4`} onClick={() => setFilter('completed')}>
            <i className="fas fa-check-circle me-2"></i>Terminées
          </button>
        </div>
        
        <div className="d-flex gap-2">
          <div className="input-group" style={{ maxWidth: '280px' }}>
            <span className="input-group-text bg-white border-end-0 rounded-start-pill">
              <i className="fas fa-search text-muted"></i>
            </span>
            <input 
              type="text" 
              className="form-control border-start-0 rounded-end-pill" 
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn rounded-pill px-4 text-white" style={{ backgroundColor: colors.primary }} onClick={() => setShowAddModal(true)}>
            <i className="fas fa-plus me-2"></i>Nouvelle tâche
          </button>
        </div>
      </div>

      {/* Liste des tâches */}
      {filteredTasks.length === 0 ? (
        <div className="text-center py-5">
          <i className="fas fa-check-circle fa-3x text-muted mb-3"></i>
          <h5>Aucune tâche trouvée</h5>
          <p className="text-muted">Cliquez sur "Nouvelle tâche" pour commencer</p>
          <button className="btn rounded-pill px-4 text-white" style={{ backgroundColor: colors.primary }} onClick={() => setShowAddModal(true)}>
            <i className="fas fa-plus me-2"></i>Créer ma première tâche
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {filteredTasks.map(task => (
            <div className="col-md-6 col-lg-4" key={task._id}>
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h6 className="fw-bold mb-0" style={{ color: colors.accent }}>{task.title}</h6>
                    {getStatusBadge(task.status)}
                  </div>
                  <p className="small text-muted mb-3">{task.description || 'Aucune description'}</p>
                  <div className="mt-3">
                    {task.status === 'pending' && (
                      <button className="btn btn-sm btn-info me-2" onClick={() => updateStatus(task._id, 'in_progress')}>
                        <i className="fas fa-play me-1"></i>Démarrer
                      </button>
                    )}
                    {task.status === 'in_progress' && (
                      <button className="btn btn-sm btn-success me-2" onClick={() => updateStatus(task._id, 'completed')}>
                        <i className="fas fa-check me-1"></i>Terminer
                      </button>
                    )}
                    <button className="btn btn-sm btn-danger" onClick={() => deleteTask(task._id)}>
                      <i className="fas fa-trash me-1"></i>Supprimer
                    </button>
                  </div>
                  {task.dueDate && (
                    <div className="small text-muted mt-3 pt-2 border-top">
                      <i className="fas fa-calendar-alt me-1"></i>
                      À rendre le {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Ajout */}
      {showAddModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header text-white rounded-top-4 border-0" style={{ backgroundColor: colors.primary }}>
                <h5 className="modal-title">
                  <i className="fas fa-plus-circle me-2"></i>Nouvelle tâche
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddModal(false)}></button>
              </div>
              <form onSubmit={handleCreateTask}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Titre *</label>
                    <input 
                      type="text" 
                      className="form-control rounded-3" 
                      placeholder="Ex: Rédiger le business plan"
                      value={newTask.title}
                      onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Description</label>
                    <textarea 
                      className="form-control rounded-3" 
                      rows="3"
                      placeholder="Décrivez la tâche..."
                      value={newTask.description}
                      onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Priorité</label>
                      <select 
                        className="form-select rounded-3" 
                        value={newTask.priority}
                        onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                      >
                        <option value="low">🟢 Basse</option>
                        <option value="medium" selected>🟠 Moyenne</option>
                        <option value="high">🔴 Haute</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Date limite</label>
                      <input 
                        type="date" 
                        className="form-control rounded-3" 
                        value={newTask.dueDate}
                        onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-0 pb-4 px-4">
                  <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => setShowAddModal(false)}>Annuler</button>
                  <button type="submit" className="btn rounded-pill px-4 text-white" style={{ backgroundColor: colors.primary }}>
                    <i className="fas fa-save me-2"></i>Créer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskManagement;