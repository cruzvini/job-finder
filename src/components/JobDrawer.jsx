import { useState, useEffect } from 'react';
import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { Save, X, Plus, Trash2, ExternalLink, Copy, Sparkles, Calendar, Star, DollarSign, AlertCircle } from 'lucide-react';
import './JobDrawer.css';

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
  priority: 'medium',
  lastInteractionDate: new Date().toISOString().split('T')[0]
};

const getEmojiForScore = (score) => {
  if (score <= 4) return '😞';
  if (score <= 7) return '😐';
  return '😊';
};

const getColorForScore = (score) => {
  if (score <= 4) return 'var(--status-discarded)';
  if (score <= 7) return 'var(--status-tech)';
  return 'var(--status-offer)';
};

const getValidUrl = (url) => {
  if (!url) return '';
  return url.startsWith('http') ? url : `https://${url}`;
};

export default function JobDrawer() {
  const { isModalOpen: isDrawerOpen, editingJobId, closeModal: closeDrawer } = useModal();
  const { jobs, addJob, updateJob, deleteJob } = useJobs();
  
  const [formData, setFormData] = useState(INITIAL_STATE);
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
        setFormData(prev => ({
          ...prev,
          company: data.company || prev.company,
          title: prev.status === 'Banco de talentos' ? prev.title : (data.title || prev.title),
          description: data.description || prev.description || '',
          requirements: data.requirements || prev.requirements,
          origin: data.origin || prev.origin,
          linkedinLink: url.includes('linkedin.com') ? url : prev.linkedinLink,
          otherLink: !url.includes('linkedin.com') ? url : prev.otherLink
        }));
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

  useEffect(() => {
    if (isDrawerOpen) {
      if (editingJobId) {
        const existingJob = jobs.find(j => j.id === editingJobId);
        if (existingJob) setFormData({ ...INITIAL_STATE, ...existingJob });
      } else {
        setFormData(INITIAL_STATE);
      }
      setIsDescriptionExpanded(false);
    }
  }, [isDrawerOpen, editingJobId]);

  if (!isDrawerOpen) return null;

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
    closeDrawer();
  };

  const handleDelete = () => {
    if (editingJobId && window.confirm('Tem certeza que deseja deletar esta vaga?')) {
      deleteJob(editingJobId);
      closeDrawer();
    }
  };

  const renderContactList = (field, label, showContacted = true) => (
    <div className="drawer-contact-section">
      <div className="contact-list-header">
        <label>{label}</label>
        <button type="button" className="btn-add-contact" onClick={() => addArrayItem(field)}>
          <Plus size={14} /> Adicionar
        </button>
      </div>
      {formData[field].map((contact, index) => (
        <div key={index} className="drawer-contact-card">
          <input 
            type="text" 
            placeholder="Nome" 
            value={contact.name} 
            onChange={(e) => handleArrayChange(field, index, 'name', e.target.value)} 
            className="contact-input"
          />
          <div className="contact-linkedin-row">
            <div className="input-with-icon-small">
              <input 
                type="url" 
                placeholder="LinkedIn" 
                value={contact.linkedin} 
                onChange={(e) => handleArrayChange(field, index, 'linkedin', e.target.value)} 
              />
              {contact.linkedin && (
                <div className="contact-action-buttons">
                  <a href={getValidUrl(contact.linkedin)} target="_blank" rel="noopener noreferrer" className="contact-icon-btn" title="Abrir link">
                    <ExternalLink size={12} />
                  </a>
                  <button type="button" className="contact-icon-btn" onClick={(e) => handleCopy(e, contact.linkedin)} title="Copiar link">
                    <Copy size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>
          {showContacted && (
            <select 
              className="drawer-contact-select"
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
          <button type="button" className="contact-delete-btn" onClick={() => removeArrayItem(field, index)}>
            <Trash2 size={14} /> Remover contato
          </button>
        </div>
      ))}
    </div>
  );

  const isTalentPool = formData.status === 'Banco de talentos';

  return (
    <div className="drawer-overlay" onClick={closeDrawer}>
      <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
        <header className="drawer-header">
          <div className="drawer-title-area">
            <span className="drawer-subtitle">{isTalentPool ? 'Banco de Talentos' : 'Processo Seletivo'}</span>
            <h2>{editingJobId ? 'Editar Detalhes' : 'Nova Oportunidade'}</h2>
          </div>
          <button className="drawer-close-btn" onClick={closeDrawer}><X size={20} /></button>
        </header>

        <form onSubmit={handleSubmit} className="drawer-form-container">
          {isScraping && (
            <div className="drawer-banner info">
              <div className="drawer-spinner"></div>
              <span>Importando dados do portal...</span>
            </div>
          )}
          {scrapeError && (
            <div className="drawer-banner error">
              <AlertCircle size={16} />
              <span>{scrapeError}</span>
            </div>
          )}

          <div className="drawer-split-body">
            {/* Main pane (Left - 60%) */}
            <div className="drawer-main-pane">
              <div className="drawer-group">
                <label>Empresa *</label>
                <input 
                  required 
                  type="text" 
                  name="company" 
                  value={formData.company} 
                  onChange={handleChange} 
                  placeholder="Nome da empresa (ex: Google)"
                  className="drawer-input large-input"
                />
              </div>

              {!isTalentPool && (
                <div className="drawer-group">
                  <label>Título do Cargo *</label>
                  <input 
                    required={!isTalentPool} 
                    type="text" 
                    name="title" 
                    value={formData.title} 
                    onChange={handleChange} 
                    placeholder="Cargo (ex: Senior QA Automation)"
                    className="drawer-input large-input"
                  />
                </div>
              )}

              <div className="drawer-group">
                <label>Resumo & Anotações</label>
                <textarea 
                  name="notes" 
                  rows="3" 
                  value={formData.notes || ''} 
                  onChange={handleChange} 
                  placeholder="Anotações importantes sobre a empresa ou a candidatura..."
                  className="drawer-textarea"
                ></textarea>
              </div>

              <div className="drawer-group">
                <div className="drawer-label-row">
                  <label>Descrição e Detalhamento da Vaga</label>
                  {formData.description && (
                    <button 
                      type="button" 
                      className="drawer-expand-btn"
                      onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                    >
                      {isDescriptionExpanded ? 'Recolher' : 'Expandir'}
                    </button>
                  )}
                </div>
                <textarea 
                  name="description" 
                  value={formData.description || ''} 
                  onChange={handleChange} 
                  placeholder="Cole aqui ou autocomplete a descrição e requisitos da vaga..."
                  className={`drawer-textarea description-textarea ${isDescriptionExpanded ? 'expanded' : 'collapsed'}`}
                ></textarea>
              </div>

              <div className="drawer-group">
                <label>Link do LinkedIn</label>
                <div className="drawer-input-with-button">
                  <input 
                    type="url" 
                    name="linkedinLink" 
                    value={formData.linkedinLink} 
                    onChange={handleChange} 
                    placeholder="https://www.linkedin.com/jobs/view/..."
                  />
                  {formData.linkedinLink && (
                    <div className="drawer-inside-actions">
                      <a href={getValidUrl(formData.linkedinLink)} target="_blank" rel="noopener noreferrer" className="drawer-inside-btn" title="Abrir link">
                        <ExternalLink size={14} />
                      </a>
                      <button type="button" className="drawer-inside-btn" onClick={(e) => handleCopy(e, formData.linkedinLink)} title="Copiar link">
                        <Copy size={14} />
                      </button>
                      <button type="button" className="drawer-inside-btn autofill-btn" onClick={() => handleAutoFill(formData.linkedinLink)} title="Autocompletar" disabled={isScraping}>
                        <Sparkles size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="drawer-group">
                <label>Outro Link (Vaga / Site)</label>
                <div className="drawer-input-with-button">
                  <input 
                    type="url" 
                    name="otherLink" 
                    value={formData.otherLink} 
                    onChange={handleChange} 
                    placeholder="https://greenhouse.io/jobs/..."
                  />
                  {formData.otherLink && (
                    <div className="drawer-inside-actions">
                      <a href={getValidUrl(formData.otherLink)} target="_blank" rel="noopener noreferrer" className="drawer-inside-btn" title="Abrir link">
                        <ExternalLink size={14} />
                      </a>
                      <button type="button" className="drawer-inside-btn" onClick={(e) => handleCopy(e, formData.otherLink)} title="Copiar link">
                        <Copy size={14} />
                      </button>
                      <button type="button" className="drawer-inside-btn autofill-btn" onClick={() => handleAutoFill(formData.otherLink)} title="Autocompletar" disabled={isScraping}>
                        <Sparkles size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {!isTalentPool && (
                <div className="drawer-group">
                  <label>Currículo Enviado (Link do Drive/Arquivo)</label>
                  <div className="drawer-input-with-button">
                    <input 
                      type="url" 
                      name="resumeLink" 
                      value={formData.resumeLink || ''} 
                      onChange={handleChange} 
                      placeholder="https://drive.google.com/resume..."
                    />
                    {formData.resumeLink && (
                      <div className="drawer-inside-actions">
                        <a href={getValidUrl(formData.resumeLink)} target="_blank" rel="noopener noreferrer" className="drawer-inside-btn" title="Abrir link">
                          <ExternalLink size={14} />
                        </a>
                        <button type="button" className="drawer-inside-btn" onClick={(e) => handleCopy(e, formData.resumeLink)} title="Copiar link">
                          <Copy size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Meta pane (Right - 40%) */}
            <div className="drawer-meta-pane">
              <div className="meta-card">
                <h4>Status & Prioridade</h4>
                
                <div className="drawer-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleChange} className="drawer-select">
                    <option value="Banco de talentos">Banco de talentos</option>
                    <option value="Candidatura">Candidatura</option>
                    <option value="Entrevista RH">Entrevista RH</option>
                    <option value="Entrevista técnica">Entrevista técnica</option>
                    <option value="Proposta">Proposta</option>
                    <option value="Descartada">Descartada</option>
                  </select>
                </div>

                <div className="drawer-group">
                  <label>Prioridade</label>
                  <select name="priority" value={formData.priority || 'medium'} onChange={handleChange} className="drawer-select">
                    <option value="low">Baixa</option>
                    <option value="medium">Média</option>
                    <option value="high">Alta</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>

                {!isTalentPool && (
                  <div className="drawer-group">
                    <label>Data de Candidatura</label>
                    <input type="date" name="applyDate" value={formData.applyDate} onChange={handleChange} className="drawer-input-date" />
                  </div>
                )}

                <div className="drawer-group">
                  <label>{isTalentPool ? 'Última Visualização' : 'Última Interação'}</label>
                  <input type="date" name="lastInteractionDate" value={formData.lastInteractionDate || ''} onChange={handleChange} className="drawer-input-date" />
                </div>
              </div>

              {!isTalentPool && (
                <div className="meta-card">
                  <h4>Oferta & Benefícios</h4>
                  
                  <div className="drawer-group">
                    <label>Pretensão Salarial</label>
                    <div className="drawer-currency-wrapper">
                      <span className="currency-prefix">R$</span>
                      <input 
                        type="text" 
                        name="salary" 
                        value={formData.salary || ''} 
                        onChange={handleSalaryChange} 
                        placeholder="0,00" 
                        className="currency-input"
                      />
                    </div>
                  </div>

                  <div className="drawer-group">
                    <label>Benefícios / Tags</label>
                    <div className="drawer-benefits-list">
                      {['CLT', 'PJ', 'Remoto', 'Híbrido', 'PLR', 'GymPass'].map(benefit => (
                        <label key={benefit} className="drawer-checkbox-label">
                          <input 
                            type="checkbox" 
                            checked={(formData.benefits || []).includes(benefit)}
                            onChange={() => handleBenefitToggle(benefit)}
                          />
                          <span>{benefit}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {!isTalentPool && (
                <div className="meta-card">
                  <h4>Meu Score</h4>
                  <div className="drawer-group">
                    <div className="drawer-score-label">
                      <span>Score:</span>
                      <strong style={{ color: getColorForScore(formData.score) }}>{formData.score}/10</strong>
                      <span className="score-emoji">{getEmojiForScore(formData.score)}</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" max="10" 
                      name="score" 
                      value={formData.score} 
                      onChange={handleChange} 
                      className="drawer-score-slider"
                      style={{ 
                        color: getColorForScore(formData.score),
                        accentColor: getColorForScore(formData.score),
                        background: `linear-gradient(to right, ${getColorForScore(formData.score)} ${(formData.score - 1) * 11.11}%, var(--slider-track-bg) ${(formData.score - 1) * 11.11}%)`
                      }}
                    />
                  </div>
                </div>
              )}

              {!isTalentPool && (
                <div className="meta-card contacts-card">
                  {renderContactList('recruiters', 'Recrutadores / RH')}
                  {renderContactList('techLeads', 'Liderança / Tech')}
                  {renderContactList('referrals', 'Indicações', false)}
                </div>
              )}
            </div>
          </div>

          <div className="drawer-actions-bar">
            {editingJobId && (
              <button type="button" className="btn btn-danger btn-drawer-delete" onClick={handleDelete}>
                <Trash2 size={16} /> Deletar Oportunidade
              </button>
            )}
            <button type="submit" className="btn btn-primary btn-drawer-save">
              <Save size={16} /> Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
