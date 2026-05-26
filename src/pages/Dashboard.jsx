import { useState } from 'react';
import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Star, Calendar } from 'lucide-react';
import { getInteractionColor, formatDate } from '../utils/dateUtils';
import './Dashboard.css';

const COLUMNS = ['Candidatura', 'Entrevista RH', 'Entrevista técnica', 'Proposta', 'Descartada'];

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
      <div className="card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
        <span className="score-badge" style={{ padding: '0.2rem 0.5rem', marginBottom: 0 }}>⭐ {job.score}/10</span>
        {job.lastInteractionDate && (
          <span style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', color: getInteractionColor(job.lastInteractionDate, job.status) }}>
            <Calendar size={12} /> {formatDate(job.lastInteractionDate)}
          </span>
        )}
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
