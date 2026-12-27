import { useEffect, useState } from 'react';

/** Published hours, minutes from midnight, indexed by day (0 = Sunday, by special appointment). */
const HOURS: ([number, number] | null)[] = [null, [510, 1170], [510, 1170], [510, 1170], [510, 1170], [510, 1170], [540, 960]];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const clock = (m: number) => {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${h % 12 || 12}${min ? `:${String(min).padStart(2, '0')}` : ''} ${h < 12 ? 'AM' : 'PM'}`;
};

export function openStatus(day: number, minutes: number): { open: boolean; text: string } {
  const today = HOURS[day];
  if (today && minutes >= today[0] && minutes < today[1]) return { open: true, text: `Open until ${clock(today[1])}` };
  if (today && minutes < today[0]) return { open: false, text: `Opens at ${clock(today[0])}` };
  for (let i = 1; i <= 7; i++) {
    const next = (day + i) % 7;
    const hours = HOURS[next];
    if (hours) return { open: false, text: `Opens ${i === 1 ? 'tomorrow' : DAYS[next]} at ${clock(hours[0])}` };
  }
  return { open: false, text: 'By appointment' };
}

/** Clinic status in Brampton time. Null until mounted, so server and browser markup match. Holidays are not known here. */
export function useOpenNow() {
  const [status, setStatus] = useState<ReturnType<typeof openStatus> | null>(null);
  useEffect(() => {
    const update = () => {
      const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Toronto' }));
      setStatus(openStatus(now.getDay(), now.getHours() * 60 + now.getMinutes()));
    };
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);
  return status;
}
