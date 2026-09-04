import StepLayout from './StepLayout';

export default function MethodSelection({ onSelect }) {
  return (
    <StepLayout step="method">
      <div className="step">
        <h1 className="step-title">Kaj želiš danes?</h1>
        <p className="step-subtitle">Izberi, kako želiš začeti pisanje eseja.</p>

        <div className="options">
          <button
            type="button"
            className="option"
            onClick={() => onSelect('own')}
          >
            <span className="option-title">Moja tema</span>
            <span className="option-desc">
              Napiši esej na temo, ki jo izbereš sam.
            </span>
          </button>

          <button
            type="button"
            className="option"
            onClick={() => onSelect('generated')}
          >
            <span className="option-title">Predlagaj mi temo</span>
            <span className="option-desc">
              Dobi predlog teme in se takoj loti pisanja.
            </span>
          </button>
        </div>
      </div>
    </StepLayout>
  );
}
