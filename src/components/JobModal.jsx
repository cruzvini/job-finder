import { useState, useEffect } from 'react';
import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Save, X, Plus, Trash2, ExternalLink, Copy } from 'lucide-react';
import './JobModal.css';

const INITIAL_STATE = {
  company: '',
  title: 'QA Senior',
  linkedinLink: '',
  otherLink: '',
  resumeLink: '',
  applyDate: new Date().toISOString().split('T')[0],
  origin: 'LinkedIn',
  requirements: '',
  unmetRequirements: '',
  benefits: [],
  salary: '',
  recruiters: [],
  techLeads: [],
  referrals: [],
  status: 'Candidatura',
  score: 5,
  isFavorite: false,
  notes: '',
  lastInteractionDate: new Date().toISOString().split('T')[0]
};

const getEmojiForScore = (score) => {
  if (score <= 4) return '😞';
  if (score <= 8) return '😐';
  return '🤩';
};

const getColorForScore = (score) => {
  if (score <= 3) return 'var(--status-discarded)'; // Red
  if (score <= 7) return 'var(--status-tech)'; // Yellow
  return 'var(--status-offer)'; // Green
};

const getValidUrl = (url) => {
  if (!url) return '';
  return url.startsWith('http') ? url : `https://${url}`;
};

export default function JobModal() {
  const { isModalOpen, editingJobId, closeModal } = useModal();
  const { jobs, addJob, updateJob, deleteJob } = useJobs();
  
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [isAtBottom, setIsAtBottom] = useState(false);

  const handleScroll = (e) => {
    const bottom = Math.ceil(e.target.scrollHeight - e.target.scrollTop) <= e.target.clientHeight + 15;
    setIsAtBottom(bottom);
  };

  useEffect(() => {
    if (isModalOpen) {
      if (editingJobId) {
        const existingJob = jobs.find(j => j.id === editingJobId);
        if (existingJob) setFormData({ ...INITIAL_STATE, ...existingJob });
      } else {
        setFormData(INITIAL_STATE);
      }

      // Forçar auto-resize nos textareas caso eles tenham texto ao abrir o modal
      setTimeout(() => {
        const textareas = document.querySelectorAll('.job-form textarea');
        textareas.forEach(ta => {
          ta.style.height = 'auto';
          ta.style.height = `${ta.scrollHeight}px`;
        });
      }, 50);
    }
  }, [isModalOpen, editingJobId, jobs]);

  if (!isModalOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value 
    }));
  };

  const handleSalaryChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value) {
      value = (Number(value) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    setFormData(prev => ({ ...prev, salary: value }));
  };

  const handleCopy = (e, text) => {
    e.preventDefault();
    if(text) navigator.clipboard.writeText(getValidUrl(text));
  };

  const handleTextareaResize = (e) => {
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const handleBenefitToggle = (benefit) => {
    setFormData(prev => {
      const current = prev.benefits || [];
      if (current.includes(benefit)) {
        return { ...prev, benefits: current.filter(b => b !== benefit) };
      }
      return { ...prev, benefits: [...current, benefit] };
    });
  };

  const handleArrayChange = (field, index, key, value) => {
    const newArray = [...formData[field]];
    newArray[index][key] = value;
    setFormData(prev => ({ ...prev, [field]: newArray }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({ 
      ...prev, 
      [field]: [...prev[field], { name: '', linkedin: '', contacted: false }] 
    }));
  };

  const removeArrayItem = (field, index) => {
    const newArray = formData[field].filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, [field]: newArray }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingJobId) {
      updateJob(editingJobId, formData);
    } else {
      addJob(formData);
    }
    closeModal();
  };

  const handleDelete = () => {
    if (editingJobId && window.confirm('Tem certeza que deseja deletar esta vaga?')) {
      deleteJob(editingJobId);
      closeModal();
    }
  };

  const renderContactList = (field, label, showContacted = true) => (
    <div className="form-group full-width contact-list-container">
      <div className="contact-list-header">
        <label>{label}</label>
        <button type="button" className="btn-icon-small" onClick={() => addArrayItem(field)} title={`Adicionar ${label}`}>
          <Plus size={16} /> Adicionar
        </button>
      </div>
      {formData[field].map((contact, index) => (
        <div key={index} className="contact-item">
          <input 
            type="text" 
            placeholder="Nome" 
            value={contact.name} 
            onChange={(e) => handleArrayChange(field, index, 'name', e.target.value)} 
          />
          <div className="input-with-icon" style={{ minWidth: '150px' }}>
            <input 
              type="url" 
              placeholder="Link do LinkedIn" 
              value={contact.linkedin} 
              onChange={(e) => handleArrayChange(field, index, 'linkedin', e.target.value)} 
            />
            {contact.linkedin && (
              <>
                <a href={getValidUrl(contact.linkedin)} target="_blank" rel="noopener noreferrer" className="btn-icon-inside link-btn" title="Abrir link">
                  <ExternalLink size={16} />
                </a>
                <button type="button" className="btn-icon-inside copy-btn" onClick={(e) => handleCopy(e, contact.linkedin)} title="Copiar link">
                  <Copy size={16} />
                </button>
              </>
            )}
          </div>
          {showContacted && (
            <label className="checkbox-label">
              <input 
                type="checkbox" 
                checked={contact.contacted} 
                onChange={(e) => handleArrayChange(field, index, 'contacted', e.target.checked)} 
              />
              Contatado?
            </label>
          )}
          <button type="button" className="btn-icon-delete" onClick={() => removeArrayItem(field, index)}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} onScroll={handleScroll}>
        <div className="modal-header">
          <h2>{editingJobId ? 'Editar Vaga' : 'Nova Vaga'}</h2>
          <button className="close-btn" onClick={closeModal}><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="job-form">
          <div className="form-grid">
            {/* Informações Básicas */}
            <div className="form-group full-width">
              <h3>Informações Básicas</h3>
            </div>
            
            <div className="form-group full-width">
              <label>Resumo e Observações (Notas)</label>
              <textarea name="notes" rows="2" value={formData.notes || ''} onChange={handleChange} onInput={handleTextareaResize} placeholder="Anotações gerais, informações da entrevista, salários conversados..."></textarea>
            </div>
            
            <div className="form-group">
              <label>Empresa *</label>
              <input required type="text" name="company" value={formData.company} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Nome da Vaga *</label>
              <input required type="text" name="title" value={formData.title} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Link LinkedIn</label>
              <div className="input-with-icon">
                <input type="url" name="linkedinLink" value={formData.linkedinLink} onChange={handleChange} />
                {formData.linkedinLink && (
                  <>
                    <a href={getValidUrl(formData.linkedinLink)} target="_blank" rel="noopener noreferrer" className="btn-icon-inside link-btn" title="Abrir link">
                      <ExternalLink size={16} />
                    </a>
                    <button type="button" className="btn-icon-inside copy-btn" onClick={(e) => handleCopy(e, formData.linkedinLink)} title="Copiar link">
                      <Copy size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="form-group">
              <label>Outro Link (Site/Plataforma)</label>
              <div className="input-with-icon">
                <input type="url" name="otherLink" value={formData.otherLink} onChange={handleChange} />
                {formData.otherLink && (
                  <>
                    <a href={getValidUrl(formData.otherLink)} target="_blank" rel="noopener noreferrer" className="btn-icon-inside link-btn" title="Abrir link">
                      <ExternalLink size={16} />
                    </a>
                    <button type="button" className="btn-icon-inside copy-btn" onClick={(e) => handleCopy(e, formData.otherLink)} title="Copiar link">
                      <Copy size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="form-group full-width">
              <label>Link do Currículo Enviado (Drive)</label>
              <div className="input-with-icon">
                <input type="url" name="resumeLink" value={formData.resumeLink || ''} onChange={handleChange} placeholder="https://drive.google.com/..." />
                {formData.resumeLink && (
                  <>
                    <a href={getValidUrl(formData.resumeLink)} target="_blank" rel="noopener noreferrer" className="btn-icon-inside link-btn" title="Abrir link">
                      <ExternalLink size={16} />
                    </a>
                    <button type="button" className="btn-icon-inside copy-btn" onClick={(e) => handleCopy(e, formData.resumeLink)} title="Copiar link">
                      <Copy size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Detalhes Extra */}
            <div className="form-group full-width">
              <hr />
              <h3>Oferta e Benefícios</h3>
            </div>

            <div className="form-group">
              <label>Pretensão Salarial</label>
              <div className="currency-input">
                <span>R$</span>
                <input type="text" name="salary" value={formData.salary || ''} onChange={handleSalaryChange} placeholder="0,00" />
              </div>
            </div>

            <div className="form-group">
              <label>Benefícios / Modalidade</label>
              <div className="benefits-grid">
                {['CLT', 'PJ', 'Remoto', 'Híbrido', 'PLR', 'GymPass'].map(benefit => (
                  <label key={benefit} className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input 
                      type="checkbox" 
                      checked={(formData.benefits || []).includes(benefit)}
                      onChange={() => handleBenefitToggle(benefit)}
                    />
                    {benefit}
                  </label>
                ))}
              </div>
            </div>

            {/* Candidatura */}
            <div className="form-group full-width">
              <hr />
              <h3>Candidatura e Status</h3>
            </div>

            <div className="form-group">
              <label>Data da Candidatura</label>
              <input type="date" name="applyDate" value={formData.applyDate} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Onde (Origem)</label>
              <select name="origin" value={formData.origin} onChange={handleChange}>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Gupy">Gupy</option>
                <option value="Email">E-mail</option>
                <option value="Site da Empresa">Site da Empresa</option>
                <option value="Outros">Outros</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status da Vaga</label>
              <select name="status" value={formData.status} onChange={handleChange}>
                <option value="Banco de talentos">Banco de talentos</option>
                <option value="Candidatura">Candidatura</option>
                <option value="Entrevista RH">Entrevista RH</option>
                <option value="Entrevista técnica">Entrevista técnica</option>
                <option value="Proposta">Proposta</option>
                <option value="Descartada">Descartada</option>
              </select>
            </div>
            <div className="form-group">
              <label>Data da Última Interação</label>
              <input type="date" name="lastInteractionDate" value={formData.lastInteractionDate || ''} onChange={handleChange} />
            </div>
            
            <div className="form-group full-width">
              <label>Meu Score: <strong style={{ color: getColorForScore(formData.score) }}>{formData.score}</strong> / 10 <span style={{ fontSize: '1.2rem' }}>{getEmojiForScore(formData.score)}</span></label>
              <input 
                type="range" 
                min="1" max="10" 
                name="score" 
                value={formData.score} 
                onChange={handleChange} 
                className="score-slider"
                style={{ 
                  accentColor: getColorForScore(formData.score),
                  background: `linear-gradient(to right, ${getColorForScore(formData.score)} ${(formData.score - 1) * 11.11}%, var(--border-color) ${(formData.score - 1) * 11.11}%)`
                }}
              />
            </div>

            {/* Contatos */}
            <div className="form-group full-width">
              <hr />
              <h3>Contatos e Indicação</h3>
            </div>

            {renderContactList('recruiters', 'Recrutadores/RH')}
            {renderContactList('techLeads', 'Possível Liderança/Tech')}
            {renderContactList('referrals', 'Indicações', false)}

            {/* Requisitos e Observações */}
            <div className="form-group full-width">
              <hr />
              <h3>Detalhes e Observações</h3>
            </div>

            <div className="form-group full-width">
              <label>Principais Requisitos</label>
              <textarea name="requirements" rows="2" value={formData.requirements} onChange={handleChange} onInput={handleTextareaResize} placeholder="Liste os requisitos da vaga..."></textarea>
            </div>
            
            <div className="form-group full-width">
              <label>Requisitos Não Atendidos / Parciais</label>
              <textarea name="unmetRequirements" rows="2" value={formData.unmetRequirements} onChange={handleChange} onInput={handleTextareaResize} placeholder="O que você precisa estudar ou focar..."></textarea>
            </div>
          </div>

          <div className={`form-actions ${isAtBottom ? 'expanded' : ''}`} style={{ justifyContent: editingJobId ? 'space-between' : 'flex-end' }}>
            {editingJobId && (
              <button type="button" className="btn btn-large btn-icon-text" style={{ backgroundColor: 'var(--status-discarded)', color: 'white' }} onClick={handleDelete}>
                <Trash2 size={20} /> <span className="btn-text-anim">Deletar Vaga</span>
              </button>
            )}
            <button type="submit" className="btn btn-primary btn-large btn-icon-text">
              <Save size={20} /> <span className="btn-text-anim">Salvar Vaga</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
