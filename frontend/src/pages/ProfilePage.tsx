import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';
import type { Facility } from '../types';

const dayOptions = [
  { value: 1, label: 'Понедельник' },
  { value: 2, label: 'Вторник' },
  { value: 3, label: 'Среда' },
  { value: 4, label: 'Четверг' },
  { value: 5, label: 'Пятница' },
  { value: 6, label: 'Суббота' },
  { value: 7, label: 'Воскресенье' },
];

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [facilityId, setFacilityId] = useState<number | null>(null);
  const [availableDays, setAvailableDays] = useState<number[]>([]);
  const [preferredTimes, setPreferredTimes] = useState('19:00, 20:00');
  const [notifyOnRelease, setNotifyOnRelease] = useState(true);
  const [notifyAll, setNotifyAll] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void apiClient.get('/facilities').then((res) => {
      const items = Array.isArray(res.data.data) ? res.data.data : [];
      setFacilities(items);
      if (!facilityId) {
        setFacilityId(items[0]?.id ?? null);
      }
    });
  }, [facilityId]);

  useEffect(() => {
    void apiClient.get('/auth/me').then((res) => {
      const currentUser = res.data.data;
      const profile = currentUser?.playerProfiles?.[0];
      if (!profile) {
        return;
      }

      setFacilityId(profile.facilityId);
      setAvailableDays(JSON.parse(profile.availableDays || '[]'));
      setPreferredTimes(JSON.parse(profile.preferredTimes || '[]').join(', '));
      setNotifyOnRelease(Boolean(profile.notifyOnRelease));
      setNotifyAll(Boolean(profile.notifyAll));
    });
  }, []);

  const toggleDay = (day: number) => {
    setAvailableDays((current) =>
      current.includes(day) ? current.filter((value) => value !== day) : [...current, day]
    );
  };

  const handleSave = async () => {
    if (!facilityId) {
      return;
    }

    setIsSaving(true);
    setSaved(false);
    try {
      await apiClient.put('/players/profile', {
        facilityId,
        availableDays,
        preferredTimes: preferredTimes
          .split(',')
          .map((time) => time.trim())
          .filter(Boolean),
        notifyOnRelease,
        notifyAll,
      });
      setSaved(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page anim-fade" style={{ maxWidth: 960 }}>
      <div className="page-header">
        <div className="row gap-4 ai-center">
          <div className="avatar avatar--xl">{user?.name?.slice(0, 2).toUpperCase() ?? 'VC'}</div>
          <div>
            <h1 className="page-title">{user?.name ?? 'Профиль игрока'}</h1>
            <div className="row gap-3 ai-center mt-2 wrap">
              <span className="elo-chip">
                <span className="elo-chip__label">ELO</span>
                {user?.playerProfiles?.[0]?.rating ?? 1200}
              </span>
              <span className="badge">{user?.role === 'ADMIN' ? 'Администратор' : 'Игрок'}</span>
              <span className="tc-muted fs-sm">{user?.email}</span>
            </div>
          </div>
        </div>
        <button className="btn btn--primary" onClick={() => void handleSave()} disabled={isSaving || !facilityId}>
          {isSaving ? 'Сохранение...' : 'Сохранить изменения'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--s-5)' }} className="profile-grid">
        <div className="card">
          <div className="card__header">
            <h3 className="card__title">Игровые настройки</h3>
          </div>
          <div className="card__body">
            <label className="field">
              <span className="label">Основная площадка</span>
              <select
                className="select"
                value={facilityId ?? ''}
                onChange={(event) => setFacilityId(Number(event.target.value))}
              >
                {facilities.map((facility) => (
                  <option key={facility.id} value={facility.id}>
                    {facility.name} — {facility.city}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="label">Предпочтительное время</span>
              <input
                className="input"
                value={preferredTimes}
                onChange={(event) => setPreferredTimes(event.target.value)}
                placeholder="Например: 18:00, 19:00, 20:00"
              />
            </label>

            <div className="field">
              <span className="label">Дни, в которые вы готовы играть</span>
              <div className="stack gap-2">
                {dayOptions.map((day) => (
                  <button
                    key={day.value}
                    type="button"
                    className={`choice-card ${availableDays.includes(day.value) ? 'choice-card--selected' : ''}`}
                    onClick={() => toggleDay(day.value)}
                  >
                    <div className="choice-card__radio" />
                    <div className="choice-card__title">{day.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card__header">
            <h3 className="card__title">Уведомления</h3>
          </div>
          <div className="card__body">
            <div className="stack gap-4">
              <div className="row gap-3 ai-center">
                <div className="grow">
                  <div className="fw-5">Сообщать об освобождении слотов</div>
                  <div className="tc-muted fs-sm">Подходит для сценария с переносами и заменой игроков.</div>
                </div>
                <div
                  className="switch"
                  role="switch"
                  aria-checked={notifyOnRelease}
                  onClick={() => setNotifyOnRelease((current) => !current)}
                />
              </div>

              <div className="divider" />

              <div className="row gap-3 ai-center">
                <div className="grow">
                  <div className="fw-5">Получать все уведомления</div>
                  <div className="tc-muted fs-sm">Включая новые запросы на спарринг и свободные окна на других кортах.</div>
                </div>
                <div
                  className="switch"
                  role="switch"
                  aria-checked={notifyAll}
                  onClick={() => setNotifyAll((current) => !current)}
                />
              </div>

              <div className="divider" />

              <div className="card" style={{ background: 'var(--bg-sunk)', borderColor: 'var(--border-subtle)' }}>
                <div className="card__body">
                  <div className="fw-6">Сводка профиля</div>
                  <div className="tc-muted fs-sm mt-2">
                    Площадка: {facilities.find((facility) => facility.id === facilityId)?.name ?? 'не выбрана'}
                  </div>
                  <div className="tc-muted fs-sm mt-2">
                    Время: {preferredTimes || 'не задано'}
                  </div>
                  <div className="tc-muted fs-sm mt-2">
                    Дней в расписании: {availableDays.length}
                  </div>
                  {saved ? <div className="badge badge--success mt-4">Изменения сохранены</div> : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
