import { Calendar, Clock, Swords } from 'lucide-react';
import type { SparringRequest } from '../../types';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

interface SparringRequestCardProps {
  request: SparringRequest;
  onAccept?: (id: number) => void;
  showAccept?: boolean;
}

const levelLabels: Record<string, string> = {
  beginner: 'Начинающий',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
  pro: 'Профессионал',
};

const statusColors: Record<string, 'green' | 'yellow' | 'red' | 'gray'> = {
  open: 'green',
  accepted: 'green',
  cancelled: 'red',
  completed: 'gray',
};

const statusLabels: Record<string, string> = {
  open: 'Открыт',
  accepted: 'Принят',
  cancelled: 'Отменён',
  completed: 'Завершён',
};

export default function SparringRequestCard({
  request,
  onAccept,
  showAccept = true,
}: SparringRequestCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <Swords size={18} className="text-indigo-500" />
          <span className="text-sm font-semibold text-gray-900">Запрос на спарринг</span>
        </div>
        <Badge color={statusColors[request.status] || 'gray'}>
          {statusLabels[request.status] || request.status}
        </Badge>
      </div>

      <div className="mt-3 space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Calendar size={14} />
          <span>{request.date}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={14} />
          <span>
            {request.startTime} - {request.endTime}
          </span>
        </div>
        <div>
          <span className="text-gray-500">Уровень: </span>
          <span className="font-medium">
            {request.level ? levelLabels[request.level] || request.level : 'Не указан'}
          </span>
        </div>
        {request.message ? <p className="text-gray-500 italic">{request.message}</p> : null}
      </div>

      {showAccept && request.status === 'open' && onAccept ? (
        <div className="mt-4">
          <Button onClick={() => onAccept(request.id)} className="w-full">
            Принять вызов
          </Button>
        </div>
      ) : null}
    </div>
  );
}
