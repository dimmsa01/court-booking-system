import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import type { Court, Facility } from '../types';
import { localizeAddress, localizeCity, localizeFacilityName, localizeSurface } from '../utils/localization';

type FacilityWithCourts = Facility & { courts?: Court[] };

export default function FacilitiesPage() {
  const [facilities, setFacilities] = useState<FacilityWithCourts[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void apiClient
      .get('/facilities')
      .then((res) => setFacilities(Array.isArray(res.data.data) ? res.data.data : []))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="page anim-fade">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Спортивные объекты</div>
          <h1 className="page-title">Площадки и корты</h1>
          <div className="page-subtitle">Структура объектов, количество кортов и быстрый переход в расписание.</div>
        </div>
      </div>

      {isLoading ? (
        <div className="stat-grid">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="card">
              <div className="card__body">
                <div className="skeleton skeleton-line skeleton-line--sm" />
                <div className="skeleton skeleton-line skeleton-line--md mt-3" />
                <div className="skeleton skeleton-line skeleton-line--lg mt-3" />
                <div className="skeleton skeleton-block mt-5" />
                <div className="skeleton skeleton-line skeleton-line--md mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : facilities.length === 0 ? (
        <div className="card">
          <div className="card__body">Площадки ещё не добавлены.</div>
        </div>
      ) : (
        <div className="stat-grid">
          {facilities.map((facility) => (
            <div key={facility.id} className="card">
              <div className="card__body">
                <div className="page-eyebrow">{localizeCity(facility.city)}</div>
                <div className="fw-6 fs-lg">{localizeFacilityName(facility.name)}</div>
                <div className="tc-muted fs-sm mt-2">{localizeAddress(facility.address)}</div>
                <div className="court-preview mt-5" data-label={`${facility.courts?.length ?? facility._count?.courts ?? 0} КОРТОВ`} />
                <div className="stack gap-2 mt-4">
                  <div className="row jc-between ai-center">
                    <span className="tc-muted fs-sm">Кортов</span>
                    <span className="mono">{facility.courts?.length ?? facility._count?.courts ?? 0}</span>
                  </div>
                  <div className="row jc-between ai-center">
                    <span className="tc-muted fs-sm">Игроков</span>
                    <span className="mono">{facility._count?.playerProfiles ?? 0}</span>
                  </div>
                </div>
                <div className="row jc-between ai-center mt-4">
                  <span className="mono tc-muted fs-sm">
                    {localizeSurface(facility.courts?.[0]?.surface) || 'Жёсткое покрытие'} • {facility.courts?.some((court) => court.isIndoor) ? 'крытый' : 'открытый'}
                  </span>
                  <Link className="btn btn--ghost btn--sm" to={`/schedule?facility=${facility.id}`}>
                    Смотреть
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
