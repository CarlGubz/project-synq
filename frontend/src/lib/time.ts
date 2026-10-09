/** The prototype is fixed to October 2026, where the 1st is a Thursday. */
export const TODAY = 9;
export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const DAYS_IN_MONTH = 31;
export const MONTH_LABEL = 'October 2026';

/** Weekday index (Mon = 0) for a day of October 2026. */
export const weekday = (d: number): number => (d + 2) % 7;

export function formatHour(h: number): string {
  const hh = Math.floor(h);
  const m = Math.round((h - hh) * 60);
  const ap = hh >= 12 ? 'PM' : 'AM';
  const h12 = ((hh + 11) % 12) + 1;
  return `${h12}${m ? ':' + String(m).padStart(2, '0') : ''} ${ap}`;
}
