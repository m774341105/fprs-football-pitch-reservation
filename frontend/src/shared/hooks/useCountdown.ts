import { useEffect, useState } from 'react';

export function useCountdown(expiresAtIso: string | null) {
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  useEffect(() => {
    if (!expiresAtIso) {
      setSecondsLeft(0);
      return;
    }
    const targetMs = new Date(expiresAtIso).getTime();
    const tick = () => {
      const remaining = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [expiresAtIso]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  return { secondsLeft, formatted: `${mins}:${secs}`, isExpired: !!expiresAtIso && secondsLeft === 0 };
}
