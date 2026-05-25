import type { TimeSlot } from '../../types';
import { localizeCourtName } from '../../utils/localization';
import Modal from '../ui/Modal';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  slot: TimeSlot | null;
  courtName: string;
  onConfirm: () => void;
  isLoading?: boolean;
}

const statusLabels: Record<string, string> = {
  available: 'Свободный слот',
  booked: 'Слот уже занят',
  pending_confirmation: 'Ожидает подтверждения',
  released: 'Слот был освобождён',
};

export default function BookingModal({
  open,
  onClose,
  slot,
  courtName,
  onConfirm,
  isLoading,
}: BookingModalProps) {
  if (!slot) {
    return null;
  }

  const canBook = slot.status === 'available' || slot.status === 'released';

  return (
    <Modal open={open} onClose={onClose}>
      <div className="confirm">
        <div className="row jc-between">
          <span className="badge">
            {localizeCourtName(courtName) || 'Корт'} • {statusLabels[slot.status] ?? 'Слот'}
          </span>
          <button className="btn btn--icon" onClick={onClose} aria-label="Закрыть">
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="confirm__hero">
          <div className="confirm__court">{localizeCourtName(courtName) || 'Теннисный корт'}</div>
          <div className="confirm__time mono">{slot.startTime}</div>
          <div className="confirm__date">
            {slot.date} • {slot.startTime}–{slot.endTime}
          </div>
        </div>

        <div className="tc-muted fs-sm" style={{ textAlign: 'center', maxWidth: 380, margin: '0 auto' }}>
          {canBook
            ? 'После бронирования слот появится в списке ваших игр и будет доступен для подтверждения.'
            : 'Этот слот сейчас недоступен для новой записи. Закройте окно и выберите другое время.'}
        </div>

        <div className="confirm__actions">
          <button className="btn btn--ghost btn--lg" onClick={onClose}>
            Отмена
          </button>
          {canBook ? (
            <button className="btn btn--primary btn--lg" onClick={onConfirm} disabled={isLoading}>
              {isLoading ? 'Бронирование...' : 'Забронировать'}
            </button>
          ) : null}
        </div>

        {slot.status === 'released' ? (
          <div className="waitlist-notice">
            <span>После освобождения слота уведомление может быть отправлено заинтересованным игрокам.</span>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
