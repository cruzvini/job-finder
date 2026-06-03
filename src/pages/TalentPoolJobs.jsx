import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Star, Calendar, ExternalLink, Globe } from 'lucide-react';
import { getInteractionColor, formatDate } from '../utils/dateUtils';
import './Dashboard.css';

export default function TalentPoolJobs() {
  const { jobs, updateJob, searchQuery } = useJobs();
  const { openModal } = useModal();

  const talentPoolJobs = jobs.filter(j => j.status === 'Banco de talentos');

  const toggleFavorite = (e, job) => {
    e.stopPropagation();
    updateJob(job.id, { isFavorite: !job.isFavorite });
  };

  const getCompanyAvatar = (name) => {
    if (!name) return '?';
    return name.slice(0, 2).toUpperCase();
  };

  const filterJobs = (jobList) => {
    if (!searchQuery) return jobList;
    const query = searchQuery.toLowerCase();
    return jobList.filter(job => 
      job.company.toLowerCase().includes(query) ||
      (job.notes && job.notes.toLowerCase().includes(query)) ||
      (job.priority && job.priority.toLowerCase().includes(query))
    );
  };

  const filteredJobs = filterJobs(talentPoolJobs);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header" style={{ marginBottom: '1.5rem' }}>
        <h1>Banco de Talentos</h1>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Empresas e oportunidades mapeadas para interações futuras ({talentPoolJobs.length})
        </span>
      </div>
      
      <div className="lane-content" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem', flex: 'none' }}>
        {filteredJobs.map(job => (
          <div 
            key={job.id} 
            className="kanban-card talent-pool-card"
            onClick={() => openModal(job.id)}
            style={{ minHeight: '160px', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}
          >
            <div className="card-header">
              <div className="card-company-info">
                <div className="company-logo-badge" style={{ background: 'linear-gradient(135deg, var(--text-muted), var(--status-saved))' }}>
                  {getCompanyAvatar(job.company)}
                </div>
                <span className="company-name" style={{ fontSize: '0.9rem' }}>{job.company}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} onClick={(e) => e.stopPropagation()}>
                {job.linkedinLink && (
                  <a 
                    href={job.linkedinLink.startsWith('http') ? job.linkedinLink : `https://${job.linkedinLink}`}
                    target="_blank" 
                    rel="noopener noreferrer" 
                    title="LinkedIn"
                    style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}
                  >
                    <ExternalLink size={14} />
                  </a>
                )}
                {job.otherLink && (
                  <a 
                    href={job.otherLink.startsWith('http') ? job.otherLink : `https://${job.otherLink}`}
                    target="_blank" 
                    rel="noopener noreferrer" 
                    title="Site/Vaga"
                    style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}
                  >
                    <Globe size={14} />
                  </a>
                )}
                <button className="favorite-btn" onClick={(e) => toggleFavorite(e, job)} style={{ padding: 0 }}>
                  <Star size={14} fill={job.isFavorite ? '#fbbf24' : 'none'} color={job.isFavorite ? '#fbbf24' : 'var(--text-muted)'} />
                </button>
              </div>
            </div>
            
            {job.notes ? (
              <p className="job-notes-preview" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0.2rem 0', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'normal', lineHeight: '1.4', flexGrow: 1 }}>
                {job.notes}
              </p>
            ) : (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', margin: '0.2rem 0', flexGrow: 1 }}>Sem observações salvas.</p>
            )}

            <div className="card-footer" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.04)', paddingTop: '0.5rem', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="score-badge" style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem' }}>Banco</span>
              {job.lastInteractionDate && (
                <span style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px', color: getInteractionColor(job.lastInteractionDate, job.status) }}>
                  <Calendar size={11} /> {formatDate(job.lastInteractionDate)}
                </span>
              )}
            </div>
          </div>
        ))}
        {filteredJobs.length === 0 && (
          <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', gridColumn: '1 / -1' }}>Nenhuma oportunidade encontrada no Banco de Talentos.</p>
        )}
      </div>
    </div>
  );
}
