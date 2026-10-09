import type { Interval, PersonId } from '@/types';

export function intersect(a: Interval[], b: Interval[]): Interval[] {
  const out: Interval[] = [];
  a.forEach((x) =>
    b.forEach((y) => {
      const s = Math.max(x[0], y[0]);
      const e = Math.min(x[1], y[1]);
      if (e > s) out.push([s, e]);
    }),
  );
  return out;
}

/** Hours when "me" plus every selected person is free on a given weekday index. */
export function overlap(
  avail: Record<string, Interval[][]>,
  day: number,
  selected: PersonId[],
): Interval[] {
  let cur = avail.me[day];
  selected.forEach((k) => {
    cur = intersect(cur, avail[k][day]);
  });
  return cur;
}
