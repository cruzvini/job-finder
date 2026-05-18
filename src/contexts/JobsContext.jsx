import { createContext, useState, useEffect, useContext } from 'react';

// Dados Iniciais Mockados - Atualizados para o formato V2.1 (Arrays de contatos)
const MOCK_JOBS = [
  {
    id: '1', company: 'Nubank', title: 'QA Senior (Mobile)', linkedinLink: 'https://linkedin.com/jobs/123', otherLink: 'https://nubank.gupy.io', applyDate: '2026-05-01', origin: 'Gupy', requirements: 'Cypress, Appium, CI/CD, Testes de Performance.', unmetRequirements: 'K6 para performance (tenho mais exp com JMeter).', 
    recruiters: [{ name: 'Maria Silva', linkedin: '', contacted: true }], 
    techLeads: [{ name: 'João Souza', linkedin: '', contacted: false }], 
    referrals: [], 
    status: 'Entrevista técnica', score: 9, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: true, notes: ''
  },
  {
    id: '2', company: 'Mercado Livre', title: 'Staff QA Engineer', linkedinLink: 'https://linkedin.com/jobs/456', otherLink: '', applyDate: '2026-05-05', origin: 'LinkedIn', requirements: 'Automação API, Java, Selenium, Gestão técnica de time.', unmetRequirements: 'Java (atualmente foco mais em JS/TS).', 
    recruiters: [{ name: 'Carlos Oliveira', linkedin: '', contacted: true }], 
    techLeads: [], 
    referrals: [{ name: 'Pedro (Ex-colega)', linkedin: '', contacted: false }], 
    status: 'Candidatura', score: 8, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: false, notes: ''
  },
  {
    id: '3', company: 'Itaú Unibanco', title: 'Engenheiro de Testes Sênior', linkedinLink: '', otherLink: 'https://itau.com/carreiras', applyDate: '2026-05-10', origin: 'Site da Empresa', requirements: 'Testes em mainframe, Automação Web, BDD, Cucumber.', unmetRequirements: 'Testes em mainframe.', 
    recruiters: [{ name: 'Ana Costa', linkedin: '', contacted: false }], 
    techLeads: [{ name: 'Marcos Lima', linkedin: '', contacted: false }], 
    referrals: [], 
    status: 'Entrevista RH', score: 7, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: false, notes: ''
  },
  {
    id: '4', company: 'Creditas', title: 'QA Senior', linkedinLink: 'https://linkedin.com/jobs/789', otherLink: '', applyDate: '2026-05-12', origin: 'LinkedIn', requirements: 'Playwright, TypeScript, GraphQL, AWS.', unmetRequirements: 'Nenhum, atendo todos muito bem.', 
    recruiters: [{ name: 'Julia Mendes', linkedin: '', contacted: true }], 
    techLeads: [], 
    referrals: [], 
    status: 'Proposta', score: 10, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: true, notes: ''
  },
  {
    id: '5', company: 'C6 Bank', title: 'QA Specialist', linkedinLink: '', otherLink: '', applyDate: '2026-05-13', origin: 'Email', requirements: 'Automação mobile nativa, Swift, Kotlin, CI/CD complexo.', unmetRequirements: 'Swift nativo.', 
    recruiters: [{ name: 'Felipe Santos', linkedin: '', contacted: true }], 
    techLeads: [], 
    referrals: [], 
    status: 'Descartada', discardReason: 'Salário abaixo da pretensão e presencial.', score: 5, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: false, notes: ''
  },
  {
    id: '6', company: 'Ifood', title: 'QA Engineer Senior', linkedinLink: 'https://linkedin.com/jobs/111', otherLink: '', applyDate: '2026-05-14', origin: 'LinkedIn', requirements: 'Testes de carga, Datadog, Cypress, AWS.', unmetRequirements: '', 
    recruiters: [{ name: 'Camila Rocha', linkedin: '', contacted: false }], 
    techLeads: [], 
    referrals: [], 
    status: 'Salva', score: 9, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: true, notes: ''
  },
  {
    id: '7', company: 'PicPay', title: 'Senior Quality Assurance', linkedinLink: 'https://linkedin.com/jobs/222', otherLink: 'https://picpay.gupy.io', applyDate: '2026-04-20', origin: 'Gupy', requirements: 'Postman, RestAssured, Cypress.', unmetRequirements: '', 
    recruiters: [{ name: 'Lucas Almeida', linkedin: '', contacted: true }], 
    techLeads: [{ name: 'Fernanda Lima', linkedin: '', contacted: true }], 
    referrals: [{ name: 'Thiago', linkedin: '', contacted: false }], 
    status: 'Descartada', discardReason: 'Vaga congelada pela empresa.', score: 8, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: false, notes: ''
  },
  {
    id: '8', company: 'QuintoAndar', title: 'QA Senior (Backend)', linkedinLink: '', otherLink: 'https://quintoandar.com/jobs', applyDate: '2026-05-02', origin: 'Site da Empresa', requirements: 'Python, PyTest, Docker, Kubernetes.', unmetRequirements: 'Kubernetes profundo.', 
    recruiters: [{ name: 'Beatriz Costa', linkedin: '', contacted: false }], 
    techLeads: [], 
    referrals: [], 
    status: 'Candidatura', score: 7, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: false, notes: ''
  },
  {
    id: '9', company: 'Gympass', title: 'Software Development Engineer in Test', linkedinLink: 'https://linkedin.com/jobs/333', otherLink: '', applyDate: '2026-05-08', origin: 'LinkedIn', requirements: 'Cypress, Ruby, Selenium.', unmetRequirements: 'Ruby (já trabalhei, mas faz tempo).', 
    recruiters: [{ name: 'Renato Silva', linkedin: '', contacted: true }], 
    techLeads: [], 
    referrals: [], 
    status: 'Entrevista RH', score: 6, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: false, notes: ''
  },
  {
    id: '10', company: 'XP Inc.', title: 'QA Senior - Investimentos', linkedinLink: 'https://linkedin.com/jobs/444', otherLink: '', applyDate: '2026-05-15', origin: 'LinkedIn', requirements: 'Mercado financeiro, Automação API pesada, C#.', unmetRequirements: 'C# (foco em Node).', 
    recruiters: [{ name: 'Marina Gomes', linkedin: '', contacted: false }], 
    techLeads: [], 
    referrals: [], 
    status: 'Salva', score: 7, createdAt: new Date().toISOString(), resumeLink: '', isFavorite: false, notes: ''
  }
];

const STORAGE_KEY = '@qa-tracker:jobs';

export const JobsContext = createContext();

export function JobsProvider({ children }) {
  const [jobs, setJobs] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    return [];
  });

  // Seed initial data se não tiver nada
  useEffect(() => {
    if (jobs.length === 0) {
      const seededJobs = [...MOCK_JOBS];
      setJobs(seededJobs);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seededJobs));
    }
  }, [jobs.length]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
  }, [jobs]);

  // Transform migration for old items that don't have arrays
  useEffect(() => {
    let modified = false;
    const migratedJobs = jobs.map(job => {
      let changed = false;
      let newJob = { ...job };
      
      if (!Array.isArray(newJob.recruiters)) {
        newJob.recruiters = job.recruiter ? [{ name: job.recruiter, linkedin: '', contacted: job.msgRecruiter || false }] : [];
        changed = true;
      }
      if (!Array.isArray(newJob.techLeads)) {
        newJob.techLeads = job.techLead ? [{ name: job.techLead, linkedin: '', contacted: job.msgLeader || false }] : [];
        changed = true;
      }
      if (!Array.isArray(newJob.referrals)) {
        newJob.referrals = job.referral ? [{ name: job.referral, linkedin: '', contacted: false }] : [];
        changed = true;
      }
      
      if (changed) {
        modified = true;
        // Limpar chaves antigas para não poluir
        delete newJob.recruiter;
        delete newJob.msgRecruiter;
        delete newJob.techLead;
        delete newJob.msgLeader;
        delete newJob.referral;
      }
      
      return newJob;
    });

    if (modified) {
      setJobs(migratedJobs);
    }
  }, [jobs]);

  const addJob = (job) => {
    const newJob = {
      ...job,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    setJobs(prev => [newJob, ...prev]);
  };

  const updateJob = (id, updates) => {
    setJobs(prev => prev.map(job => job.id === id ? { ...job, ...updates } : job));
  };

  const deleteJob = (id) => {
    setJobs(prev => prev.filter(job => job.id !== id));
  };

  return (
    <JobsContext.Provider value={{ jobs, addJob, updateJob, deleteJob }}>
      {children}
    </JobsContext.Provider>
  );
}

export const useJobs = () => useContext(JobsContext);
