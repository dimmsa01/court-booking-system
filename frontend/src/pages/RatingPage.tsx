import { useEffect, useMemo, useState } from 'react';
import apiClient from '../api/client';
import { localizeFacilityName } from '../utils/localization';

interface LeaderboardEntry {
  user: { id: number; name: string; avatarUrl?: string };
  rating: number;
  facility?: { name: string };
}

export default function RatingPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void apiClient
      .get('/players')
      .then((res) => setEntries(Array.isArray(res.data.data) ? res.data.data : []))
      .finally(() => setIsLoading(false));
  }, []);

  const sorted = useMemo(
    () => [...entries].sort((a, b) => b.rating - a.rating),
    [entries]
  );

  return (
    <div className="page anim-fade">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Рейтинг</div>
          <h1 className="page-title">Таблица игроков</h1>
          <div className="page-subtitle">Сортировка по текущему рейтингу игроков.</div>
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <h3 className="card__title">Лидерборд</h3>
          <span className="card__meta">{isLoading ? 'Загрузка...' : `${sorted.length} игроков`}</span>
        </div>
        <div className="leaderboard" style={{ minHeight: 360 }}>
          {isLoading
            ? Array.from({ length: 6 }, (_, index) => (
                <div className="leaderboard__row" key={index}>
                  <div className="skeleton skeleton-line" style={{ width: 28 }} />
                  <div className="avatar skeleton" />
                  <div className="grow">
                    <div className="skeleton skeleton-line skeleton-line--md" />
                    <div className="skeleton skeleton-line skeleton-line--sm mt-3" />
                  </div>
                  <div className="skeleton skeleton-line" style={{ width: 94, height: 30, borderRadius: 'var(--r-md)' }} />
                </div>
              ))
            : sorted.map((entry, index) => (
                <div className="leaderboard__row" key={`${entry.user.id}-${entry.facility?.name || index}`}>
                  <div className={`rank ${index < 3 ? 'rank--top' : ''}`}>{index + 1}</div>
                  <div className="avatar">{entry.user.name.charAt(0).toUpperCase()}</div>
                  <div className="grow">
                    <div className="player-row__name">{entry.user.name}</div>
                    <div className="player-row__meta">{localizeFacilityName(entry.facility?.name) || 'Площадка не указана'}</div>
                  </div>
                  <div className="elo-chip">
                    <span className="elo-chip__label">ELO</span>
                    {Math.round(entry.rating)}
                  </div>
                </div>
              ))}
        </div>
      </div>
    </div>
  );
}
