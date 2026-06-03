import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Star, Calendar } from 'lucide-react';
import { getInteractionColor, formatDate } from '../utils/dateUtils';
import './Dashboard.css';

export default function InProgressJobs() {
  const { jobs, updateJob, searchQuery } = useJobs();
  const { openModal } = useModal();

  const inProgressJobs = jobs.filter(j => ['Candidatura', 'Entrevista RH', 'Entrevista técnica'].includes(j.status));

  const toggleFavorite = (e, job) => {
    e.stopPropagation();
    updateJob(job.id, { isFavorite: !job.isFavorite });
  };

  const getCompanyAvatar = (name) => {
    if (!name) return '?';
    return name.slice(0, 2).toUpperCase();
  };

  const getPriorityConfig = (priority) => {
    const config = {
      low: { label: 'Baixa', class: 'p-low', color: '#64748b' },
      medium: { label: 'Média', class: 'p-medium', color: '#fbbf24' },
      high: { label: 'Alta', class: 'p-high', color: '#f87171' },
      urgent: { label: 'Urgente', class: 'p-urgent', color: '#ef4444' }
    };
    return config[priority || 'medium'];
  };

  const filterJobs = (jobList) => {
    if (!searchQuery) return jobList;
    const query = searchQuery.toLowerCase();
    return jobList.filter(job => 
      job.company.toLowerCase().includes(query) ||
      job.title.toLowerCase().includes(query) ||
      job.status.toLowerCase().includes(query)
    );
  };

  const filteredJobs = filterJobs(inProgressJobs);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header" style={{ marginBottom: '1.5rem' }}>
        <h1>Processos Em Andamento</h1>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Candidaturas ativas e entrevistas em andamento ({inProgressJobs.length})
        </span>
      </div>
      
      <div className="lane-content" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem', flex: 'none' }}>
        {filteredJobs.map(job => {
          const priority = getPriorityConfig(job.priority);
          return (
            <div 
              key={job.id} 
              className="kanban-card"
              onClick={() => openModal(job.id)}
              style={{ minHeight: '150px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
            >
              <div className="card-header">
                <div className="card-company-info">
                  <div className="company-logo-badge">
                    {getCompanyAvatar(job.company)}
                  </div>
                  <span className="company-name">{job.company}</span>
                </div>
                <button className="favorite-btn" onClick={(e) => toggleFavorite(e, job)}>
                  <Star size={14} fill={job.isFavorite ? '#fbbf24' : 'none'} color={job.isFavorite ? '#fbbf24' : 'var(--text-muted)'} />
                </button>
              </div>
              
              <h3 className="card-job-title" style={{ fontSize: '0.9rem' }}>{job.title}</h3>
              
              <div className="card-tags-row">
                <span className={`status-tag-inline status-${job.status.replace(' ', '-').toLowerCase()}`}>
                  {job.status}
                </span>
                {job.salary && <span className="card-tag salary-tag">R$ {job.salary}</span>}
                {job.score && <span className="card-tag score-tag">★ {job.score}/10</span>}
              </div>

              <div className="card-footer" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.04)', paddingTop: '0.5rem', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className={`priority-pill ${priority.class}`}>
                  <span className="priority-dot" style={{ backgroundColor: priority.color }}></span>
                  {priority.label}
                </span>
                {job.lastInteractionDate && (
                  <span style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px', color: getInteractionColor(job.lastInteractionDate, job.status) }}>
                    <Calendar size={11} /> {formatDate(job.lastInteractionDate)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {filteredJobs.length === 0 && (
          <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', gridColumn: '1 / -1' }}>Nenhuma candidatura ativa localizada.</p>
        )}
      </div>
    </div>
  );
}
