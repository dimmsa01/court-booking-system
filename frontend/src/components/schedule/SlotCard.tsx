import type { TimeSlot } from '../../types';

interface SlotCardProps {
  slot: TimeSlot;
  currentUserId?: number;
  onClick?: () => void;
}

const statusMap: Record<string, 'mine' | 'booked' | 'pending' | 'open' | 'free'> = {
  available: 'free',
  booked: 'booked',
  pending_confirmation: 'pending',
  released: 'open',
};

const labelMap: Record<string, string> = {
  mine: 'Моя игра',
  booked: 'Занято',
  pending: 'Ожидает',
  open: 'Открыт',
  free: 'Свободно',
};

export default function SlotCard({ slot, currentUserId, onClick }: SlotCardProps) {
  const ownBooking = slot.bookings?.find((booking) => booking.playerId === currentUserId);
  const variant = ownBooking ? 'mine' : statusMap[slot.status] ?? 'free';
  const title = ownBooking?.player?.name || slot.bookings?.[0]?.player?.name || labelMap[variant];

  return (
    <button
      type="button"
      className={`slot slot--${variant}`}
      onClick={onClick}
    >
      <div className="slot__title">{variant === 'mine' ? 'Моя бронь' : title}</div>
      <div className="slot__time">
        {slot.startTime}–{slot.endTime}
      </div>
    </button>
  );
}
