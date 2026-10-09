import { useNavigate } from 'react-router-dom';
import { AvatarStack, Button, Card, Notice, Pill } from '@/components/ui';
import { selectCurrentGroup, useStore } from '@/store/useStore';

export function PlanStepConfirmed() {
  const navigate = useNavigate();
  const confirmed = useStore((s) => s.confirmed);
  const group = useStore(selectCurrentGroup);
  const resetPlanFlow = useStore((s) => s.resetPlanFlow);

  if (!confirmed) return null;
  const { venue, planId } = confirmed;

  return (
    <div className="stack">
      <Pill tone="free" block>Plan confirmed</Pill>
      <h1>{venue.name}</h1>
      <Card stack>
        <div className="sub">Saturday, 3:00 PM • {venue.mins} min away</div>
        {venue.deal && (
          <Notice style={{ background: 'var(--deal-soft)', color: 'var(--deal)' }}>
            <span>
              <strong>Deal locked in:</strong> {venue.deal}. Show this screen when you order.
            </span>
          </Notice>
        )}
        <div className="row">
          <AvatarStack members={group.members} />
          <span className="sub">Added to everyone’s calendar</span>
        </div>
      </Card>
      <Button onClick={() => navigate('/map')}>Share location during this plan</Button>
      <Button variant="ghost" onClick={() => navigate(`/plan/${planId}`)}>
        Open the plan: comments and photos
      </Button>
      <Button variant="ghost" onClick={resetPlanFlow}>
        Start a new plan
      </Button>
    </div>
  );
}
