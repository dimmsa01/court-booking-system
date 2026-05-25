import { useEffect, useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { localizeCity, localizeFacilityName } from '../utils/localization';

interface PlayerResponse {
  id: number;
  rating: number;
  availableDays: string;
  preferredTimes: string;
  facility?: { name: string; city: string };
  user: {
    id: number;
    name: string;
    avatarUrl?: string;
  };
}

export default function PlayersPage() {
  const [players, setPlayers] = useState<PlayerResponse[]>([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    void apiClient
      .get('/players')
      .then((res) => setPlayers(Array.isArray(res.data.data) ? res.data.data : []))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = useMemo(
    () => players.filter((player) => player.user.name.toLowerCase().includes(query.toLowerCase())),
    [players, query]
  );

  return (
    <div className="page anim-fade">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Игровое сообщество</div>
          <h1 className="page-title">Игроки</h1>
          <div className="page-subtitle">Рейтинг, домашний объект и готовность к игре в свободные окна.</div>
        </div>
        <input
          className="input"
          style={{ maxWidth: 320 }}
          placeholder="Поиск игрока"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="card">
        <div className="card__header">
          <h3 className="card__title">Рейтинг игроков</h3>
          <span className="card__meta">{isLoading ? 'Загрузка...' : `${filtered.length} записей`}</span>
        </div>
        <div className="list" style={{ minHeight: 420 }}>
          <div className="list__row" style={{ background: 'var(--bg-sunk)', padding: 'var(--s-3) var(--s-5)' }}>
            <div style={{ width: 40 }} className="tc-subtle fs-xs tt-up">#</div>
            <div className="grow tc-subtle fs-xs tt-up">Игрок</div>
            <div style={{ width: 52 }} className="tc-subtle fs-xs tt-up">Чат</div>
            <div style={{ width: 100 }} className="tc-subtle fs-xs tt-up">Рейтинг</div>
            <div style={{ width: 220 }} className="tc-subtle fs-xs tt-up">Площадка</div>
            <div style={{ width: 170 }} className="tc-subtle fs-xs tt-up">Свободные дни</div>
          </div>

          {isLoading
            ? Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="list__row">
                  <div className="skeleton skeleton-line" style={{ width: 28 }} />
                  <div className="grow player-row">
                    <div className="avatar skeleton" />
                    <div style={{ width: '100%' }}>
                      <div className="skeleton skeleton-line skeleton-line--md" />
                      <div className="skeleton skeleton-line skeleton-line--lg mt-3" />
                    </div>
                  </div>
                  <div className="skeleton skeleton-line" style={{ width: 34, height: 34, borderRadius: 'var(--r-md)' }} />
                  <div className="skeleton skeleton-line" style={{ width: 72 }} />
                  <div className="skeleton skeleton-line" style={{ width: 180 }} />
                  <div className="skeleton skeleton-line" style={{ width: 120 }} />
                </div>
              ))
            : filtered.map((player, index) => {
                const availableDays = JSON.parse(player.availableDays || '[]') as number[];
                const dayLabel = availableDays.length > 0 ? availableDays.join(', ') : 'Не указаны';

                return (
                  <div key={player.id} className="list__row">
                    <div className={`rank ${index < 3 ? 'rank--top' : ''}`} style={{ width: 40 }}>
                      {index + 1}
                    </div>
                    <div className="grow player-row">
                      <div className="avatar">{player.user.name.slice(0, 2).toUpperCase()}</div>
                      <div>
                        <div className="player-row__name">{player.user.name}</div>
                        <div className="player-row__meta">
                          Предпочтительное время: {JSON.parse(player.preferredTimes || '[]').join(', ') || 'не задано'}
                        </div>
                      </div>
                    </div>
                    <div style={{ width: 52 }}>
                      <button
                        className="btn btn--ghost btn--icon"
                        title="Написать сообщение"
                        aria-label={`Написать сообщение пользователю ${player.user.name}`}
                        onClick={() => navigate(`/chats?userId=${player.user.id}`)}
                      >
                        <MessageCircle size={16} />
                      </button>
                    </div>
                    <div style={{ width: 100 }} className="mono fw-6">{player.rating}</div>
                    <div style={{ width: 220 }} className="tc-muted fs-sm">
                      {player.facility ? `${localizeFacilityName(player.facility.name)}, ${localizeCity(player.facility.city)}` : 'Не назначена'}
                    </div>
                    <div style={{ width: 170 }} className="mono tc-muted">{dayLabel}</div>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
}
