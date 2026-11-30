import { useNavigate } from 'react-router-dom';
import { quickActs } from '@/data/seed';
import { Avatar, AvatarStack, Button, Card, ChevronRight, Chip, Pill } from '@/components/ui';
import { ThemeButton } from '@/components/layout/ThemeButton';
import { useAuth } from '@/store/useAuth';
import { useStore } from '@/store/useStore';
import type { PlanPhase } from '@/types';

const today = new Date().toLocaleDateString('en-PH', { weekday: 'long', day: 'numeric', month: 'long' });

const phaseLabel: Record<PlanPhase, string> = { before: 'Coming up', live: 'Happening now', memory: 'Memory' };

export function HomePage() {
  const navigate = useNavigate();
  const plans = useStore((s) => s.plans);
  const albums = useStore((s) => s.albums);
  const confirmed = useStore((s) => s.confirmed);
  const user = useAuth((s) => s.user);
  const { startQuick, setPlanStep } = useStore.getState();

  const makePlan = () => {
    setPlanStep(1);
    navigate('/plan');
  };

  return (
    <div className="stack">
      <div className="row between">
        <div>
          <div className="sub">{today}</div>
          <h1>Hi, {user?.name}</h1>
        </div>
        <div className="row">
          <ThemeButton />
          <Button small variant="ghost" onClick={() => useAuth.getState().logout()}>
            Log out
          </Button>
        </div>
      </div>

      {plans.map((pl) => {
        const photoCount = albums.find((a) => a.id === pl.albumId)?.photos.length ?? 0;
        return (
          <Card key={pl.id} row onClick={() => navigate(`/plan/${pl.id}`)}>
            <div style={{ flex: 1 }}>
              <Pill tone={pl.phase === 'memory' ? 'deal' : 'free'}>{phaseLabel[pl.phase]}</Pill>
              <h3 style={{ marginTop: 8 }}>
                {pl.activity}, {pl.place}
              </h3>
              <div className="sub">
                {pl.time}, {pl.comments.length} comments, {photoCount} photos
              </div>
            </div>
            <ChevronRight />
          </Card>
        );
      })}

      <Card row onClick={() => navigate('/deals')}>
        <Pill tone="deal">Deals</Pill>
        <div style={{ flex: 1 }} className="sub">
          4 family deals near you this week
        </div>
      </Card>

      <Card stack>
        <h3>Quick plan</h3>
        <div className="chips" style={{ gap: 6 }}>
          {quickActs.slice(0, 5).map((a) => (
            <Chip
              key={a}
              compact
              style={{ minHeight: 40, padding: '0 14px' }}
              onClick={() => {
                startQuick(a);
                navigate('/plan');
              }}
            >
              {a}?
            </Chip>
          ))}
        </div>
      </Card>

      {confirmed && (
        <Card stack>
          <Pill tone="free" block>Confirmed</Pill>
          <h2>{confirmed.venue.name}, Saturday 3 PM</h2>
          <div className="sub">
            You, Natalie and Hasley{confirmed.venue.deal ? ` — your deal: ${confirmed.venue.deal}` : ''}
          </div>
          <Button variant="ghost" onClick={() => navigate('/map')}>
            Share location during this plan
          </Button>
          <Button variant="ghost" onClick={() => navigate(`/plan/${confirmed.planId}`)}>
            Open the plan: comments and photos
          </Button>
        </Card>
      )}

      <Card stack>
        <Pill tone="free" block>Everyone free</Pill>
        <h2>Saturday looks good</h2>
        <p className="sub" style={{ margin: 0, fontSize: 15 }}>
          You, Natalie and Hasley are all free from 3 to 6 PM.
        </p>
        <AvatarStack members={['natalie', 'hasley']} />
        <Button onClick={makePlan}>
          {confirmed ? 'Make another plan' : 'Make a plan'}
        </Button>
      </Card>

      <Card row onClick={() => navigate('/map')}>
        <Avatar who="natalie" size={44} />
        <div style={{ flex: 1 }}>
          <h3>Natalie is nearby</h3>
          <div className="sub">Within 1 km of you — you both chose to share</div>
        </div>
      </Card>

      <Card row>
        <Avatar who="damon" size={44} />
        <div style={{ flex: 1 }}>
          <h3>Damon’s home in 4 days</h3>
          <div className="sub">From his roster: 6 days off, 2 evenings still open</div>
        </div>
      </Card>

      <p className="sub" style={{ textAlign: 'center', margin: '4px 0 0' }}>
        Prototype with sample people, places and deals.
      </p>
    </div>
  );
}
