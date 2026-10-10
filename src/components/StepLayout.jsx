import { stepProgress } from '../flow/flowReducer';

export default function StepLayout({ step, onBack, children }) {
  const progress = stepProgress(step);

  return (
    <div className="app">
      <header className="app-header">
        <span className="logo">eseji.kizat.si</span>
        {progress != null && (
          <div
            className="progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-label="Napredek"
          >
            <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
          </div>
        )}
      </header>

      <main className="app-main">
        {onBack && (
          <button type="button" className="back-btn" onClick={onBack}>
            <svg
              className="back-icon"
              viewBox="0 0 512 512"
              width="15"
              height="15"
              aria-hidden="true"
              focusable="false"
            >
              <polyline
                points="244 400 100 256 244 112"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="48"
              />
              <line
                x1="120"
                y1="256"
                x2="412"
                y2="256"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="48"
              />
            </svg>
            Nazaj
          </button>
        )}
        {children}
      </main>
    </div>
  );
}
