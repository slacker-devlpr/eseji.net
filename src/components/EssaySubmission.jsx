import { useEffect, useState } from 'react';
import StepLayout from './StepLayout';
import Button from './Button';
import EssayTextInput from './EssayTextInput';
import ImageUpload from './ImageUpload';
import AnalysisResult from './AnalysisResult';
import { analyzeEssay, fileToBase64 } from '../lib/analyze';
import { resolveCaptchaConfig } from '../lib/captcha';
import TurnstileVerification from '../lib/captcha/TurnstileVerification';

const TABS = [
  { id: 'img', label: 'Naloži fotografijo' },
  { id: 'text', label: 'Prilepi esej' },
];

const ANALYZING_STEPS = [
  'Berem tvoj spis …',
  'Prepoznavam besedilo …',
  'Pregledujem velike začetnice …',
  'Pregledujem vejice …',
  'Preverjam pravopis …',
  'Preverjam sklanjatve in sklone …',
  'Preverjam besedni red …',
  'Preverjam argumentacijo …',
  'Preverjam vsebino in temo …',
  'Preverjam dolžino spisa …',
  'Oblikujem analizo …',
  'Oblikujem predloge za izboljšavo …',
  'Razmišljam o oceni …',
];

export default function EssaySubmission({ topic, length, onReset }) {
  const [activeTab, setActiveTab] = useState('img');
  const [text, setText] = useState('');
  const [images, setImages] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [turnstileToken, setTurnstileToken] = useState(null);

  const captcha = resolveCaptchaConfig();

  useEffect(() => {
    if (!analyzing) return undefined;
    const id = setInterval(() => {
      setLoadingStep((s) => Math.min(s + 1, ANALYZING_STEPS.length - 1));
    }, 1200);
    return () => clearInterval(id);
  }, [analyzing]);

  const canAnalyze =
    activeTab === 'text' ? text.trim().length > 0 : images.length > 0;

  const captchaReady =
    captcha.mode === 'dev' ||
    (captcha.mode === 'turnstile' && Boolean(turnstileToken));

  const canSubmit = canAnalyze && captcha.mode !== 'unconfigured' && captchaReady;

  const handleTabKeyDown = (e) => {
    const index = TABS.findIndex((t) => t.id === activeTab);
    let next = null;

    if (e.key === 'ArrowRight') next = TABS[(index + 1) % TABS.length];
    else if (e.key === 'ArrowLeft') next = TABS[(index - 1 + TABS.length) % TABS.length];
    else if (e.key === 'Home') next = TABS[0];
    else if (e.key === 'End') next = TABS[TABS.length - 1];

    if (next) {
      e.preventDefault();
      setActiveTab(next.id);
      document.getElementById(`tab-${next.id}`)?.focus();
    }
  };

  const handleAnalyze = async () => {
    if (!canSubmit || analyzing) return;

    const captchaToken = captcha.mode === 'turnstile' ? turnstileToken : 'dev-token';

    setLoadingStep(0);
    setAnalyzing(true);
    setError(null);

    try {
      let payload;
      if (activeTab === 'text') {
        payload = { type: 'text', text, topic, length, token: captchaToken };
      } else {
        const imagePayloads = await Promise.all(
          images.map(async (img) => {
            const { data, mimeType } = await fileToBase64(img);
            return { mimeType, data };
          }),
        );
        payload = {
          type: 'image',
          images: imagePayloads,
          topic,
          length,
          token: captchaToken,
        };
      }

      const analysis = await analyzeEssay(payload);
      setResult(analysis);
    } catch (err) {
      setError(err.message || 'Prišlo je do napake pri analizi spisa.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAgain = () => {
    setResult(null);
    setError(null);
    setTurnstileToken(null);
  };

  if (analyzing) {
    return (
      <StepLayout step="submit">
        <div className="step">
          <div className="analysis-loading">
            <span className="analysis-spinner" aria-hidden="true" />
            <p className="analysis-loading-text" aria-live="polite">
              {ANALYZING_STEPS[loadingStep]}
            </p>
          </div>
        </div>
      </StepLayout>
    );
  }

  if (result) {
    return (
      <StepLayout step="submit">
        <AnalysisResult
          result={result}
          onAgain={handleAgain}
          onStartOver={onReset}
        />
      </StepLayout>
    );
  }

  return (
    <StepLayout step="submit">
      <div className="step">
        <h1 className="step-title">Analiziraj spis.</h1>
        <p className="step-subtitle">
          Prilepi besedilo spisa ali naloži njegovo fotografijo.
        </p>

        <div
          className="tabs"
          role="tablist"
          aria-label="Način oddaje spisa"
          onKeyDown={handleTabKeyDown}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              className="tab"
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id="panel-img"
          aria-labelledby="tab-img"
          tabIndex={0}
          className="tabpanel"
          hidden={activeTab !== 'img'}
        >
          <ImageUpload images={images} onChange={setImages} />
        </div>

        <div
          role="tabpanel"
          id="panel-text"
          aria-labelledby="tab-text"
          tabIndex={0}
          className="tabpanel"
          hidden={activeTab !== 'text'}
        >
          <EssayTextInput value={text} onChange={setText} />
        </div>

        {error && (
          <div className="analysis-error" role="alert">
            <p className="analysis-error-text">{error}</p>
          </div>
        )}

        {captcha.mode === 'turnstile' && (
          <div className="verify-box submit-captcha">
            <p className="verify-feedback-text">
              Pred analizo še enkrat potrdi, da nisi robot.
            </p>
            <TurnstileVerification
              siteKey={captcha.siteKey}
              onSuccess={setTurnstileToken}
              onError={() => setTurnstileToken(null)}
              onExpire={() => setTurnstileToken(null)}
            />
          </div>
        )}

        {captcha.mode === 'unconfigured' && (
          <div className="verify-box">
            <p className="verify-feedback-text">
              Preverjanje ni nastavljeno. Dodaj VITE_TURNSTILE_SITE_KEY in
              TURNSTILE_SECRET_KEY.
            </p>
          </div>
        )}

        <div className="actions">
          <Button
            variant="primary"
            block
            disabled={!canSubmit}
            onClick={handleAnalyze}
          >
            Analiziraj spis
          </Button>
          {!canAnalyze && (
            <p className="field-hint">
              Najprej prilepi besedilo ali naloži fotografijo.
            </p>
          )}
          {canAnalyze && !captchaReady && (
            <p className="field-hint">
              Za analizo še potrdi, da nisi robot.
            </p>
          )}
        </div>
      </div>
    </StepLayout>
  );
}
