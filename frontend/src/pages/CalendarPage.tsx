import { calendarPeople, people, ME_COLOR } from '@/data/seed';
import { useAuth } from '@/store/useAuth';
import { Chip, Segmented } from '@/components/ui';
import { DayView } from '@/features/calendar/DayView';
import { MonthView } from '@/features/calendar/MonthView';
import { MONTH_LABEL } from '@/lib/time';
import { useStore } from '@/store/useStore';
import type { CalMode } from '@/types';

const modeOptions: { value: CalMode; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'month', label: 'Month' },
];

export function CalendarPage() {
  const myColor = useAuth((s) => s.user?.color) ?? ME_COLOR;
  const calMode = useStore((s) => s.calMode);
  const calSel = useStore((s) => s.calSel);
  const { setCalMode, toggleCalPerson } = useStore.getState();
  const selected = calendarPeople.filter((k) => calSel[k]);

  return (
    <div className="stack">
      <div className="row between">
        <h1>Calendar</h1>
        <span className="sub">{MONTH_LABEL}</span>
      </div>
      <Segmented label="Calendar view" options={modeOptions} value={calMode} onChange={setCalMode} />
      <div className="chips" style={{ gap: 6 }}>
        <span className="pill" style={{ background: myColor, color: '#fff' }}>
          You
        </span>
        {calendarPeople.map((k) => (
          <Chip
            key={k}
            compact
            pressed={!!calSel[k]}
            onClick={() => toggleCalPerson(k)}
            style={calSel[k] ? { background: people[k].color, borderColor: people[k].color, color: '#fff' } : undefined}
          >
            {people[k].name}
          </Chip>
        ))}
      </div>
      <p className="sub" style={{ margin: 0, fontSize: 13 }}>
        You only see when friends are free or busy, never what they’re doing.
      </p>
      {calMode === 'month' ? <MonthView selected={selected} /> : <DayView selected={selected} />}
    </div>
  );
}
