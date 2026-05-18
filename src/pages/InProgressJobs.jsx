import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Star } from 'lucide-react';
import './Dashboard.css';

export default function InProgressJobs() {
  const { jobs, updateJob } = useJobs();
  const { openModal } = useModal();

  const inProgressJobs = jobs.filter(j => ['Candidatura', 'Entrevista RH', 'Entrevista técnica'].includes(j.status));

  const toggleFavorite = (e, job) => {
    e.stopPropagation();
    updateJob(job.id, { isFavorite: !job.isFavorite });
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Vagas Em Andamento ({inProgressJobs.length})</h1>
      </div>
      
      <div className="lane-content" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', flex: 'none' }}>
        {inProgressJobs.map(job => (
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
            <div className="card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className={`lane-header status-${job.status.replace(' ', '-').toLowerCase()}`} style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', marginBottom: 0 }}>{job.status}</span>
              <span className="score-badge">⭐ {job.score}/10</span>
            </div>
          </div>
        ))}
        {inProgressJobs.length === 0 && (
          <p style={{ color: 'var(--text-secondary)' }}>Nenhuma vaga em andamento.</p>
        )}
      </div>
    </div>
  );
}
