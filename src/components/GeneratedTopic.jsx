import { useEffect, useState } from 'react';
import StepLayout from './StepLayout';
import Button from './Button';
import Spinner from './Spinner';
import { generateTopic } from '../lib/ai';

export default function GeneratedTopic({
  topic,
  instructions,
  instructionsIncluded,
  token,
  dispatch,
  onBack,
  onNext,
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (topic) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setError(false);

    generateTopic(token)
      .then((result) => {
        if (cancelled) return;
        dispatch({
          type: 'TOPIC_READY',
          topic: result.topic,
          instructions: result.instructions,
        });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Napaka pri generiranju teme:', err);
        setLoading(false);
        setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [topic, token, dispatch, retryKey]);

  const handleToggleInstructions = () => {
    dispatch({ type: 'TOGGLE_INSTRUCTIONS' });
  };

  return (
    <StepLayout step="generated-topic" onBack={onBack}>
      <div className="step">
        {loading ? (
          <div className="generating">
            <Spinner label="Pripravljam temo …" />
          </div>
        ) : error ? (
          <div className="generate-error">
            <p className="generate-error-text">
              Prišlo je do napake pri generiranju teme.
            </p>
            <Button
              variant="secondary"
              onClick={() => setRetryKey((k) => k + 1)}
            >
              Poskusi znova
            </Button>
          </div>
        ) : (
          <>
            <span className="eyebrow">Tvoja tema</span>
            <h1 className="topic-display">{topic}</h1>

            <div className="instructions-zone">
              <button
                type="button"
                className="link-btn"
                onClick={handleToggleInstructions}
                aria-expanded={instructionsIncluded}
              >
                {instructionsIncluded ? 'Skrij navodila' : 'Prikaži tudi navodila'}
              </button>

              {instructionsIncluded && instructions && (
                <div className="instructions">
                  <p className="instructions-title">O čem lahko pišeš</p>
                  <p className="instructions-text">{instructions}</p>
                </div>
              )}
            </div>

            <div className="actions">
              <Button variant="primary" block onClick={onNext}>
                Naprej
              </Button>
            </div>
          </>
        )}
      </div>
    </StepLayout>
  );
}
