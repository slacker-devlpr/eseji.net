import { formatTime } from '../lib/format';

export default function Timer({ seconds }) {
  const timeUp = seconds <= 0;

  return (
    <div className="meta-item">
      <span className="meta-label">
        {timeUp ? 'Čas je potekel' : 'Preostali čas'}
      </span>
      <span
        className={`meta-value timer-time${timeUp ? ' is-up' : ''}`}
        aria-live="polite"
      >
        {formatTime(seconds)}
      </span>
    </div>
  );
}
