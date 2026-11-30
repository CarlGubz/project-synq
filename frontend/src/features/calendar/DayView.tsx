import { useNavigate } from 'react-router-dom';
import { avail, myBlocks, people, ME_COLOR } from '@/data/seed';
import { useAuth } from '@/store/useAuth';
import { Avatar, Card, Chip, Pill } from '@/components/ui';
import { overlap } from '@/lib/availability';
import { DAYS_IN_MONTH, DAY_NAMES, TODAY, formatHour, weekday } from '@/lib/time';
import { useStore } from '@/store/useStore';

const H0 = 8;
const H1 = 20;
const PX = 40;
const y = (h: number) => (h - H0) * PX;

export function DayView({ selected }: { selected: string[] }) {
  const navigate = useNavigate();
  const plans = useStore((s) => s.plans);
  const myColor = useAuth((s) => s.user?.color) ?? ME_COLOR;
  const date = useStore((s) => s.calDate);
  const { setCalDate, planFromCalendar } = useStore.getState();

  const day = weekday(date);
  const start = Math.max(1, date - day);
  const lanes = ['me', ...selected];

  const stripDays: number[] = [];
  for (let i = 0; i < 7 && start + i <= DAYS_IN_MONTH; i++) stripDays.push(start + i);

  const planIt = (d: number, a: number) => {
    planFromCalendar(d, a);
    navigate('/plan');
  };

  const free = overlap(avail, day, selected).filter(([a, b]) => b - a >= 1);

  const best: { dd: number; a: number; b: number }[] = [];
  for (let dd = Math.max(TODAY, start); dd < Math.min(start + 7, DAYS_IN_MONTH + 1); dd++) {
    overlap(avail, weekday(dd), selected).forEach(([a, b]) => {
      if (b - a >= 2) best.push({ dd, a, b });
    });
  }
  best.sort((p, q) => q.b - q.a - (p.b - p.a));

  const hours: number[] = [];
  for (let h = H0; h <= H1; h += 2) hours.push(h);

  return (
    <>
      <div className="row" style={{ gap: 4 }}>
        {stripDays.map((dd) => (
          <Chip
            key={dd}
            pressed={dd === date}
            onClick={() => setCalDate(dd)}
            style={{ minHeight: 52, padding: 0, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12, lineHeight: 1.2 }}
          >
            {DAY_NAMES[weekday(dd)]}
            <strong style={{ fontSize: 15 }}>{dd}</strong>
          </Chip>
        ))}
      </div>

      <div className="row" style={{ paddingLeft: 44, gap: 4 }}>
        {lanes.map((k) => (
          <div key={k} style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <Avatar who={k === 'me' ? 'me' : k} size={30} fontSize={k === 'me' ? 12 : undefined} />
          </div>
        ))}
      </div>

      <div className="tl">
        <div className="hours" style={{ height: (H1 - H0) * PX }}>
          {hours.map((h) => (
            <span key={h} style={{ top: y(h) + (h === H0 ? 8 : 0) }}>
              {formatHour(h).replace(':00', '')}
            </span>
          ))}
        </div>
        <div className="lanes" style={{ gridTemplateColumns: `repeat(${lanes.length}, minmax(0, 1fr))` }}>
          {lanes.map((k) => {
            const col = k === 'me' ? myColor : people[k].color;
            return (
              <div key={k} className="lane" style={{ height: (H1 - H0) * PX }}>
                {avail[k][day].map(([a, b]) => (
                  <div
                    key={`f${a}`}
                    className="seg-b"
                    style={{ top: y(a), height: y(b) - y(a), background: col + '26', borderLeft: `3px solid ${col}` }}
                  />
                ))}
                {k === 'me' &&
                  myBlocks[day].map(([label, a, b]) => (
                    <div
                      key={label + a}
                      className="seg-b"
                      style={{ top: y(a), height: y(b) - y(a), background: 'var(--line)', color: 'var(--muted)' }}
                    >
                      {label}
                    </div>
                  ))}
                {k === 'me' &&
                  plans
                    .filter((p) => p.date === date)
                    .map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="seg-b"
                        onClick={() => navigate(`/plan/${p.id}`)}
                        style={{
                          top: y(p.start),
                          height: Math.max(28, y(p.end) - y(p.start)),
                          background: 'var(--plum)',
                          color: 'var(--plum-ink)',
                          border: 0,
                          textAlign: 'left',
                          cursor: 'pointer',
                          zIndex: 2,
                        }}
                      >
                        {p.activity}
                        <br />
                        {formatHour(p.start)}
                      </button>
                    ))}
              </div>
            );
          })}
          {free.map(([a, b]) => (
            <div key={`band${a}`} className="band" style={{ top: y(a), height: y(b) - y(a), zIndex: 3 }}>
              <button
                type="button"
                className="btn small"
                onClick={() => planIt(date, a)}
                style={{ position: 'absolute', right: 6, top: 6, minHeight: 36, padding: '0 12px', fontSize: 13, background: 'var(--free)', color: '#fff' }}
              >
                Everyone free {formatHour(a)}–{formatHour(b)}
              </button>
            </div>
          ))}
        </div>
      </div>

      {selected.length > 0 && (
        <Card stack>
          <h3>Best times this week</h3>
          {best.length ? (
            best.slice(0, 3).map((b) => (
              <button
                key={`${b.dd}-${b.a}`}
                type="button"
                className="row between"
                onClick={() => planIt(b.dd, b.a)}
                style={{ border: 0, background: 'none', cursor: 'pointer', minHeight: 44, padding: 0, textAlign: 'left', width: '100%' }}
              >
                <span>
                  <strong>
                    {DAY_NAMES[weekday(b.dd)]} {b.dd} Oct
                  </strong>{' '}
                  <span className="sub">
                    {formatHour(b.a)}–{formatHour(b.b)}
                  </span>
                </span>
                <Pill tone="free">Plan it</Pill>
              </button>
            ))
          ) : (
            <div className="sub">No 2-hour window where everyone is free. Try removing someone.</div>
          )}
        </Card>
      )}
    </>
  );
}
