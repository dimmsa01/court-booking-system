import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import type { Court, Facility } from '../types';

export default function AdminCourtPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);

  useEffect(() => {
    apiClient.get('/facilities').then((res) => setFacilities(Array.isArray(res.data.data) ? res.data.data : []));
    apiClient.get('/courts').then((res) => setCourts(Array.isArray(res.data.data) ? res.data.data : []));
  }, []);

  return (
    <div className="page anim-fade">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Администрирование</div>
          <h1 className="page-title">Управление кортами</h1>
          <div className="page-subtitle">
            Обзор объектов и кортов для администратора. Раздел уже готов к дальнейшему расширению формами
            создания, редактирования и удаления.
          </div>
        </div>
      </div>

      <div className="stat-grid mb-6">
        <div className="stat">
          <div className="stat__label">Площадок</div>
          <div className="stat__value">{facilities.length}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Кортов</div>
          <div className="stat__value">{courts.length}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Крытых</div>
          <div className="stat__value">{courts.filter((court) => court.isIndoor).length}</div>
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <h3 className="card__title">Список кортов</h3>
        </div>
        <div className="list">
          {courts.map((court) => {
            const facility = facilities.find((item) => item.id === court.facilityId);
            return (
              <div key={court.id} className="list__row">
                <div className="grow">
                  <div className="fw-5">{court.name}</div>
                  <div className="tc-muted fs-sm">{facility?.name || 'Площадка'} • {court.surface}</div>
                </div>
                <span className="badge">{court.isIndoor ? 'Крытый' : 'Открытый'}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
