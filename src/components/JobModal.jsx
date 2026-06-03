import { useState, useEffect } from 'react';
import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Save, X, Plus, Trash2, ExternalLink, Copy, Sparkles } from 'lucide-react';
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
  description: '',
  lastInteractionDate: new Date().toISOString().split('T')[0]
};

const getEmojiForScore = (score) => {
  if (score <= 4) return '😞';
  if (score <= 7) return '😐';
  return '😊';
};

const getColorForScore = (score) => {
  if (score <= 4) return 'var(--status-discarded)'; // Red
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
  const [isScraping, setIsScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  const handleAutoFill = async (url) => {
    if (!url) return;
    setIsScraping(true);
    setScrapeError(null);
    try {
      const response = await fetch('http://localhost:3001/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await response.json();
      if (response.ok) {
        setFormData(prev => {
          return {
            ...prev,
            company: data.company || prev.company,
            title: prev.status === 'Banco de talentos' ? prev.title : (data.title || prev.title),
            description: data.description || prev.description || '',
            requirements: data.requirements || prev.requirements,
            origin: data.origin || prev.origin,
            linkedinLink: url.includes('linkedin.com') ? url : prev.linkedinLink,
            otherLink: !url.includes('linkedin.com') ? url : prev.otherLink
          };
        });
      } else {
        setScrapeError(data.error || 'Erro ao importar dados da vaga.');
      }
    } catch (err) {
      console.error(err);
      setScrapeError('Não foi possível conectar ao servidor de importação local. Verifique se ele está rodando.');
    } finally {
      setIsScraping(false);
    }
  };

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
      setIsDescriptionExpanded(false);

      // Forçar auto-resize nos textareas caso eles tenham texto ao abrir o modal (exceto a descrição)
      setTimeout(() => {
        const textareas = document.querySelectorAll('.job-form textarea:not([name="description"])');
        textareas.forEach(ta => {
          ta.style.height = 'auto';
          ta.style.height = `${ta.scrollHeight}px`;
        });
      }, 50);
    }
  }, [isModalOpen, editingJobId]);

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

  const handleContactStatusChange = (field, index, newStatus) => {
    const newArray = [...formData[field]];
    newArray[index] = {
      ...newArray[index],
      contactStatus: newStatus,
      contacted: newStatus !== 'Não contatado'
    };
    setFormData(prev => ({ ...prev, [field]: newArray }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({ 
      ...prev, 
      [field]: [...prev[field], { name: '', linkedin: '', contacted: false, contactStatus: 'Não contatado' }] 
    }));
  };

  const removeArrayItem = (field, index) => {
    const newArray = formData[field].filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, [field]: newArray }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSubmit = { ...formData };
    if (dataToSubmit.status === 'Banco de talentos' && !dataToSubmit.title) {
      dataToSubmit.title = 'Banco de Talentos';
    }
    if (editingJobId) {
      updateJob(editingJobId, dataToSubmit);
    } else {
      addJob(dataToSubmit);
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
            <select 
              className="contact-status-select"
              value={contact.contactStatus || (contact.contacted ? 'Mensagem enviada' : 'Não contatado')}
              onChange={(e) => handleContactStatusChange(field, index, e.target.value)}
            >
              <option value="Não contatado">Não contatado</option>
              <option value="Convite enviado">Convite enviado</option>
              <option value="Mensagem enviada">Mensagem enviada</option>
              <option value="Conectado/Lido">Conectado/Lido</option>
              <option value="Respondeu">Respondeu</option>
            </select>
          )}
          <button type="button" className="btn-icon-delete" onClick={() => removeArrayItem(field, index)}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );

  const isTalentPool = formData.status === 'Banco de talentos';

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} onScroll={handleScroll}>
        <div className="modal-header">
          <h2>{editingJobId ? 'Editar Vaga' : 'Nova Vaga'}</h2>
          <button className="close-btn" onClick={closeModal}><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="job-form">
          {isScraping && (
            <div className="scrape-loading-banner">
              <div className="spinner-small"></div>
              <span>Buscando e importando dados da vaga...</span>
            </div>
          )}
          {scrapeError && (
            <div className="scrape-error-banner">
              <span>{scrapeError}</span>
            </div>
          )}
          <div className="form-grid">
            {/* Informações Básicas */}
            <div className="form-group full-width">
              <h3>{isTalentPool ? 'Banco de Talentos' : 'Informações Básicas'}</h3>
            </div>
            
            <div className="form-group full-width">
              <label>Resumo e Observações (Notas)</label>
              <textarea name="notes" rows="2" value={formData.notes || ''} onChange={handleChange} onInput={handleTextareaResize} placeholder="Anotações gerais, informações da empresa, motivos para manter no banco..."></textarea>
            </div>
            
            <div className="form-group full-width">
              <div className="description-label-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ margin: 0 }}>Descrição e detalhamento da vaga</label>
                {formData.description && (
                  <button 
                    type="button" 
                    className="expand-toggle-btn"
                    onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                  >
                    {isDescriptionExpanded ? 'Recolher ⬆️' : 'Expandir ⬇️'}
                  </button>
                )}
              </div>
              <textarea 
                name="description" 
                value={formData.description || ''} 
                onChange={handleChange} 
                placeholder="Insira ou importe a descrição detalhada da vaga..."
                className={`description-textarea ${isDescriptionExpanded ? 'expanded' : 'collapsed'}`}
              ></textarea>
            </div>
            
            <div className="form-group">
              <label>Empresa *</label>
              <input required type="text" name="company" value={formData.company} onChange={handleChange} />
            </div>
            {!isTalentPool && (
              <div className="form-group">
                <label>Nome da Vaga *</label>
                <input required={!isTalentPool} type="text" name="title" value={formData.title} onChange={handleChange} />
              </div>
            )}
            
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
                    <button type="button" className="btn-icon-inside autocomplete-btn" onClick={() => handleAutoFill(formData.linkedinLink)} title="Autocompletar com dados desta vaga" disabled={isScraping}>
                      <Sparkles size={16} />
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
                    <button type="button" className="btn-icon-inside autocomplete-btn" onClick={() => handleAutoFill(formData.otherLink)} title="Autocompletar com dados desta vaga" disabled={isScraping}>
                      <Sparkles size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {!isTalentPool && (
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
            )}

            {/* Detalhes Extra */}
            {!isTalentPool && (
              <>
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
              </>
            )}

            {/* Candidatura */}
            <div className="form-group full-width">
              <hr />
              <h3>Candidatura e Status</h3>
            </div>

            {!isTalentPool && (
              <>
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
              </>
            )}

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
              <label>{isTalentPool ? 'Data da Última Visualização' : 'Data da Última Interação'}</label>
              <input type="date" name="lastInteractionDate" value={formData.lastInteractionDate || ''} onChange={handleChange} />
            </div>
            
            {!isTalentPool && (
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
                    color: getColorForScore(formData.score),
                    accentColor: getColorForScore(formData.score),
                    background: `linear-gradient(to right, ${getColorForScore(formData.score)} ${(formData.score - 1) * 11.11}%, var(--slider-track-bg) ${(formData.score - 1) * 11.11}%)`
                  }}
                />
              </div>
            )}

            {/* Contatos */}
            {!isTalentPool && (
              <>
                <div className="form-group full-width">
                  <hr />
                  <h3>Contatos e Indicação</h3>
                </div>

                {renderContactList('recruiters', 'Recrutadores/RH')}
                {renderContactList('techLeads', 'Possível Liderança/Tech')}
                {renderContactList('referrals', 'Indicações', false)}
              </>
            )}

            {/* Requisitos e Observações */}
            {!isTalentPool && (
              <>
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
              </>
            )}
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
