import { useEffect, useRef, useState } from 'react';
import { loadTurnstileScript } from './loadTurnstile';
import Spinner from '../../components/Spinner';

export default function TurnstileVerification({
  siteKey,
  retryKey = 0,
  onSuccess,
  onError,
  onExpire,
}) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const callbacksRef = useRef({ onSuccess, onError, onExpire });
  callbacksRef.current = { onSuccess, onError, onExpire };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    loadTurnstileScript()
      .then(() => {
        if (cancelled) return;

        if (widgetIdRef.current != null && window.turnstile) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            /* predhodni gradnik je bil že odstranjen */
          }
          widgetIdRef.current = null;
        }

        if (containerRef.current) {
          widgetIdRef.current = window.turnstile.render(containerRef.current, {
            sitekey: siteKey,
            theme: 'light',
            action: 'eseji-si-human-verification',
            callback: (token) => callbacksRef.current.onSuccess(token),
            'error-callback': () => callbacksRef.current.onError(),
            'expired-callback': () => callbacksRef.current.onExpire(),
          });
        }

        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLoading(false);
          callbacksRef.current.onError();
        }
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current != null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          /* predhodni gradnik je bil že odstranjen */
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, retryKey]);

  return (
    <div className="turnstile-wrap">
      {loading && <Spinner label="Nalagam preverjanje …" />}
      <div ref={containerRef} className="turnstile-widget" />
    </div>
  );
}
