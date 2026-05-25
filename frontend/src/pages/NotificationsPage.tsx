import { useEffect } from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/ru';
import { BellRing } from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import { localizeNotificationMessage } from '../utils/localization';

dayjs.extend(relativeTime);
dayjs.locale('ru');

export default function NotificationsPage() {
  const { notifications, fetch, markRead, markAllRead, unreadCount } = useNotificationStore();

  useEffect(() => {
    void fetch();
  }, [fetch]);

  return (
    <div className="page anim-fade" style={{ maxWidth: 900 }}>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Уведомления</div>
          <h1 className="page-title">Лента событий</h1>
          <div className="page-subtitle">Подтверждения игр, освобождение слотов и ответы на запросы спарринга.</div>
        </div>
        <button className="btn btn--ghost" onClick={() => void markAllRead()} disabled={unreadCount === 0}>
          Отметить всё прочитанным
        </button>
      </div>

      <div className="card">
        <div className="list">
          {notifications.length === 0 ? (
            <div className="card__body">Пока уведомлений нет.</div>
          ) : (
            notifications.map((notification) => (
              <button
                key={notification.id}
                type="button"
                className="list__row list__row--interactive"
                style={{ width: '100%', textAlign: 'left' }}
                onClick={() => {
                  if (!notification.read) {
                    void markRead(notification.id);
                  }
                }}
              >
                <div
                  className="avatar"
                  style={{
                    background: notification.read ? 'var(--surface-2)' : 'var(--accent-soft)',
                    color: notification.read ? 'var(--fg-muted)' : 'var(--accent-fg)',
                    borderColor: 'transparent',
                  }}
                >
                  <BellRing size={16} />
                </div>
                <div className="grow">
                  <div className={notification.read ? 'fw-5' : 'fw-6'}>{localizeNotificationMessage(notification.message)}</div>
                  <div className="tc-subtle fs-sm">{dayjs(notification.createdAt).fromNow()}</div>
                </div>
                {!notification.read ? <span className="badge badge--accent badge--dot">Новое</span> : null}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
