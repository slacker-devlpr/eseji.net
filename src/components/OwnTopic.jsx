import { useState } from 'react';
import StepLayout from './StepLayout';
import Button from './Button';

export default function OwnTopic({ value, onChange, onBack, onNext }) {
  const [touched, setTouched] = useState(false);
  const empty = value.trim().length === 0;

  return (
    <StepLayout step="own-topic" onBack={onBack}>
      <div className="step">
        <h1 className="step-title">Vnesi svojo temo.</h1>
        <p className="step-subtitle">Na kratko zapiši, o čem želiš pisati.</p>

        <label className="field-label" htmlFor="own-topic-input">
          Tvoja tema
        </label>
        <textarea
          id="own-topic-input"
          className="textarea"
          rows={3}
          value={value}
          placeholder="Vpliv družbenih omrežij na mlade"
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTouched(true)}
          aria-invalid={touched && empty}
          aria-describedby={touched && empty ? 'own-topic-hint' : undefined}
        />
        {touched && empty && (
          <p id="own-topic-hint" className="field-error">
            Vnesi temo, da lahko nadaljuješ.
          </p>
        )}

        <div className="actions">
          <Button variant="primary" block disabled={empty} onClick={onNext}>
            Naprej
          </Button>
        </div>
      </div>
    </StepLayout>
  );
}
