import { User, MapPin } from 'lucide-react';
import RatingBadge from './RatingBadge';

interface PlayerCardProps {
  name: string;
  avatarUrl?: string;
  rating: number;
  facilityName: string;
  availableDays: number[];
}

const dayLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export default function PlayerCard({
  name,
  avatarUrl,
  rating,
  facilityName,
  availableDays,
}: PlayerCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4">
        {avatarUrl ? (
          <img src={avatarUrl} alt={name} className="h-12 w-12 rounded-full object-cover" />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <User size={24} />
          </div>
        )}
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-gray-900">{name}</h3>
          <RatingBadge rating={rating} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1 text-xs text-gray-500">
        <MapPin size={12} />
        {facilityName}
      </div>

      <div className="mt-3">
        <p className="text-xs text-gray-500 mb-1">Доступные дни:</p>
        <div className="flex gap-1">
          {dayLabels.map((label, idx) => (
            <span
              key={idx}
              className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                availableDays.includes(idx + 1)
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
