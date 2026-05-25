import { Bell, Calendar, CheckCircle, AlertCircle, Info } from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/ru';

dayjs.extend(relativeTime);
dayjs.locale('ru');

interface NotificationItemProps {
  type: string;
  message: string;
  read: boolean;
  createdAt: string;
  onClick?: () => void;
}

const typeIcons: Record<string, typeof Bell> = {
  booking: Calendar,
  confirmation: CheckCircle,
  release: AlertCircle,
  info: Info,
};

export default function NotificationItem({
  type,
  message,
  read,
  createdAt,
  onClick,
}: NotificationItemProps) {
  const Icon = typeIcons[type] || Bell;

  return (
    <div
      onClick={onClick}
      className={`flex items-start gap-3 rounded-lg p-3 cursor-pointer transition-colors ${
        read ? 'bg-white hover:bg-gray-50' : 'bg-indigo-50 hover:bg-indigo-100'
      }`}
    >
      <div
        className={`mt-0.5 rounded-full p-1.5 ${
          read ? 'bg-gray-100 text-gray-500' : 'bg-indigo-100 text-indigo-600'
        }`}
      >
        <Icon size={14} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm ${read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
          {message}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">{dayjs(createdAt).fromNow()}</p>
      </div>
      {!read && <div className="mt-1.5 h-2 w-2 rounded-full bg-indigo-500 shrink-0" />}
    </div>
  );
}
