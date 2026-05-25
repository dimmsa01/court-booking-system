import type { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export default function Modal({ open, onClose, title, children }: ModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        {title ? (
          <div className="modal__header row jc-between ai-center">
            <h3 className="modal__title">{title}</h3>
            <button className="btn btn--icon" onClick={onClose} aria-label="Закрыть окно">
              <span aria-hidden="true">×</span>
            </button>
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}
