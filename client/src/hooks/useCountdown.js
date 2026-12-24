import { useEffect, useState } from 'react';

export function useCountdown(initialSeconds, active = true) {
  const [left, setLeft] = useState(initialSeconds);

  useEffect(() => {
    setLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (!active || left <= 0) return;
    const t = setInterval(() => setLeft(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [active, left > 0]);

  const hrs = String(Math.floor(left / 3600)).padStart(2, '0');
  const mins = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
  const secs = String(left % 60).padStart(2, '0');

  return {
    left,
    done: left <= 0,
    mmss: `${mins}:${secs}`,
    hhmmss: `${hrs}:${mins}:${secs}`,
    reset: (val = initialSeconds) => setLeft(val),
  };
}
