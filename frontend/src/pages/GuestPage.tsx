import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import type { Court, Facility } from '../types';
import { localizeCity, localizeCourtName, localizeFacilityName, localizeSurface } from '../utils/localization';

export default function GuestPage() {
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
          <div className="page-eyebrow">Гостевой режим</div>
          <h1 className="page-title">Свободные площадки и корты</h1>
          <div className="page-subtitle">
            Просматривайте объекты без авторизации. Для бронирования, подтверждения игр и получения уведомлений потребуется аккаунт.
          </div>
        </div>
        <div className="auth-actions">
          <Link className="btn btn--ghost" to="/login">Войти</Link>
          <Link className="btn btn--primary" to="/register">Зарегистрироваться</Link>
        </div>
      </div>

      <div className="stat-grid">
        {courts.map((court) => {
          const facility = facilities.find((item) => item.id === court.facilityId);
          return (
            <div key={court.id} className="card">
              <div className="card__body">
                <div className="page-eyebrow">{localizeCity(facility?.city) || 'Город'}</div>
                <div className="fw-6 fs-lg">{localizeFacilityName(facility?.name) || 'Площадка'}</div>
                <div className="tc-muted fs-sm mt-2">
                  {localizeCourtName(court.name)} • {localizeSurface(court.surface)} • {court.isIndoor ? 'крытый корт' : 'открытый корт'}
                </div>
                <div className="court-preview mt-5" data-label={localizeSurface(court.surface).toUpperCase()} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
