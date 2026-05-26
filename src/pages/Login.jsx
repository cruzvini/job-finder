import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Lock, Mail, UserPlus, LogIn, AlertCircle } from 'lucide-react';
import './Login.css';

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (!email || !password) {
      setError('Por favor, preencha todos os campos.');
      setLoading(false);
      return;
    }

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('As senhas não coincidem.');
        setLoading(false);
        return;
      }
      if (password.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres.');
        setLoading(false);
        return;
      }
      
      try {
        await signUp(email, password);
        setSuccessMsg('Cadastro realizado com sucesso! Verifique seu e-mail ou faça login.');
        // Switch to login mode
        setIsSignUp(false);
        setPassword('');
        setConfirmPassword('');
      } catch (err) {
        console.error(err);
        setError(err.message || 'Erro ao realizar cadastro.');
      }
    } else {
      try {
        await signIn(email, password);
        navigate('/');
      } catch (err) {
        console.error(err);
        setError('E-mail ou senha incorretos.');
      }
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-icon-wrapper">
            <Briefcase size={32} className="logo-icon" />
          </div>
          <h1>QA Job Tracker</h1>
          <p>{isSignUp ? 'Crie sua conta para gerenciar suas vagas' : 'Acesse seu painel pessoal de candidaturas'}</p>
        </div>

        {error && (
          <div className="login-alert error">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="login-alert success">
            <AlertCircle size={20} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">E-mail</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                type="email"
                placeholder="seu-email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="password"
                type="password"
                placeholder="Sua senha secreta"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {isSignUp && (
            <div className="form-group animate-slide-down">
              <label htmlFor="confirmPassword">Confirmar Senha</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirme sua senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required={isSignUp}
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-submit" disabled={loading}>
            {loading ? (
              <span className="spinner"></span>
            ) : isSignUp ? (
              <>
                <UserPlus size={18} />
                <span>Criar Conta</span>
              </>
            ) : (
              <>
                <LogIn size={18} />
                <span>Acessar Painel</span>
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <button onClick={() => {
            setIsSignUp(!isSignUp);
            setError('');
            setSuccessMsg('');
          }} className="btn-toggle">
            {isSignUp ? 'Já tem uma conta? Faça Login' : 'Ainda não tem conta? Cadastre-se'}
          </button>
        </div>
      </div>
    </div>
  );
}
