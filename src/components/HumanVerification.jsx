import { useState } from 'react';
import StepLayout from './StepLayout';
import Button from './Button';
import Spinner from './Spinner';
import TurnstileVerification from '../lib/captcha/TurnstileVerification';
import DevVerification from '../lib/captcha/DevVerification';
import { resolveCaptchaConfig } from '../lib/captcha';

export default function HumanVerification({ onVerified }) {
  const [status, setStatus] = useState('ready'); // ready | verifying | success | error | expired
  const [retryKey, setRetryKey] = useState(0);
  const config = resolveCaptchaConfig();

  const handleSuccess = (token) => {
    setStatus('verifying');
    window.setTimeout(() => setStatus('success'), 500);
    window.setTimeout(() => onVerified(token), 1000);
  };

  const handleError = () => setStatus('error');
  const handleExpire = () => setStatus('expired');

  const handleRetry = () => {
    setStatus('ready');
    setRetryKey((k) => k + 1);
  };

  return (
    <StepLayout step="verify">
      <div className="step">
        <h1 className="step-title">Najprej preverimo, da si človek.</h1>
        <p className="step-subtitle">
          S tem preprečimo samodejno zlorabo. Traja le trenutek.
        </p>

        <div className="verify-box">
          {config.mode === 'unconfigured' ? (
            <div className="verify-feedback">
              <p className="verify-feedback-text">
                Preverjanje še ni nastavljeno. V datoteko .env dodaj
                VITE_TURNSTILE_SITE_KEY ali uporabi razvojni način
                (VITE_CAPTCHA_MODE=dev).
              </p>
            </div>
          ) : (
            <>
              {status === 'ready' &&
                (config.mode === 'turnstile' ? (
                  <TurnstileVerification
                    key={retryKey}
                    siteKey={config.siteKey}
                    retryKey={retryKey}
                    onSuccess={handleSuccess}
                    onError={handleError}
                    onExpire={handleExpire}
                  />
                ) : (
                  <DevVerification key={retryKey} onSuccess={handleSuccess} />
                ))}

              {status === 'verifying' && <Spinner label="Preverjam …" />}

              {status === 'success' && (
                <p className="verify-success" role="status">
                  Preverjanje uspešno. Pripravljam naslednji korak …
                </p>
              )}

              {status === 'error' && (
                <div className="verify-feedback">
                  <p className="verify-feedback-text">
                    Preverjanje ni uspelo. Poskusi znova.
                  </p>
                  <Button variant="secondary" onClick={handleRetry}>
                    Poskusi znova
                  </Button>
                </div>
              )}

              {status === 'expired' && (
                <div className="verify-feedback">
                  <p className="verify-feedback-text">
                    Preverjanje je poteklo. Poskusi znova.
                  </p>
                  <Button variant="secondary" onClick={handleRetry}>
                    Poskusi znova
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </StepLayout>
  );
}
