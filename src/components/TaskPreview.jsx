import StepLayout from './StepLayout';
import Button from './Button';

export default function TaskPreview({ flow, onBack, onStart }) {
  return (
    <StepLayout step="preview" onBack={onBack}>
      <div className="step">
        <h1 className="step-title">Tukaj je tvoja naloga.</h1>
        <p className="step-subtitle">Preglej vse in začni pisati.</p>

        <div className="panel task-summary">
          <div className="summary-row">
            <span className="summary-label">Tema</span>
            <p className="summary-topic">{flow.topic}</p>
          </div>

          {flow.instructionsIncluded && flow.instructions && (
            <div className="summary-row">
              <span className="summary-label">Navodila</span>
              <p className="summary-text">{flow.instructions}</p>
            </div>
          )}

          <div className="summary-row">
            <span className="summary-label">Dolžina</span>
            <p className="summary-value">{flow.length} besed</p>
          </div>

          <div className="summary-row">
            <span className="summary-label">Štoparica</span>
            <p className="summary-value">
              {flow.timerEnabled ? `${flow.timerMinutes} min` : 'Brez štoparice'}
            </p>
          </div>
        </div>

        <div className="actions">
          <Button variant="primary" block onClick={onStart}>
            Začni esej
          </Button>
        </div>
      </div>
    </StepLayout>
  );
}
