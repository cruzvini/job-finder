import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Moon, Sun, Briefcase, LayoutDashboard, ArchiveX, Plus, Users, LogOut } from 'lucide-react';
import { useJobs } from '../hooks/useJobs';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import './Layout.css';

export default function Layout() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('@jobs-theme');
    return saved ? saved === 'dark' : true;
  });
  const location = useLocation();
  const navigate = useNavigate();
  const { jobs } = useJobs();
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

  const toggleTheme = () => setIsDark(!isDark);

  const isActive = (path) => location.pathname === path ? 'active' : '';

  // Contadores
  const talentPoolCount = jobs.filter(j => j.status === 'Banco de talentos').length;
  const inProgressCount = jobs.filter(j => ['Candidatura', 'Entrevista RH', 'Entrevista técnica'].includes(j.status)).length;
  const finishedCount = jobs.filter(j => ['Descartada', 'Proposta'].includes(j.status)).length;

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>QA Tracker</h2>
          <button className="theme-toggle" onClick={toggleTheme} title="Alternar Tema">
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
        <nav className="sidebar-nav">
          <Link to="/" className={`nav-link ${isActive('/')}`}>
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link to="/banco-de-talentos" className={`nav-link ${isActive('/banco-de-talentos')}`}>
            <Users size={20} />
            Banco de Talentos ({talentPoolCount})
          </Link>
          <Link to="/em-andamento" className={`nav-link ${isActive('/em-andamento')}`}>
            <Briefcase size={20} />
            Em Andamento ({inProgressCount})
          </Link>
          <Link to="/finalizadas" className={`nav-link ${isActive('/finalizadas')}`}>
            <ArchiveX size={20} />
            Finalizadas ({finishedCount})
          </Link>
        </nav>
        <div className="sidebar-footer">
          <button className="nav-link logout-btn" onClick={signOut}>
            <LogOut size={20} />
            Sair
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        <Outlet />
      </main>

      <button className="fab-container" onClick={() => openModal()}>
        <div className="fab">
          <Plus size={24} />
          <span className="fab-text">Cadastrar vaga</span>
        </div>
      </button>
    </div>
  );
}
