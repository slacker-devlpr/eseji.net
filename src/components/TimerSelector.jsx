import { useState } from 'react';
import StepLayout from './StepLayout';
import Button from './Button';
import { TIMER_OPTIONS } from '../flow/flowReducer';

export default function TimerSelector({ initialEnabled, initialMinutes, onBack, onNext }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const isPresetMinutes = TIMER_OPTIONS.includes(initialMinutes);
  const [minutes, setMinutes] = useState(isPresetMinutes ? initialMinutes : 'custom');
  const [customMinutes, setCustomMinutes] = useState(
    isPresetMinutes ? '' : String(initialMinutes),
  );

  const isCustomMinutes = minutes === 'custom';
  const customNumber = parseInt(customMinutes, 10);
  const customValid =
    !isCustomMinutes || (Number.isFinite(customNumber) && customNumber > 0);
  const effectiveMinutes = isCustomMinutes
    ? Number.isFinite(customNumber)
      ? customNumber
      : 0
    : minutes;

  return (
    <StepLayout step="timer" onBack={onBack}>
      <div className="step">
        <h1 className="step-title">Želiš štoparico?</h1>
        <p className="step-subtitle">Štoparica ti pomaga ponazoriti časovno omejitev, kakršna velja v šolah.</p>

        <div className="options" role="radiogroup" aria-label="Štoparica">
          <button
            type="button"
            role="radio"
            aria-checked={!enabled}
            className={`option${!enabled ? ' is-selected' : ''}`}
            onClick={() => setEnabled(false)}
          >
            <span className="option-title">Brez štoparice</span>
            <span className="option-desc">Piši brez časovne omejitve.</span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={enabled}
            className={`option${enabled ? ' is-selected' : ''}`}
            onClick={() => setEnabled(true)}
          >
            <span className="option-title">Uporabi štoparico</span>
            <span className="option-desc">Izberi, koliko časa želiš pisati.</span>
          </button>
        </div>

        {enabled && (
          <div className="reveal-block">
            <span className="field-label">Trajanje pisanja</span>
            <div className="length-grid" role="radiogroup" aria-label="Trajanje pisanja">
              {TIMER_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={minutes === m}
                  className={`length-option${minutes === m ? ' is-selected' : ''}`}
                  onClick={() => setMinutes(m)}
                >
                  <span className="length-value">{m}</span>
                  <span className="length-unit">min</span>
                </button>
              ))}

              <button
                type="button"
                role="radio"
                aria-checked={isCustomMinutes}
                className={`length-option length-option--wide${isCustomMinutes ? ' is-selected' : ''}`}
                onClick={() => setMinutes('custom')}
              >
                <span className="length-value length-value--sm">Po meri</span>
                <span className="length-unit">min</span>
              </button>
            </div>

            {isCustomMinutes && (
              <div className="reveal-block">
                <label className="field-label" htmlFor="custom-minutes">
                  Trajanje v minutah
                </label>
                <input
                  id="custom-minutes"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="5"
                  className="input"
                  value={customMinutes}
                  placeholder="npr. 25"
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  aria-invalid={!customValid}
                  aria-describedby={!customValid ? 'custom-minutes-error' : undefined}
                />
                {!customValid && (
                  <p id="custom-minutes-error" className="field-error">
                    Vnesi trajanje v minutah (vsaj 1).
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="actions">
          <Button
            variant="primary"
            block
            disabled={enabled && !customValid}
            onClick={() => onNext(enabled, effectiveMinutes)}
          >
            Naprej
          </Button>
        </div>
      </div>
    </StepLayout>
  );
}
