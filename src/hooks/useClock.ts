import { useEffect, useState } from 'react';

export interface ClockSnapshot {
  hours24: string;
  hours12: string;
  minutes: string;
  seconds: string;
  ampm: 'AM' | 'PM';
  dayOfWeek: string;
  dateFormatted: string;
}

function getSnapshot(now: Date): ClockSnapshot {
  const h24 = now.getHours();
  const h12 = h24 % 12 || 12;
  const m = now.getMinutes();
  const s = now.getSeconds();
  const ampm: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';

  const dayOfWeek = now.toLocaleDateString(undefined, { weekday: 'long' });
  const dateFormatted = now.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    hours24: String(h24).padStart(2, '0'),
    hours12: String(h12).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
    ampm,
    dayOfWeek,
    dateFormatted,
  };
}

export function useClock(): ClockSnapshot {
  const [snapshot, setSnapshot] = useState<ClockSnapshot>(() =>
    getSnapshot(new Date())
  );

  useEffect(() => {
    const update = () => setSnapshot(getSnapshot(new Date()));
    update();
    const id = window.setInterval(update, 250);
    return () => window.clearInterval(id);
  }, []);

  return snapshot;
}
