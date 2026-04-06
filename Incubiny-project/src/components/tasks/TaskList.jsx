import React from 'react';
import TaskCard from './TaskCard';

function TaskList({ tasks, onStatusChange, onDelete, onEdit }) {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="fas fa-tasks fa-3x text-muted mb-3"></i>
        <h5>Aucune tâche</h5>
        <p className="text-muted">Cliquez sur "Ajouter une tâche" pour commencer</p>
      </div>
    );
  }

  return (
    <div className="row">
      {tasks.map(task => (
        <div className="col-md-6 col-lg-4 mb-3" key={task._id}>
          <TaskCard 
            task={task}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        </div>
      ))}
    </div>
  );
}

export default TaskList;
