import { useNavigate } from 'react-router-dom';
import { venues } from '@/data/seed';
import { Button, Card, Pill } from '@/components/ui';
import { VenueIcon } from '@/features/venues/VenueCard';
import { useStore } from '@/store/useStore';

export function DealsPage() {
  const navigate = useNavigate();
  const startDealPlan = useStore((s) => s.startDealPlan);
  const list = venues.filter((v) => v.deal);

  return (
    <div className="stack">
      <h1>Deals near you</h1>
      <p className="sub" style={{ margin: 0 }}>
        Only for places your group would actually like. Deals never change the order of your plan suggestions.
      </p>
      {list.map((v) => (
        <Card key={v.id} stack style={{ padding: 16 }}>
          <div className="row">
            <span className="thumb" style={{ background: v.color + '22', width: 48, height: 48 }}>
              <VenueIcon venue={v} size={22} />
            </span>
            <div style={{ flex: 1 }}>
              <strong>{v.name}</strong>
              <div className="sub">
                {v.cuisine}, {v.mins} min
              </div>
            </div>
          </div>
          <Pill tone="deal" block>{v.deal}</Pill>
          <Button
            small
            style={{ alignSelf: 'flex-start' }}
            onClick={() => {
              startDealPlan(v.id);
              navigate('/plan');
            }}
          >
            Plan with friends here
          </Button>
        </Card>
      ))}
    </div>
  );
}
