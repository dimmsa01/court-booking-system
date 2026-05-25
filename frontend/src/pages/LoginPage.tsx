import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import logoImage from '../assets/velvet_court.png';
import AuthThemeToggle from '../components/ui/AuthThemeToggle';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password);
    if (useAuthStore.getState().token) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-shell">
      <AuthThemeToggle />
      <div className="auth-shell__visual">
        <div className="row gap-3 ai-center">
          <div className="brand-mark">V</div>
          <div className="brand-name">Velvet Court</div>
        </div>

        <div className="auth-logo-stage" aria-hidden="true">
          <img className="auth-logo-stage__image" src={logoImage} alt="" />
        </div>

        <div className="hero-copy">
          <div className="page-eyebrow">Авторизация</div>
          <h1>Вход в систему управления расписанием</h1>
          <p>
            Используйте учётную запись игрока или администратора, чтобы работать с кортами,
            слотами, уведомлениями и спаррингом.
          </p>
        </div>
      </div>

      <div className="auth-shell__panel">
        <div className="auth-card">
          <div className="page-eyebrow">Вход</div>
          <h1 className="page-title">С возвращением</h1>
          <p className="page-subtitle">Введите электронную почту и пароль, чтобы продолжить работу.</p>

          <form className="form-stack mt-6" onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}

            <div className="input-shell">
              <label className="input-shell__label">Электронная почта</label>
              <input
                className="input-shell__control"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@mail.ru"
                required
              />
            </div>

            <div className="input-shell">
              <label className="input-shell__label">Пароль</label>
              <input
                className="input-shell__control"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль"
                required
              />
            </div>

            <button className="btn btn--primary btn--lg" type="submit" disabled={isLoading}>
              {isLoading ? 'Выполняется вход...' : 'Войти'}
            </button>
          </form>

          <div className="mt-5 tc-muted">
            Нет аккаунта? <Link className="page-link" to="/register">Зарегистрироваться</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
