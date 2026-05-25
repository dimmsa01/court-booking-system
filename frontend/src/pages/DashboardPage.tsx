import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/ru';
import { ArrowRight, Bell, CalendarDays, Clock4, Swords, Trophy } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useBookingStore } from '../store/bookingStore';
import { useNotificationStore } from '../store/notificationStore';
import { localizeCourtName, localizeFacilityName, localizeNotificationMessage } from '../utils/localization';

dayjs.extend(relativeTime);
dayjs.locale('ru');

const formatBookingLabel = (date?: string, startTime?: string) => {
  if (!date || !startTime) {
    return 'Время уточняется';
  }

  const start = dayjs(`${date}T${startTime}`);
  if (start.isSame(dayjs(), 'day')) {
    return `Сегодня, ${start.format('HH:mm')}`;
  }
  if (start.isSame(dayjs().add(1, 'day'), 'day')) {
    return `Завтра, ${start.format('HH:mm')}`;
  }
  return start.format('D MMMM, HH:mm');
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { bookings, fetchMyBookings } = useBookingStore();
  const { notifications, fetch: fetchNotifications } = useNotificationStore();

  useEffect(() => {
    void fetchMyBookings();
    void fetchNotifications();
  }, [fetchMyBookings, fetchNotifications]);

  const pendingBookings = useMemo(
    () => bookings.filter((booking) => booking.status === 'pending').slice(0, 3),
    [bookings]
  );

  const activeBookings = useMemo(
    () =>
      bookings
        .filter((booking) => booking.status === 'confirmed' || booking.status === 'pending')
        .sort((a, b) => {
          const left = `${a.slot?.date ?? ''}T${a.slot?.startTime ?? '00:00'}`;
          const right = `${b.slot?.date ?? ''}T${b.slot?.startTime ?? '00:00'}`;
          return dayjs(left).valueOf() - dayjs(right).valueOf();
        })
        .slice(0, 4),
    [bookings]
  );

  const recentNotifications = notifications.slice(0, 4);
  const confirmedCount = bookings.filter((booking) => booking.status === 'confirmed').length;
  const releasedCount = bookings.filter((booking) => booking.status === 'released').length;
  const rating = user?.playerProfiles?.[0]?.rating ?? 1200;
  const weekHours = confirmedCount * 1.5;

  return (
    <div className="page anim-fade">
      <div className="hero-banner mb-6">
        <div className="hero-banner__eyebrow">
          {dayjs().hour() < 12 ? 'Доброе утро' : dayjs().hour() < 18 ? 'Добрый день' : 'Добрый вечер'}
        </div>
        <h1 className="hero-banner__title">
          {pendingBookings.length > 0 ? (
            <>
              У вас <span style={{ color: 'var(--accent)' }}>{pendingBookings.length} брони ждут подтверждения</span> и ближайшие игры уже собраны в расписании.
            </>
          ) : (
            <>
              Ваш профиль активен, а <span style={{ color: 'var(--accent)' }}>расписание готово к новым бронированиям</span>.
            </>
          )}
        </h1>
        <div className="row gap-3 mt-5">
          <Link className="btn btn--primary" to="/schedule">
            <CalendarDays size={16} />
            Открыть расписание
          </Link>
          <Link className="btn btn--ghost" to="/sparring">
            <Swords size={16} />
            Найти спарринг
          </Link>
        </div>
      </div>

      <div className="stat-grid mb-6">
        <div className="stat">
          <div className="stat__label">Текущий рейтинг</div>
          <div className="stat__value mono">{rating}</div>
          <div className="stat__delta stat__delta--up">
            <Trophy size={14} />
            Данные из профиля игрока
          </div>
        </div>
        <div className="stat">
          <div className="stat__label">Подтверждённые игры</div>
          <div className="stat__value">{confirmedCount}</div>
          <div className="stat__delta stat__delta--up">
            <CalendarDays size={14} />
            Все активные бронирования
          </div>
        </div>
        <div className="stat">
          <div className="stat__label">Ожидают ответа</div>
          <div className="stat__value">{pendingBookings.length}</div>
          <div className="stat__delta stat__delta--down">
            <Clock4 size={14} />
            Нужно подтвердить вручную
          </div>
        </div>
        <div className="stat">
          <div className="stat__label">Освобождённые слоты</div>
          <div className="stat__value">{releasedCount}</div>
          <div className="stat__delta stat__delta--up">
            <Bell size={14} />
            Уведомления уходят игрокам
          </div>
        </div>
      </div>

      <div
        className="dashboard-grid"
        style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.35fr) minmax(0,1fr)', gap: 'var(--s-5)' }}
      >
        <section className="card">
          <div className="card__header">
            <h3 className="card__title">Ожидают подтверждения</h3>
            <span className="card__meta">{pendingBookings.length} записей</span>
          </div>
          {pendingBookings.length === 0 ? (
            <div className="card__body">
              <div className="empty">
                <div className="empty__title">Новых подтверждений нет</div>
                <div className="tc-muted fs-sm">Все ваши бронирования уже подтверждены или завершены.</div>
              </div>
            </div>
          ) : (
            <div className="list">
              {pendingBookings.map((booking) => (
                <div key={booking.id} className="list__row">
                  <div style={{ width: 84, textAlign: 'center' }} className="mono">
                    <div className="fs-xs tc-subtle tt-up">{dayjs(booking.slot?.date).format('DD MMM')}</div>
                    <div className="fs-xl fw-6">{booking.slot?.startTime ?? '--:--'}</div>
                  </div>
                  <div className="divider-v" />
                  <div className="grow">
                    <div className="fw-5">{localizeCourtName(booking.slot?.court?.name) || `Бронирование #${booking.id}`}</div>
                    <div className="tc-muted fs-sm">
                      {localizeFacilityName(booking.slot?.court?.facility?.name) || 'Спортивный объект'} • {formatBookingLabel(booking.slot?.date, booking.slot?.startTime)}
                    </div>
                  </div>
                  <Link to="/bookings" className="btn btn--primary btn--sm">
                    Перейти
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card__header">
            <h3 className="card__title">Уведомления</h3>
            <Link to="/notifications" className="card__meta" style={{ color: 'var(--accent)' }}>
              Все уведомления
            </Link>
          </div>
          {recentNotifications.length === 0 ? (
            <div className="card__body">
              <div className="empty">
                <div className="empty__title">Лента пока пустая</div>
                <div className="tc-muted fs-sm">Когда появятся подтверждения и спарринги, они будут здесь.</div>
              </div>
            </div>
          ) : (
            <div className="list">
              {recentNotifications.map((notification) => (
                <div key={notification.id} className="list__row">
                  <div
                    className="avatar"
                    style={{
                      background: notification.read ? 'var(--surface-2)' : 'var(--accent-soft)',
                      color: notification.read ? 'var(--fg-muted)' : 'var(--accent-fg)',
                      borderColor: 'transparent',
                    }}
                  >
                    <Bell size={16} />
                  </div>
                  <div className="grow">
                    <div className={notification.read ? 'fw-5' : 'fw-6'}>{localizeNotificationMessage(notification.message)}</div>
                    <div className="tc-subtle fs-sm">{dayjs(notification.createdAt).fromNow()}</div>
                  </div>
                  {!notification.read && <span className="badge badge--accent badge--dot">Новое</span>}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card__header">
            <h3 className="card__title">Ближайшие игры</h3>
            <Link to="/schedule" className="card__meta" style={{ color: 'var(--accent)' }}>
              В расписание
            </Link>
          </div>
          {activeBookings.length === 0 ? (
            <div className="card__body">
              <div className="empty">
                <div className="empty__title">Игры ещё не запланированы</div>
                <div className="tc-muted fs-sm">Выберите корт и забронируйте свободный слот.</div>
              </div>
            </div>
          ) : (
            <div className="list">
              {activeBookings.map((booking) => (
                <div key={booking.id} className="list__row">
                  <div style={{ width: 84, textAlign: 'center' }}>
                    <div className="fs-xs tc-subtle tt-up">{dayjs(booking.slot?.date).format('ddd')}</div>
                    <div className="fs-xl fw-6 mono">{booking.slot?.startTime ?? '--:--'}</div>
                  </div>
                  <div className="divider-v" />
                  <div className="grow">
                    <div className="fw-5">{localizeCourtName(booking.slot?.court?.name) || `Бронь #${booking.id}`}</div>
                    <div className="tc-muted fs-sm">{localizeFacilityName(booking.slot?.court?.facility?.name) || 'Площадка не указана'}</div>
                  </div>
                  <span className={`badge ${booking.status === 'confirmed' ? 'badge--success' : 'badge--warn'} badge--dot`}>
                    {booking.status === 'confirmed' ? 'Подтверждено' : 'Ожидает'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card__header">
            <h3 className="card__title">Быстрые действия</h3>
            <span className="card__meta">Для демонстрации проекта</span>
          </div>
          <div className="list">
            {[
              { to: '/schedule', title: 'Управление расписанием', desc: 'Просмотр недели, выбор корта, бронирование слотов.' },
              { to: '/players', title: 'База игроков', desc: 'Рейтинг, доступность и подбор партнёров.' },
              { to: '/sparring', title: 'Запрос на спарринг', desc: 'Создание запроса на конкретные дату и время.' },
              { to: '/profile', title: 'Настройки уведомлений', desc: 'Дни, время и параметры подтверждения игры.' },
            ].map((item) => (
              <Link key={item.to} to={item.to} className="list__row list__row--interactive">
                <div className="grow">
                  <div className="fw-5">{item.title}</div>
                  <div className="tc-muted fs-sm">{item.desc}</div>
                </div>
                <ArrowRight size={16} />
              </Link>
            ))}
            <div className="list__row">
              <div className="grow">
                <div className="fw-5">Нагрузка на неделю</div>
                <div className="tc-muted fs-sm">Оценка по подтверждённым играм пользователя.</div>
              </div>
              <span className="mono fw-6">{weekHours.toFixed(1)} ч</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
