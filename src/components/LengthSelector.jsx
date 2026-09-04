import { useState } from 'react';
import StepLayout from './StepLayout';
import Button from './Button';
import { LENGTH_OPTIONS } from '../flow/flowReducer';

function pagesLabel(words) {
  const quarters = Math.round((words / 200) * 4);
  if (quarters <= 0) return 'manj kot ¼ lista';

  const whole = Math.floor(quarters / 4);
  const rem = quarters % 4;

  const listWord = (n) => {
    if (n === 1) return 'list';
    if (n === 2) return 'lista';
    if (n === 3 || n === 4) return 'liste';
    return 'listov';
  };

  const fractions = { 1: '¼', 2: '½', 3: '¾' };

  if (rem === 0) {
    return `${whole} ${listWord(whole)}`;
  }
  return whole === 0 ? `${fractions[rem]} lista` : `${whole} ${fractions[rem]} lista`;
}

export default function LengthSelector({ initialLength, onBack, onNext }) {
  const isPreset = LENGTH_OPTIONS.includes(initialLength);
  const [selected, setSelected] = useState(isPreset ? initialLength : 'custom');
  const [customValue, setCustomValue] = useState(isPreset ? '' : String(initialLength));

  const isCustom = selected === 'custom';
  const customNumber = parseInt(customValue, 10);
  const customValid = !isCustom || (Number.isFinite(customNumber) && customNumber > 0);
  const effectiveLength = isCustom ? customNumber : selected;

  return (
    <StepLayout step="length" onBack={onBack}>
      <div className="step">
        <h1 className="step-title">Koliko želiš napisati?</h1>
        <p className="step-subtitle">
          Izberi ciljno dolžino eseja. En ročno napisan list je približno 200 besed.
        </p>

        <div className="length-grid" role="radiogroup" aria-label="Dolžina eseja">
          {LENGTH_OPTIONS.map((len) => (
            <button
              key={len}
              type="button"
              role="radio"
              aria-checked={selected === len}
              className={`length-option${selected === len ? ' is-selected' : ''}`}
              onClick={() => setSelected(len)}
            >
              <span className="length-value">{len}</span>
              <span className="length-unit">besed</span>
              <span className="length-pages">≈ {pagesLabel(len)}</span>
            </button>
          ))}

          <button
            type="button"
            role="radio"
            aria-checked={isCustom}
            className={`length-option length-option--wide${isCustom ? ' is-selected' : ''}`}
            onClick={() => setSelected('custom')}
          >
            <span className="length-value length-value--sm">Po meri</span>
            <span className="length-unit">besed</span>
            <span className="length-pages">vnesi sam</span>
          </button>
        </div>

        {isCustom && (
          <div className="reveal-block">
            <label className="field-label" htmlFor="custom-length">
              Število besed
            </label>
            <input
              id="custom-length"
              type="number"
              inputMode="numeric"
              min="1"
              step="10"
              className="input"
              value={customValue}
              placeholder="npr. 350"
              onChange={(e) => setCustomValue(e.target.value)}
              aria-invalid={!customValid}
              aria-describedby={!customValid ? 'custom-length-error' : 'custom-length-hint'}
            />
            {!customValid ? (
              <p id="custom-length-error" className="field-error">
                Vnesi število besed (vsaj 1).
              </p>
            ) : (
              <p id="custom-length-hint" className="field-note">
                ≈ {pagesLabel(customNumber)} besedila
              </p>
            )}
          </div>
        )}

        <div className="actions">
          <Button
            variant="primary"
            block
            disabled={!customValid}
            onClick={() => onNext(effectiveLength)}
          >
            Naprej
          </Button>
        </div>
      </div>
    </StepLayout>
  );
}
