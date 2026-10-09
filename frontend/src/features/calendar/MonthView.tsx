import { avail } from '@/data/seed';
import { overlap } from '@/lib/availability';
import { DAYS_IN_MONTH, DAY_NAMES, TODAY, weekday } from '@/lib/time';
import { useStore } from '@/store/useStore';

export function MonthView({ selected }: { selected: string[] }) {
  const plans = useStore((s) => s.plans);
  const setCalDate = useStore((s) => s.setCalDate);

  const blanks = Array.from({ length: weekday(1) }, (_, i) => <span key={`b${i}`} />);
  const days = Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1).map((d) => {
    const everyoneFree = overlap(avail, weekday(d), selected).some(([a, b]) => b - a >= 2);
    const hasPlan = plans.some((p) => p.date === d);
    return (
      <button
        key={d}
        type="button"
        onClick={() => setCalDate(d)}
        aria-label={`${d} October${hasPlan ? ', has a plan' : ''}${everyoneFree ? ', everyone free' : ''}`}
        style={{ ...(d === TODAY ? { outline: '2px solid var(--plum)' } : {}), ...(d < TODAY ? { opacity: 0.45 } : {}) }}
      >
        {d}
        <span className="dots">
          {hasPlan && <i style={{ background: 'var(--plum)' }} />}
          {everyoneFree && <i style={{ background: 'var(--free)' }} />}
        </span>
      </button>
    );
  });

  const legendDot = (color: string) => (
    <i style={{ width: 8, height: 8, borderRadius: 4, background: color, display: 'block' }} />
  );

  return (
    <>
      <div className="mgrid">
        {DAY_NAMES.map((n) => (
          <div key={n} className="sub" style={{ textAlign: 'center', fontSize: 12, fontWeight: 700 }}>
            {n}
          </div>
        ))}
        {blanks}
        {days}
      </div>
      <div className="row" style={{ gap: 16, fontSize: 13 }}>
        <span className="row" style={{ gap: 6 }}>
          {legendDot('var(--plum)')}Plan
        </span>
        <span className="row" style={{ gap: 6 }}>
          {legendDot('var(--free)')}Everyone you picked is free 2+ hours
        </span>
      </div>
    </>
  );
}
