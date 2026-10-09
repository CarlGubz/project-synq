import { useNavigate } from 'react-router-dom';
import { quickActs, quickTimes } from '@/data/seed';
import { Button, Card, Chip, PageHeader, Pill, TextField } from '@/components/ui';
import { DAY_NAMES, formatHour, weekday } from '@/lib/time';
import { selectCurrentGroup, useStore } from '@/store/useStore';

export function QuickComposer() {
  const navigate = useNavigate();
  const groups = useStore((s) => s.groups);
  const planGroup = useStore((s) => s.planGroup);
  const group = useStore(selectCurrentGroup);
  const qa = useStore((s) => s.qa);
  const qt = useStore((s) => s.qt);
  const qplace = useStore((s) => s.qplace);
  const qDate = useStore((s) => s.qDate);
  const qStart = useStore((s) => s.qStart);
  const { setPlanStep, setQa, setQt, setQplace, setPlanGroup, sendQuick } = useStore.getState();

  const picked = qDate !== null && qStart !== null ? `${DAY_NAMES[weekday(qDate)]} ${qDate} Oct, ${formatHour(qStart)}` : null;
  const summary = picked
    ? `${DAY_NAMES[weekday(qDate!)]} ${formatHour(qStart!)}`
    : qt;
  const size = group.members.length + 1;

  return (
    <div className="stack">
      <PageHeader title="Quick plan" onBack={() => setPlanStep(1)} />

      <h2>What?</h2>
      <div className="chips">
        {quickActs.map((a) => (
          <Chip key={a} pressed={qa === a} onClick={() => setQa(a)}>
            {a}
          </Chip>
        ))}
      </div>

      <h2>Who?</h2>
      <div className="chips">
        {groups.map((g) => (
          <Chip key={g.id} pressed={planGroup === g.id} onClick={() => setPlanGroup(g.id)}>
            {g.name}
          </Chip>
        ))}
      </div>
      <Card row style={{ padding: '12px 16px' }}>
        <Pill tone="free">
          {size} of {size} free
        </Pill>
        <span className="sub">3:30 to 6 PM today</span>
      </Card>

      <h2>When?</h2>
      <div className="chips">
        {picked && <Chip pressed>{picked}</Chip>}
        {quickTimes.map((t) => (
          <Chip key={t} pressed={qt === t && !picked} onClick={() => setQt(t)}>
            {t}
          </Chip>
        ))}
      </div>

      <TextField
        id="qplace"
        label="Where? (optional)"
        value={qplace}
        onChange={(e) => setQplace(e.target.value)}
        placeholder="e.g. Scarborough, or my place"
      />

      <Card style={{ padding: '14px 16px' }}>
        <div className="sub">They’ll get:</div>
        <strong>
          {qa}? {summary}
        </strong>
        <div className="sub">Join, Maybe, Can’t, or Other time</div>
      </Card>

      <Button onClick={() => navigate(`/plan/${sendQuick()}`)}>Send to {group.name}</Button>
    </div>
  );
}
