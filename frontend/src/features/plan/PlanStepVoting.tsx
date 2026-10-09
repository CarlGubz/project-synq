import { venues } from '@/data/seed';
import { Button, Card, Pill } from '@/components/ui';
import { selectCurrentGroup, useStore } from '@/store/useStore';

export function PlanStepVoting() {
  const picks = useStore((s) => s.picks);
  const votes = useStore((s) => s.votes);
  const group = useStore(selectCurrentGroup);
  const confirmVenue = useStore((s) => s.confirmVenue);

  const picked = venues.filter((v) => picks.includes(v.id));
  const total = group.members.length + 1;
  const done = Object.values(votes).reduce((a, b) => a + b, 0);

  return (
    <div className="stack">
      <h1>Voting</h1>
      <p className="sub" style={{ margin: 0 }}>
        {done} of {total} people voted. You can confirm any time.
      </p>
      {picked.map((v) => {
        const n = votes[v.id] || 0;
        return (
          <Card key={v.id} stack style={{ padding: 16 }}>
            <div className="row between">
              <h3>{v.name}</h3>
              <span className="sub">
                {n} vote{n === 1 ? '' : 's'}
              </span>
            </div>
            <div className="bar">
              <span style={{ width: `${(n / total) * 100}%` }} />
            </div>
            {v.deal && <Pill tone="deal" block>{v.deal}</Pill>}
            <Button small variant="ghost" style={{ alignSelf: 'flex-start' }} onClick={() => confirmVenue(v.id)}>
              Confirm this one
            </Button>
          </Card>
        );
      })}
    </div>
  );
}
