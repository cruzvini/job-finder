import { useState } from 'react';
import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Star } from 'lucide-react';
import './Dashboard.css';

const COLUMNS = ['Salva', 'Candidatura', 'Entrevista RH', 'Entrevista técnica', 'Proposta', 'Descartada'];

export default function Dashboard() {
  const { jobs, updateJob } = useJobs();
  const { openModal } = useModal();
  const [draggedJobId, setDraggedJobId] = useState(null);

  const favorites = jobs.filter(j => j.isFavorite);
  const others = jobs.filter(j => !j.isFavorite);

  const handleDragStart = (e, id) => {
    setDraggedJobId(id);
    // Para Firefox compatibilidade
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    if (draggedJobId) {
      updateJob(draggedJobId, { status: targetStatus });
      setDraggedJobId(null);
    }
  };

  const toggleFavorite = (e, job) => {
    e.stopPropagation();
    updateJob(job.id, { isFavorite: !job.isFavorite });
  };

  const renderCard = (job) => (
    <div 
      key={job.id} 
      className="kanban-card"
      draggable 
      onDragStart={(e) => handleDragStart(e, job.id)}
      onClick={() => openModal(job.id)}
    >
      <div className="card-header">
        <span className="company-name">{job.company}</span>
        <button className="favorite-btn" onClick={(e) => toggleFavorite(e, job)}>
          <Star size={16} fill={job.isFavorite ? 'var(--status-tech)' : 'none'} color={job.isFavorite ? 'var(--status-tech)' : 'var(--text-muted)'} />
        </button>
      </div>
      <p className="job-title">{job.title}</p>
      <div className="card-footer">
        <span className="score-badge">⭐ {job.score}/10</span>
      </div>
    </div>
  );

  const renderBoard = (title, jobList) => (
    <div className="kanban-board-section">
      <h2 className="board-title">{title} ({jobList.length})</h2>
      <div className="kanban-lanes">
        {COLUMNS.map(status => {
          const colJobs = jobList.filter(j => j.status === status);
          return (
            <div 
              key={status} 
              className="kanban-lane"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status)}
            >
              <div className={`lane-header status-${status.replace(' ', '-').toLowerCase()}`}>
                {status} ({colJobs.length})
              </div>
              <div className="lane-content">
                {colJobs.map(renderCard)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard (Kanban)</h1>
      </div>
      
      {renderBoard('Favoritas', favorites)}
      <hr className="board-divider" />
      {renderBoard('Demais Vagas', others)}
    </div>
  );
}
