import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  History,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Sun,
  Swords,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import { useNotificationStore } from '../../store/notificationStore';

const routeTitles: Record<string, string> = {
  '/dashboard': 'Дашборд',
  '/schedule': 'Расписание',
  '/facilities': 'Площадки',
  '/players': 'Игроки',
  '/bookings': 'Бронирования',
  '/sparring': 'Спарринг',
  '/rating': 'Рейтинг',
  '/history': 'История',
  '/profile': 'Профиль',
  '/notifications': 'Уведомления',
  '/chats': 'Чаты',
  '/admin/court': 'Панель администратора',
};

export default function Header({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const { unreadCount, fetch: fetchNotifications } = useNotificationStore();
  const { unreadCount: unreadChats, fetchUnreadCount } = useChatStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('vc.theme');
    return stored === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    void fetchNotifications();
    void fetchUnreadCount();
  }, [fetchNotifications, fetchUnreadCount]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void fetchNotifications();
      void fetchUnreadCount();
    }, 5000);

    return () => window.clearInterval(interval);
  }, [fetchNotifications, fetchUnreadCount]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('vc.theme', theme);
  }, [theme]);

  const navLinks = useMemo(
    () => [
      { to: '/dashboard', label: 'Дашборд', icon: Calendar },
      { to: '/schedule', label: 'Расписание', icon: Calendar },
      { to: '/facilities', label: 'Площадки', icon: MapPin },
      { to: '/players', label: 'Игроки', icon: Users },
      { to: '/sparring', label: 'Спарринг', icon: Swords },
      { to: '/rating', label: 'Рейтинг', icon: Trophy },
      { to: '/history', label: 'История', icon: History },
      { to: '/profile', label: 'Профиль', icon: User },
    ],
    []
  );

  const currentTitle = routeTitles[location.pathname] || 'Velvet Court';
  const initial = user?.name?.trim().charAt(0).toUpperCase() || 'V';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar--open' : ''}`}>
        <Link to="/dashboard" className="sidebar__brand" onClick={() => setMobileMenuOpen(false)}>
          <div className="brand-mark">V</div>
          <div className="brand-name">Velvet Court</div>
        </Link>

        <div className="sidebar__section">
          <div className="sidebar__section-title">Навигация</div>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className="nav-item"
              aria-current={location.pathname === link.to ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              <link.icon className="nav-item__icon" size={18} />
              <span>{link.label}</span>
            </NavLink>
          ))}
          <NavLink
            to="/notifications"
            className="nav-item"
            aria-current={location.pathname === '/notifications' ? 'page' : undefined}
            onClick={() => setMobileMenuOpen(false)}
          >
            <Bell className="nav-item__icon" size={18} />
            <span>Уведомления</span>
            {unreadCount > 0 && <span className="nav-item__badge">{unreadCount}</span>}
          </NavLink>
          <NavLink
            to="/chats"
            className="nav-item"
            aria-current={location.pathname === '/chats' ? 'page' : undefined}
            onClick={() => setMobileMenuOpen(false)}
          >
            <MessageCircle className="nav-item__icon" size={18} />
            <span>Чаты</span>
            {unreadChats > 0 && <span className="nav-item__badge">{unreadChats}</span>}
          </NavLink>
        </div>

        {user?.role === 'ADMIN' && (
          <div className="sidebar__section">
            <div className="sidebar__section-title">Администрирование</div>
            <NavLink
              to="/admin/court"
              className="nav-item"
              aria-current={location.pathname === '/admin/court' ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Trophy className="nav-item__icon" size={18} />
              <span>Управление кортами</span>
            </NavLink>
          </div>
        )}

        <div className="sidebar__footer">
          <div className="row gap-3">
            <div className="avatar">{initial}</div>
            <div className="grow">
              <div className="player-row__name">{user?.name || 'Игрок'}</div>
              <div className="player-row__meta">{user?.email}</div>
            </div>
          </div>
          <button className="btn btn--ghost" onClick={handleLogout}>
            <LogOut size={14} />
            Выйти
          </button>
        </div>
      </aside>

      <div className="app-shell__main">
        <header className="topbar">
          <div className="row gap-3 ai-center">
            <button className="btn btn--icon topbar__menu" onClick={() => setMobileMenuOpen((v) => !v)}>
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
            <div className="topbar__crumbs">
              <b>Velvet Court</b>
              <span>/</span>
              <span>{currentTitle}</span>
            </div>
          </div>

          <div className="topbar__actions">
            <Link to="/notifications" className="btn btn--icon" title="Уведомления">
              <Bell size={16} />
            </Link>
            <Link to="/chats" className="btn btn--icon" title="Чаты">
              <MessageCircle size={16} />
            </Link>
            <button
              className="btn btn--icon"
              title="Сменить тему"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}
