import { useEffect } from 'react';
import dayjs from 'dayjs';
import { useBookingStore } from '../store/bookingStore';
import { localizeCourtName, localizeFacilityName } from '../utils/localization';

const statusMap: Record<string, { cls: string; label: string }> = {
  confirmed: { cls: 'badge--success', label: 'Подтверждено' },
  pending: { cls: 'badge--warn', label: 'Ожидает подтверждения' },
  released: { cls: 'badge--info', label: 'Освобождено' },
  cancelled: { cls: 'badge--danger', label: 'Отменено' },
};

export default function MyBookingsPage() {
  const { bookings, fetchMyBookings, confirmBooking, releaseBooking, isLoading } = useBookingStore();

  useEffect(() => {
    void fetchMyBookings();
  }, [fetchMyBookings]);

  return (
    <div className="page anim-fade" style={{ maxWidth: 960 }}>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Управление бронированиями</div>
          <h1 className="page-title">Мои бронирования</h1>
          <div className="page-subtitle">Подтверждайте участие, освобождайте слоты и отслеживайте время своих игр.</div>
        </div>
      </div>

      {isLoading ? (
        <div className="card">
          <div className="card__body">Загрузка бронирований...</div>
        </div>
      ) : bookings.length === 0 ? (
        <div className="card">
          <div className="card__body">У вас пока нет активных бронирований.</div>
        </div>
      ) : (
        <div className="stack gap-3">
          {bookings.map((booking) => {
            const status = statusMap[booking.status] ?? { cls: '', label: booking.status };

            return (
              <div key={booking.id} className="card">
                <div className="card__body">
                  <div className="row jc-between ai-center wrap gap-3">
                    <div>
                      <div className="fw-6 fs-lg">{localizeCourtName(booking.slot?.court?.name) || `Бронирование #${booking.id}`}</div>
                      <div className="tc-muted fs-sm mt-2">
                        {localizeFacilityName(booking.slot?.court?.facility?.name) || 'Площадка не указана'} •{' '}
                        {booking.slot?.date ? dayjs(booking.slot.date).format('D MMMM YYYY') : 'Дата не указана'} •{' '}
                        {booking.slot?.startTime ?? '--:--'}–{booking.slot?.endTime ?? '--:--'}
                      </div>
                      <div className="tc-subtle fs-sm mt-2">Создано: {dayjs(booking.createdAt).format('D MMM YYYY, HH:mm')}</div>
                    </div>
                    <span className={`badge ${status.cls} badge--dot`}>{status.label}</span>
                  </div>

                  <div className="row gap-3 mt-5 wrap">
                    {booking.status === 'pending' ? (
                      <button className="btn btn--primary" onClick={() => void confirmBooking(booking.id).then(fetchMyBookings)}>
                        Подтвердить участие
                      </button>
                    ) : null}
                    {(booking.status === 'pending' || booking.status === 'confirmed') ? (
                      <button className="btn btn--ghost" onClick={() => void releaseBooking(booking.id).then(fetchMyBookings)}>
                        Освободить слот
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
