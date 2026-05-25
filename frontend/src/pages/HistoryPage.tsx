import { useMemo } from 'react';
import { useBookingStore } from '../store/bookingStore';

export default function HistoryPage() {
  const bookings = useBookingStore((state) => state.bookings);

  const completed = useMemo(
    () => bookings.filter((booking) => booking.status === 'confirmed').slice(0, 10),
    [bookings]
  );

  return (
    <div className="page anim-fade">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">История</div>
          <h1 className="page-title">Последние подтверждённые игры</h1>
          <div className="page-subtitle">
            Здесь отображаются последние подтверждённые бронирования как основа истории активности игроков.
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <h3 className="card__title">История активности</h3>
        </div>

        {completed.length === 0 ? (
          <div className="empty">
            <div className="empty__title">История пока пуста</div>
            <div className="tc-muted fs-sm">Подтверждённые игры появятся здесь автоматически.</div>
          </div>
        ) : (
          <div className="list">
            {completed.map((booking) => (
              <div className="list__row" key={booking.id}>
                <span className="badge badge--success">Подтверждено</span>
                <div className="grow">
                  <div className="fw-5">Бронирование #{booking.id}</div>
                  <div className="tc-muted fs-sm">{new Date(booking.createdAt).toLocaleString('ru-RU')}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
