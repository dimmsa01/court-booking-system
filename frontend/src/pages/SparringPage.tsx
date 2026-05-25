import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import apiClient from '../api/client';
import type { Facility, SparringRequest } from '../types';
import { localizeCity, localizeFacilityName, localizeFreeText } from '../utils/localization';

export default function SparringPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [requests, setRequests] = useState<SparringRequest[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<number | null>(null);
  const [date, setDate] = useState(dayjs().add(1, 'day').format('YYYY-MM-DD'));
  const [startTime, setStartTime] = useState('19:00');
  const [endTime, setEndTime] = useState('20:00');
  const [level, setLevel] = useState('3.5');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchRequests = (facilityId: number | null) => {
    if (!facilityId) {
      setRequests([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    void apiClient
      .get('/sparring', { params: { facilityId } })
      .then((res) => setRequests(Array.isArray(res.data.data) ? res.data.data : []))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    void apiClient.get('/facilities').then((res) => {
      const items = Array.isArray(res.data.data) ? res.data.data : [];
      setFacilities(items);
      setSelectedFacilityId(items[0]?.id ?? null);
    });
  }, []);

  useEffect(() => {
    fetchRequests(selectedFacilityId);
  }, [selectedFacilityId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedFacilityId) {
      return;
    }

    setIsSubmitting(true);
    try {
      await apiClient.post('/sparring', {
        facilityId: selectedFacilityId,
        date,
        startTime,
        endTime,
        level,
        message,
      });
      setMessage('');
      fetchRequests(selectedFacilityId);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAccept = async (id: number) => {
    await apiClient.put(`/sparring/${id}/accept`);
    fetchRequests(selectedFacilityId);
  };

  return (
    <div className="page anim-fade">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Подбор партнёров</div>
          <h1 className="page-title">Спарринг</h1>
          <div className="page-subtitle">Создание реальных заявок на матч с выбором площадки, времени и уровня.</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 'var(--s-5)' }} className="sparring-grid">
        <div className="card">
          <div className="card__header">
            <h3 className="card__title">Новый запрос</h3>
          </div>
          <div className="card__body">
            <form className="stack gap-4" onSubmit={handleSubmit}>
              <label className="field">
                <span className="label">Площадка</span>
                <select
                  className="select"
                  value={selectedFacilityId ?? ''}
                  onChange={(event) => setSelectedFacilityId(Number(event.target.value))}
                >
                  {facilities.map((facility) => (
                    <option key={facility.id} value={facility.id}>
                      {localizeFacilityName(facility.name)} — {localizeCity(facility.city)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="label">Дата</span>
                <input className="input" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
              </label>
              <div className="row gap-3" style={{ alignItems: 'flex-end' }}>
                <label className="field grow">
                  <span className="label">С</span>
                  <input className="input" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
                </label>
                <label className="field grow">
                  <span className="label">До</span>
                  <input className="input" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
                </label>
              </div>
              <label className="field">
                <span className="label">Уровень</span>
                <input className="input" value={level} onChange={(event) => setLevel(event.target.value)} />
              </label>
              <label className="field">
                <span className="label">Комментарий</span>
                <textarea
                  className="textarea"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Например: ищу партнёра на тренировочный матч без сильного темпа"
                />
              </label>
              <button className="btn btn--primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Отправка...' : 'Создать запрос'}
              </button>
            </form>
          </div>
        </div>

        <div className="stack gap-4">
          <div className="row jc-between ai-center">
            <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--t-lg)', fontWeight: 600 }}>
              Активные запросы
            </h3>
            <span className="tc-muted fs-sm">{isLoading ? 'Загрузка...' : `${requests.length} найдено`}</span>
          </div>

          {isLoading ? (
            <div className="stack gap-3" style={{ minHeight: 280 }}>
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="card">
                  <div className="card__body">
                    <div className="row gap-4 ai-center">
                      <div className="avatar avatar--lg skeleton" />
                      <div className="grow">
                        <div className="skeleton skeleton-line skeleton-line--md" />
                        <div className="skeleton skeleton-line skeleton-line--lg mt-3" />
                      </div>
                      <div className="skeleton skeleton-line" style={{ width: 96, height: 38, borderRadius: 'var(--r-md)' }} />
                    </div>
                    <div className="divider" />
                    <div className="skeleton skeleton-line skeleton-line--lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : requests.length === 0 ? (
            <div className="card">
              <div className="card__body">Активных запросов пока нет.</div>
            </div>
          ) : (
            <div className="stack gap-3">
              {requests.map((request) => (
                <div key={request.id} className="match">
                  <div className="row gap-4 ai-center">
                    <div className="avatar avatar--lg">{request.fromPlayer?.name?.slice(0, 2).toUpperCase() ?? 'SP'}</div>
                    <div className="grow">
                      <div className="row gap-3 ai-center wrap">
                        <span className="fw-6 fs-lg">{request.fromPlayer?.name ?? 'Игрок'}</span>
                        <span className="elo-chip">
                          <span className="elo-chip__label">LVL</span>
                          {request.level || 'open'}
                        </span>
                        <span className="badge">{localizeCity(request.facility?.city) || 'Город не указан'}</span>
                      </div>
                      <div className="tc-muted fs-sm mt-2">
                        {dayjs(request.date).format('D MMMM YYYY')} • {request.startTime}–{request.endTime}
                      </div>
                    </div>
                    <button className="btn btn--primary" onClick={() => void handleAccept(request.id)}>
                      Принять
                    </button>
                  </div>

                  <div className="card__divider" />

                  <div className="row gap-4 ai-center wrap">
                    <span className="tc-muted fs-sm">Площадка:</span>
                    <span className="badge badge--accent">{localizeFacilityName(request.facility?.name) || 'Не указана'}</span>
                    {request.message ? <span className="tc-muted fs-sm">{localizeFreeText(request.message)}</span> : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
