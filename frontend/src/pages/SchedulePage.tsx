import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import 'dayjs/locale/ru';
import apiClient from '../api/client';
import WeeklySchedule from '../components/schedule/WeeklySchedule';
import { useBookingStore } from '../store/bookingStore';
import type { Court, Facility } from '../types';
import { localizeCity, localizeCourtName, localizeFacilityName, localizeSurface } from '../utils/localization';

dayjs.extend(isoWeek);
dayjs.locale('ru');

export default function SchedulePage() {
  const [searchParams] = useSearchParams();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<number | null>(null);
  const [selectedCourt, setSelectedCourt] = useState<number | null>(null);
  const [weekStart, setWeekStart] = useState(dayjs().startOf('isoWeek'));
  const { slots, fetchSlots } = useBookingStore();

  useEffect(() => {
    void apiClient.get('/facilities').then((res) => {
      const items = Array.isArray(res.data.data) ? res.data.data : [];
      setFacilities(items);

      const fromQuery = Number(searchParams.get('facility'));
      const initialFacility = items.find((item: Facility) => item.id === fromQuery)?.id ?? items[0]?.id ?? null;
      setSelectedFacility(initialFacility);
    });
  }, [searchParams]);

  useEffect(() => {
    if (!selectedFacility) {
      setCourts([]);
      setSelectedCourt(null);
      return;
    }

    void apiClient.get('/courts', { params: { facilityId: selectedFacility } }).then((res) => {
      const items = Array.isArray(res.data.data) ? res.data.data : [];
      setCourts(items);
      setSelectedCourt((current) => (items.some((court: Court) => court.id === current) ? current : items[0]?.id ?? null));
    });
  }, [selectedFacility]);

  useEffect(() => {
    if (!selectedCourt) {
      return;
    }
    void fetchSlots(selectedCourt, weekStart.format('YYYY-MM-DD'));
  }, [selectedCourt, weekStart, fetchSlots]);

  const selectedFacilityData = facilities.find((facility) => facility.id === selectedFacility);
  const selectedCourtData = courts.find((court) => court.id === selectedCourt);
  const openSlots = slots.filter((slot) => slot.status === 'available' || slot.status === 'released').length;
  const bookedSlots = slots.filter((slot) => slot.status === 'booked').length;
  const pendingSlots = slots.filter((slot) => slot.status === 'pending_confirmation').length;

  const dateRange = useMemo(
    () => `${weekStart.format('D MMM')} — ${weekStart.add(6, 'day').format('D MMM, YYYY')}`,
    [weekStart]
  );

  return (
    <div className="page page--wide anim-fade">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            {selectedFacilityData ? `${localizeFacilityName(selectedFacilityData.name)} • ${localizeCity(selectedFacilityData.city)}` : 'Расписание кортов'}
          </div>
          <h1 className="page-title">{localizeCourtName(selectedCourtData?.name) || 'Выберите корт'}</h1>
          <div className="page-subtitle">
            {selectedCourtData
              ? `${localizeSurface(selectedCourtData.surface)} • ${selectedCourtData.isIndoor ? 'крытый корт' : 'открытый корт'}`
              : 'Здесь можно просматривать неделю и бронировать реальные слоты из базы данных.'}
          </div>
        </div>
        <div className="row gap-3 wrap">
          <select
            className="select"
            style={{ width: 'auto', minWidth: 220 }}
            value={selectedFacility ?? ''}
            onChange={(event) => setSelectedFacility(Number(event.target.value))}
          >
            {facilities.map((facility) => (
              <option key={facility.id} value={facility.id}>
                {localizeFacilityName(facility.name)} — {localizeCity(facility.city)}
              </option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 220 }}
            value={selectedCourt ?? ''}
            onChange={(event) => setSelectedCourt(Number(event.target.value))}
          >
            {courts.map((court) => (
              <option key={court.id} value={court.id}>
                {localizeCourtName(court.name)} — {localizeSurface(court.surface)}
              </option>
            ))}
          </select>
          <button className="btn btn--ghost" onClick={() => setWeekStart(dayjs().startOf('isoWeek'))}>
            Сегодня
          </button>
        </div>
      </div>

      <div className="stat-grid mb-6">
        <div className="stat">
          <div className="stat__label">Свободные слоты</div>
          <div className="stat__value">{openSlots}</div>
          <div className="stat__delta stat__delta--up">Доступны для брони</div>
        </div>
        <div className="stat">
          <div className="stat__label">Забронировано</div>
          <div className="stat__value">{bookedSlots}</div>
          <div className="stat__delta stat__delta--up">Подтверждённые тренировки</div>
        </div>
        <div className="stat">
          <div className="stat__label">Ожидает подтверждения</div>
          <div className="stat__value">{pendingSlots}</div>
          <div className="stat__delta stat__delta--down">Нужно ответить игроку</div>
        </div>
        <div className="stat">
          <div className="stat__label">Период</div>
          <div className="stat__value mono" style={{ fontSize: 'var(--t-xl)' }}>{dateRange}</div>
          <div className="stat__delta stat__delta--up">Текущая рабочая неделя</div>
        </div>
      </div>

      <div className="card">
        <div className="card__body" style={{ paddingTop: 'var(--s-4)' }}>
          <WeeklySchedule
            slots={slots}
            courtName={localizeCourtName(selectedCourtData?.name)}
            weekStart={weekStart}
            onPreviousWeek={() => setWeekStart((current) => current.subtract(1, 'week'))}
            onNextWeek={() => setWeekStart((current) => current.add(1, 'week'))}
            onToday={() => setWeekStart(dayjs().startOf('isoWeek'))}
          />
        </div>
      </div>
    </div>
  );
}
