import { useNavigate } from 'react-router-dom';
import { activities, occasions, quickActs } from '@/data/seed';
import { AvatarStack, Button, Card, Chip, PageHeader } from '@/components/ui';
import { selectCurrentGroup, useStore } from '@/store/useStore';

export function PlanStepSetup() {
  const navigate = useNavigate();
  const groups = useStore((s) => s.groups);
  const planGroup = useStore((s) => s.planGroup);
  const group = useStore(selectCurrentGroup);
  const occasion = useStore((s) => s.occasion);
  const vibe = useStore((s) => s.vibe);
  const { setPlanGroup, setOccasion, setVibe, setPlanStep, startQuick } = useStore.getState();

  return (
    <div className="stack">
      <PageHeader title="New plan" onBack={() => navigate('/')} />
      <Card stack style={{ padding: 16 }}>
        <h3>Something casual?</h3>
        <div className="sub">No booking or voting. Just send it.</div>
        <div className="chips" style={{ gap: 6 }}>
          {quickActs.slice(0, 5).map((a) => (
            <Chip key={a} compact style={{ minHeight: 40, padding: '0 14px' }} onClick={() => startQuick(a)}>
              {a}
            </Chip>
          ))}
        </div>
      </Card>

      <h2>Or find a place together</h2>
      <h2 style={{ fontSize: 18 }}>Who’s coming?</h2>
      <div className="chips">
        {groups.map((g) => (
          <Chip key={g.id} pressed={planGroup === g.id} onClick={() => setPlanGroup(g.id)}>
            {g.name}
          </Chip>
        ))}
      </div>
      <Card row style={{ padding: '14px 16px' }}>
        <AvatarStack members={group.members} />
        <div style={{ flex: 1 }} className="sub">
          All free Saturday, 3–6 PM
        </div>
      </Card>

      <h2>What kind of day is it?</h2>
      <div className="chips">
        {occasions.map((o) => (
          <Chip key={o.id} pressed={occasion === o.id} onClick={() => setOccasion(o.id)}>
            {o.label}
          </Chip>
        ))}
      </div>

      <h2>What do we feel like?</h2>
      <div className="chips">
        {activities.map((v) => (
          <Chip key={v} pressed={vibe === v} onClick={() => setVibe(v)}>
            {v}
          </Chip>
        ))}
      </div>

      <Button onClick={() => setPlanStep(2)}>Show places</Button>
    </div>
  );
}
