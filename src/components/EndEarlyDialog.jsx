import { useEffect, useRef } from 'react';
import Button from './Button';

export default function EndEarlyDialog({ onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    dialogRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = dialogRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables || focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, [onCancel]);

  return (
    <div
      className="dialog-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="end-early-title"
        aria-describedby="end-early-desc"
        tabIndex={-1}
      >
        <h2 id="end-early-title" className="dialog-title">
          Ali želiš končati?
        </h2>
        <p id="end-early-desc" className="dialog-text">
          Če končaš zdaj, bo trenutna naloga zaključena.
        </p>
        <div className="dialog-actions">
          <Button variant="secondary" onClick={onCancel}>
            Nadaljuj
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            Končaj
          </Button>
        </div>
      </div>
    </div>
  );
}
