import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Star } from 'lucide-react';
import './Dashboard.css'; // Reusing some card styles

export default function SavedJobs() {
  const { jobs, updateJob } = useJobs();
  const { openModal } = useModal();

  const savedJobs = jobs.filter(j => j.status === 'Salva');

  const toggleFavorite = (e, job) => {
    e.stopPropagation();
    updateJob(job.id, { isFavorite: !job.isFavorite });
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Vagas Salvas ({savedJobs.length})</h1>
      </div>
      
      <div className="lane-content" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', flex: 'none' }}>
        {savedJobs.map(job => (
          <div 
            key={job.id} 
            className="kanban-card"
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
        ))}
        {savedJobs.length === 0 && (
          <p style={{ color: 'var(--text-secondary)' }}>Nenhuma vaga salva no momento.</p>
        )}
      </div>
    </div>
  );
}
