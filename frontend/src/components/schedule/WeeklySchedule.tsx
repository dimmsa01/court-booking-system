import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import type { Dayjs } from 'dayjs';
import type { TimeSlot } from '../../types';
import SlotCard from './SlotCard';
import BookingModal from './BookingModal';
import { useAuthStore } from '../../store/authStore';
import { useBookingStore } from '../../store/bookingStore';

dayjs.locale('ru');

interface WeeklyScheduleProps {
  slots: TimeSlot[];
  courtName: string;
  weekStart: Dayjs;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
}

const HOURS = Array.from({ length: 15 }, (_, index) => index + 8);

export default function WeeklySchedule({
  slots,
  courtName,
  weekStart,
  onPreviousWeek,
  onNextWeek,
  onToday,
}: WeeklyScheduleProps) {
  const { user } = useAuthStore();
  const { createBooking, isLoading, fetchSlots } = useBookingStore();
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => weekStart.add(index, 'day')),
    [weekStart]
  );

  const getSlot = (date: Dayjs, hour: number) => {
    const dateString = date.format('YYYY-MM-DD');
    const timeString = `${String(hour).padStart(2, '0')}:00`;
    return slots.find((slot) => slot.date === dateString && slot.startTime === timeString);
  };

  const handleBook = async () => {
    if (!selectedSlot) {
      return;
    }

    await createBooking(selectedSlot.id);
    await fetchSlots(selectedSlot.courtId, weekStart.format('YYYY-MM-DD'));
    setSelectedSlot(null);
  };

  return (
    <div className="schedule">
      <div className="schedule__toolbar">
        <div className="row gap-3 ai-center wrap">
          <button className="btn btn--icon" onClick={onPreviousWeek} title="Предыдущая неделя">
            <span aria-hidden="true">‹</span>
          </button>
          <div className="schedule__range">
            {weekStart.format('D MMM')} — {weekStart.add(6, 'day').format('D MMM, YYYY')}
          </div>
          <button className="btn btn--icon" onClick={onNextWeek} title="Следующая неделя">
            <span aria-hidden="true">›</span>
          </button>
          <button className="btn btn--ghost btn--sm" onClick={onToday}>
            Сегодня
          </button>
        </div>
        <div className="legend">
          <span><span className="legend__swatch" style={{ background: 'var(--accent)' }} />Моя бронь</span>
          <span><span className="legend__swatch" style={{ background: 'var(--accent-soft)', border: '1px solid var(--accent-muted)' }} />Занято</span>
          <span><span className="legend__swatch" style={{ background: 'var(--warn-soft)', border: '1px solid var(--warn)' }} />Ожидает</span>
          <span><span className="legend__swatch" style={{ background: 'var(--info-soft)', border: '1px solid var(--info)' }} />Освобождено</span>
          <span><span className="legend__swatch" style={{ background: 'transparent', border: '1px dashed var(--border-strong)' }} />Свободно</span>
        </div>
      </div>

      <div className="schedule__grid" style={{ gridTemplateColumns: '56px repeat(7, minmax(120px, 1fr))' }}>
        <div className="schedule__head-cell" />
        {days.map((day) => (
          <div
            key={day.toISOString()}
            className={`schedule__head-cell ${day.isSame(dayjs(), 'day') ? 'schedule__head-cell--today' : ''}`}
          >
            <div className="schedule__head-day">{day.format('dd')}</div>
            <div className="schedule__head-date">{day.format('D')}</div>
          </div>
        ))}

        {HOURS.map((hour) => (
          <div key={hour} style={{ display: 'contents' }}>
            <div className="schedule__hour">{`${String(hour).padStart(2, '0')}:00`}</div>
            {days.map((day) => {
              const slot = getSlot(day, hour);
              const isWeekend = day.day() === 0 || day.day() === 6;

              return (
                <div
                  key={`${day.toISOString()}-${hour}`}
                  className={`schedule__cell ${isWeekend ? 'schedule__cell--weekend' : ''}`}
                >
                  {slot ? (
                    <SlotCard
                      slot={slot}
                      currentUserId={user?.id}
                      onClick={() => setSelectedSlot(slot)}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <BookingModal
        open={Boolean(selectedSlot)}
        onClose={() => setSelectedSlot(null)}
        slot={selectedSlot}
        courtName={courtName}
        onConfirm={handleBook}
        isLoading={isLoading}
      />
    </div>
  );
}
