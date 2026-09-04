import { useState } from 'react';
import StepLayout from './StepLayout';
import Timer from './Timer';
import EndEarlyDialog from './EndEarlyDialog';
import { useCountdown } from '../hooks/useCountdown';

export default function WritingScreen({ flow, onEndEarly }) {
  const [showDialog, setShowDialog] = useState(false);
  const remaining = useCountdown(
    flow.timerMinutes * 60,
    flow.timerEnabled,
  );

  const handleFinish = () => {
    if (flow.timerEnabled) {
      setShowDialog(true);
    } else {
      onEndEarly();
    }
  };

  return (
    <StepLayout step="writing">
      <div className="step">
        <span className="eyebrow">Tvoja naloga</span>
        <h1 className="writing-topic">{flow.topic}</h1>

        {flow.instructionsIncluded && flow.instructions && (
          <div className="instructions">
            <p className="instructions-title">Navodila</p>
            <p className="instructions-text">{flow.instructions}</p>
          </div>
        )}

        <div className="writing-meta">
          <div className="meta-item">
            <span className="meta-label">Dolžina</span>
            <span className="meta-value">{flow.length} besed</span>
          </div>
          {flow.timerEnabled && <Timer seconds={remaining} />}
        </div>

        <p className="writing-hint">Napiši svoj esej. Ko končaš, klikni spodaj.</p>

        <div className="actions">
          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={handleFinish}
          >
            {flow.timerEnabled ? 'Končaj prej' : 'Končaj'}
          </button>
        </div>
      </div>

      {showDialog && (
        <EndEarlyDialog
          onCancel={() => setShowDialog(false)}
          onConfirm={onEndEarly}
        />
      )}
    </StepLayout>
  );
}
