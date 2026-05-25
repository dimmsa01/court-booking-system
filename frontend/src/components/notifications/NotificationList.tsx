import { useNotificationStore } from '../../store/notificationStore';
import NotificationItem from './NotificationItem';
import Button from '../ui/Button';

export default function NotificationList() {
  const { notifications, markRead, markAllRead, unreadCount } = useNotificationStore();

  return (
    <div className="space-y-1">
      {unreadCount > 0 && (
        <div className="flex justify-end mb-2">
          <Button variant="secondary" onClick={markAllRead} className="text-xs">
            Прочитать все
          </Button>
        </div>
      )}

      {notifications.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">Нет уведомлений</p>
      ) : (
        notifications.map((n) => (
          <NotificationItem
            key={n.id}
            type={n.type}
            message={n.message}
            read={n.read}
            createdAt={n.createdAt}
            onClick={() => !n.read && markRead(n.id)}
          />
        ))
      )}
    </div>
  );
}
