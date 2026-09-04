import { useEffect, useRef, useState } from 'react';

export function useCountdown(totalSeconds, enabled = true) {
  const [remaining, setRemaining] = useState(totalSeconds);
  const endAtRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setRemaining(totalSeconds);
      return undefined;
    }

    endAtRef.current = Date.now() + totalSeconds * 1000;
    setRemaining(totalSeconds);

    const tick = () => {
      const diff = Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000));
      setRemaining(diff);
    };
    tick();
    const id = setInterval(tick, 250);

    return () => clearInterval(id);
  }, [totalSeconds, enabled]);

  return remaining;
}
