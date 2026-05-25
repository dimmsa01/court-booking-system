import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import logoImage from '../assets/velvet_court.png';
import AuthThemeToggle from '../components/ui/AuthThemeToggle';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const { register, isLoading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register(name, email, phone, password);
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
          <div className="page-eyebrow">Регистрация</div>
          <h1>Создайте профиль игрока и начните управлять своим расписанием</h1>
          <p>
            После регистрации вы сможете бронировать корты, подтверждать слоты, получать
            уведомления и искать спарринг-партнёров.
          </p>
        </div>
      </div>

      <div className="auth-shell__panel">
        <div className="auth-card">
          <div className="page-eyebrow">Новый аккаунт</div>
          <h1 className="page-title">Создание профиля</h1>
          <p className="page-subtitle">Заполните данные и получите доступ к системе.</p>

          <form className="form-stack mt-6" onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}

            <div className="input-shell">
              <label className="input-shell__label">Имя</label>
              <input
                className="input-shell__control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Иван Иванов"
                required
              />
            </div>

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
              <label className="input-shell__label">Телефон</label>
              <input
                className="input-shell__control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 999 123-45-67"
              />
            </div>

            <div className="input-shell">
              <label className="input-shell__label">Пароль</label>
              <input
                className="input-shell__control"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Минимум 6 символов"
                minLength={6}
                required
              />
            </div>

            <button className="btn btn--primary btn--lg" type="submit" disabled={isLoading}>
              {isLoading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
            </button>
          </form>

          <div className="mt-5 tc-muted">
            Уже есть аккаунт? <Link className="page-link" to="/login">Войти</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
