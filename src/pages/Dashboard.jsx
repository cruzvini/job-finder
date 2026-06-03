import { useState } from 'react';
import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Star, Calendar, ArrowUpRight, CheckCircle2, AlertTriangle, Play, HelpCircle } from 'lucide-react';
import { getInteractionColor, formatDate } from '../utils/dateUtils';
import './Dashboard.css';

const COLUMNS = ['Candidatura', 'Entrevista RH', 'Entrevista técnica', 'Proposta', 'Descartada'];

export default function Dashboard() {
  const { jobs, updateJob, searchQuery } = useJobs();
  const { openModal } = useModal();
  const [draggedJobId, setDraggedJobId] = useState(null);

  // Filtrar apenas vagas que não sejam Banco de Talentos para as estatísticas principais
  const activeJobs = jobs.filter(j => j.status !== 'Banco de talentos');

  const favorites = activeJobs.filter(j => j.isFavorite);
  const others = activeJobs.filter(j => !j.isFavorite);

  // Estatísticas
  const totalApps = activeJobs.length;
  const inInterviews = activeJobs.filter(j => ['Entrevista RH', 'Entrevista técnica'].includes(j.status)).length;
  const offersCount = activeJobs.filter(j => j.status === 'Proposta').length;
  const rejectedCount = activeJobs.filter(j => j.status === 'Descartada').length;
  
  // Taxa de conversão: (entrevistados ou com proposta) / total
  const converted = activeJobs.filter(j => ['Entrevista RH', 'Entrevista técnica', 'Proposta'].includes(j.status)).length;
  const conversionRate = totalApps > 0 ? Math.round((converted / totalApps) * 100) : 0;

  const handleDragStart = (e, id) => {
    setDraggedJobId(id);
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

  const renderCard = (job) => {
    const priority = getPriorityConfig(job.priority);
    return (
      <div 
        key={job.id} 
        className="kanban-card"
        draggable 
        onDragStart={(e) => handleDragStart(e, job.id)}
        onClick={() => openModal(job.id)}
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
        
        <h3 className="card-job-title">{job.title}</h3>

        <div className="card-tags-row">
          {job.salary && <span className="card-tag salary-tag">R$ {job.salary}</span>}
          {job.score && <span className="card-tag score-tag">★ {job.score}/10</span>}
        </div>
        
        <div className="card-footer">
          <span className={`priority-pill ${priority.class}`}>
            <span className="priority-dot" style={{ backgroundColor: priority.color }}></span>
            {priority.label}
          </span>
          
          {job.lastInteractionDate && (
            <span className="card-date-badge" style={{ color: getInteractionColor(job.lastInteractionDate, job.status) }}>
              <Calendar size={11} /> {formatDate(job.lastInteractionDate)}
            </span>
          )}
        </div>
      </div>
    );
  };

  const filterJobs = (jobList) => {
    if (!searchQuery) return jobList;
    const query = searchQuery.toLowerCase();
    return jobList.filter(job => 
      job.company.toLowerCase().includes(query) ||
      job.title.toLowerCase().includes(query) ||
      job.status.toLowerCase().includes(query) ||
      (job.priority && job.priority.toLowerCase().includes(query)) ||
      (job.origin && job.origin.toLowerCase().includes(query))
    );
  };

  const renderBoard = (boardTitle, rawJobs) => {
    const filteredJobs = filterJobs(rawJobs);
    
    return (
      <div className="kanban-board-section">
        <h2 className="board-title">{boardTitle} ({filteredJobs.length})</h2>
        <div className="kanban-lanes">
          {COLUMNS.map(status => {
            const colJobs = filteredJobs.filter(j => j.status === status);
            return (
              <div 
                key={status} 
                className="kanban-lane"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, status)}
              >
                <div className={`lane-header status-${status.replace(' ', '-').toLowerCase()}`}>
                  <span>{status}</span>
                  <span className="lane-count">{colJobs.length}</span>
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
  };

  return (
    <div className="dashboard-container">
      {/* Top compact metrics banner */}
      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span>Candidaturas</span>
            <ArrowUpRight size={14} className="metric-icon blue" />
          </div>
          <div className="metric-value">{totalApps}</div>
          <span className="metric-subtitle">Vagas no funil ativo</span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Em Entrevista</span>
            <Play size={14} className="metric-icon purple" />
          </div>
          <div className="metric-value">{inInterviews}</div>
          <span className="metric-subtitle">Processos com RH ou Técnico</span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Taxa de Conversão</span>
            <CheckCircle2 size={14} className="metric-icon green" />
          </div>
          <div className="metric-value">{conversionRate}%</div>
          <span className="metric-subtitle">Avanço até entrevista/proposta</span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Ofertas</span>
            <Star size={14} className="metric-icon gold" />
          </div>
          <div className="metric-value">{offersCount}</div>
          <span className="metric-subtitle">Propostas financeiras ativas</span>
        </div>
      </section>

      {/* Kanban boards */}
      {favorites.length > 0 && renderBoard('Vagas Favoritas', favorites)}
      {favorites.length > 0 && <hr className="board-divider" />}
      {renderBoard('Oportunidades em Andamento', others)}
    </div>
  );
}
