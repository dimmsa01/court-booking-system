import { Calendar, Swords, Trophy } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function OnboardingPage() {
  const token = useAuthStore((state) => state.token);

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="auth-shell">
      <div className="auth-shell__visual">
        <div className="row gap-3 ai-center">
          <div className="brand-mark">V</div>
          <div className="brand-name">Velvet Court</div>
        </div>

        <div className="hero-copy">
          <div className="page-eyebrow">Проект</div>
          <h1>Управление расписанием кортов, подтверждением игр и поиском спарринг-партнёров</h1>
          <p>
            Реальный полноценный веб-сервис для спортивных объектов: бронирование, уведомления,
            освобождение слотов, рейтинг игроков и взаимодействие между участниками.
          </p>
        </div>

        <div className="feature-list">
          <Feature
            icon={<Calendar size={18} />}
            title="Умное расписание"
            desc="Слоты, статусы бронирования, подтверждение участия и освобождение времени."
          />
          <Feature
            icon={<Swords size={18} />}
            title="Спарринг и коммуникация"
            desc="Запросы на игру, приглашения и уведомления подходящим игрокам."
          />
          <Feature
            icon={<Trophy size={18} />}
            title="Рейтинг игроков"
            desc="Профили игроков, рейтинг и подготовка к расширению логики матчей."
          />
        </div>
      </div>

      <div className="auth-shell__panel">
        <div className="auth-card">
          <div className="page-eyebrow">Velvet Court</div>
          <h2 className="page-title">Добро пожаловать</h2>
          <p className="page-subtitle">
            Начните работу с системой управления спортивными объектами и координацией игроков.
          </p>

          <div className="auth-actions mt-6">
            <Link to="/register" className="btn btn--primary btn--lg">
              Создать аккаунт
            </Link>
            <Link to="/login" className="btn btn--ghost btn--lg">
              Войти
            </Link>
          </div>

          <div className="mt-6">
            <Link to="/guest" className="page-link">
              Открыть гостевой режим
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="feature-item">
      <div className="feature-item__icon">{icon}</div>
      <div>
        <div className="feature-item__title">{title}</div>
        <div className="feature-item__desc">{desc}</div>
      </div>
    </div>
  );
}
