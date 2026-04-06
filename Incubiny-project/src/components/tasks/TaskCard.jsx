import React from 'react';

function TaskCard({ task, onStatusChange, onDelete, onEdit }) {
  const getStatusBadge = (status) => {
    const badges = {
      pending: <span className="badge bg-secondary"><i className="fas fa-clock me-1"></i>À faire</span>,
      in_progress: <span className="badge bg-info"><i className="fas fa-spinner me-1"></i>En cours</span>,
      completed: <span className="badge bg-success"><i className="fas fa-check me-1"></i>Terminé</span>,
      validated: <span className="badge bg-primary"><i className="fas fa-star me-1"></i>Validé</span>
    };
    return badges[task.status] || badges.pending;
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: <span className="badge bg-light text-dark"><i className="fas fa-arrow-down me-1"></i>Basse</span>,
      medium: <span className="badge bg-warning"><i className="fas fa-minus me-1"></i>Moyenne</span>,
      high: <span className="badge bg-danger"><i className="fas fa-arrow-up me-1"></i>Haute</span>
    };
    return badges[task.priority] || badges.medium;
  };

  return (
    <div className={`card h-100 shadow-sm ${task.status === 'completed' ? 'border-success' : ''}`}>
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h6 className="card-title mb-0">{task.title}</h6>
          <div className="dropdown">
            <button className="btn btn-sm btn-light" data-bs-toggle="dropdown">
              <i className="fas fa-ellipsis-v"></i>
            </button>
            <ul className="dropdown-menu">
              <li><button className="dropdown-item" onClick={() => onStatusChange(task._id, 'in_progress')}>
                <i className="fas fa-play me-2"></i>Marquer en cours
              </button></li>
              <li><button className="dropdown-item" onClick={() => onStatusChange(task._id, 'completed')}>
                <i className="fas fa-check me-2"></i>Marquer terminée
              </button></li>
              <li><hr className="dropdown-divider" /></li>
              <li><button className="dropdown-item" onClick={() => onEdit(task)}>
                <i className="fas fa-edit me-2"></i>Modifier
              </button></li>
              <li><button className="dropdown-item text-danger" onClick={() => onDelete(task._id)}>
                <i className="fas fa-trash me-2"></i>Supprimer
              </button></li>
            </ul>
          </div>
        </div>
        
        <p className="card-text small text-muted mb-2">{task.description}</p>
        
        <div className="d-flex gap-2 flex-wrap mb-2">
          {getStatusBadge(task)}
          {getPriorityBadge(task.priority)}
          {task.dueDate && (
            <span className="badge bg-light text-dark">
              <i className="fas fa-calendar me-1"></i>
              {new Date(task.dueDate).toLocaleDateString('fr-FR')}
            </span>
          )}
        </div>
        
        {task.assignedTo && (
          <div className="small text-muted mt-2">
            <i className="fas fa-user me-1"></i>
            Assigné à: {task.assignedTo.name || 'Porteur de projet'}
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskCard;