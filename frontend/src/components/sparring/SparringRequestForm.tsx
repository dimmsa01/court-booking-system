import { useState } from 'react';
import type { Facility } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';

interface SparringRequestFormProps {
  facilities: Facility[];
  onSubmit: (data: {
    facilityId: number;
    date: string;
    startTime: string;
    endTime: string;
    level: string;
    message: string;
  }) => void;
  isLoading?: boolean;
}

const levels = [
  { value: 'beginner', label: 'Начинающий' },
  { value: 'intermediate', label: 'Средний' },
  { value: 'advanced', label: 'Продвинутый' },
  { value: 'pro', label: 'Профессионал' },
];

export default function SparringRequestForm({
  facilities,
  onSubmit,
  isLoading,
}: SparringRequestFormProps) {
  const [facilityId, setFacilityId] = useState<number>(facilities[0]?.id || 0);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [level, setLevel] = useState('intermediate');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ facilityId, date, startTime, endTime, level, message });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Площадка</label>
        <select
          value={facilityId}
          onChange={(e) => setFacilityId(Number(e.target.value))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {facilities.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name} ({f.city})
            </option>
          ))}
        </select>
      </div>

      <Input label="Дата" type="date" value={date} onChange={(e) => setDate(e.target.value)} />

      <div className="grid grid-cols-2 gap-3">
        <Input label="Начало" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
        <Input label="Окончание" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Уровень соперника</label>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {levels.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Сообщение</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          placeholder="Дополнительная информация о спарринге..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Отправка...' : 'Создать запрос'}
      </Button>
    </form>
  );
}
