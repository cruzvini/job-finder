import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Moon, Sun, Briefcase, LayoutDashboard, ArchiveX, Plus, Users, LogOut, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import './Layout.css';

export default function Layout() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('@jobs-theme');
    return saved ? saved === 'dark' : true;
  });
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('@sidebar-collapsed');
    return saved ? saved === 'true' : false;
  });
  
  const location = useLocation();
  const navigate = useNavigate();
  const { jobs, searchQuery, setSearchQuery } = useJobs();
  const { openModal } = useModal();
  const { signOut } = useAuth();

  useEffect(() => {
    if (isDark) {
      document.body.setAttribute('data-theme', 'dark');
      localStorage.setItem('@jobs-theme', 'dark');
    } else {
      document.body.removeAttribute('data-theme');
      localStorage.setItem('@jobs-theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem('@sidebar-collapsed', isSidebarCollapsed);
  }, [isSidebarCollapsed]);

  const toggleTheme = () => setIsDark(!isDark);
  const toggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);

  const isActive = (path) => location.pathname === path ? 'active' : '';

  // Contadores
  const talentPoolCount = jobs.filter(j => j.status === 'Banco de talentos').length;
  const inProgressCount = jobs.filter(j => ['Candidatura', 'Entrevista RH', 'Entrevista técnica'].includes(j.status)).length;
  const finishedCount = jobs.filter(j => ['Descartada', 'Proposta'].includes(j.status)).length;

  return (
    <div className="app-container">
      <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!isSidebarCollapsed && (
            <div className="logo-container" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={20} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
              <h2 className="logo-text" style={{ margin: 0 }}>QA Tracker</h2>
            </div>
          )}
          {isSidebarCollapsed && (
            <div className="logo-placeholder">
              <Briefcase size={16} color="white" />
            </div>
          )}
          <button className="sidebar-toggle-btn" onClick={toggleSidebar} title={isSidebarCollapsed ? 'Expandir Menu' : 'Recolher Menu'}>
            {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>
        
        <nav className="sidebar-nav">
          <Link to="/" className={`nav-link ${isActive('/')}`} title="Dashboard">
            <LayoutDashboard size={18} />
            {!isSidebarCollapsed && <span>Dashboard</span>}
          </Link>
          <Link to="/banco-de-talentos" className={`nav-link ${isActive('/banco-de-talentos')}`} title="Banco de Talentos">
            <Users size={18} />
            {!isSidebarCollapsed && (
              <div className="nav-label-wrapper">
                <span>Banco de Talentos</span>
                <span className="nav-counter">{talentPoolCount}</span>
              </div>
            )}
          </Link>
          <Link to="/em-andamento" className={`nav-link ${isActive('/em-andamento')}`} title="Em Andamento">
            <Briefcase size={18} />
            {!isSidebarCollapsed && (
              <div className="nav-label-wrapper">
                <span>Em Andamento</span>
                <span className="nav-counter">{inProgressCount}</span>
              </div>
            )}
          </Link>
          <Link to="/finalizadas" className={`nav-link ${isActive('/finalizadas')}`} title="Finalizadas">
            <ArchiveX size={18} />
            {!isSidebarCollapsed && (
              <div className="nav-label-wrapper">
                <span>Finalizadas</span>
                <span className="nav-counter">{finishedCount}</span>
              </div>
            )}
          </Link>
        </nav>
        
        <div className="sidebar-footer">
          <button className="nav-link logout-btn" onClick={signOut} title="Sair do aplicativo">
            <LogOut size={18} />
            {!isSidebarCollapsed && <span>Sair</span>}
          </button>
        </div>
      </aside>
      
      <div className={`main-content-wrapper ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="top-header">
          <div className="search-bar-wrapper">
            <Search size={15} className="search-icon" />
            <input 
              type="text" 
              placeholder="Buscar vagas por cargo, empresa ou status..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="global-search-input"
            />
          </div>
          <div className="header-actions">
            <button className="new-job-btn" onClick={() => openModal()} title="Nova Vaga">
              <Plus size={16} /> <span>Nova Vaga</span>
            </button>
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Alternar Tema">
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>
        
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
