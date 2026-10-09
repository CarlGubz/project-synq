import { Avatar, Card } from '@/components/ui';
import { people } from '@/data/seed';
import { useStore } from '@/store/useStore';

export function MapCanvas() {
  const pos = useStore((s) => s.pos);
  const share = useStore((s) => s.share);
  const paused = useStore((s) => s.paused);
  const sharingWith = useStore((s) => s.sharingWith);
  const precise = useStore((s) => s.precise);

  const hidden = share === 'off' || paused;
  const visible = Object.keys(pos).filter((k) => k !== 'me' && sharingWith[k] && !hidden);

  return (
    <div className="mapwrap" aria-label="Map of people sharing with you">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0" y="0" width="100" height="100" fill="var(--map)" />
        <path d="M0 82 Q30 70 55 90 T100 84 V100 H0Z" fill="var(--water)" />
        <rect x="8" y="48" width="22" height="18" rx="3" fill="var(--park)" />
        <rect x="62" y="10" width="26" height="14" rx="3" fill="var(--park)" />
        <path d="M0 40 H100 M0 64 H100 M38 0 V100 M72 0 V100 M0 18 L100 30" stroke="var(--road)" strokeWidth="3" />
        <path d="M15 0 V100 M88 0 V100 M0 88 H100" stroke="var(--road)" strokeWidth="1.5" />
      </svg>

      {visible.map((k) => {
        const [x, y] = pos[k];
        const exact = precise[k];
        return (
          <div key={k}>
            {!exact && (
              <span
                className="fuzzy"
                style={{ left: `${x}%`, top: `${y}%`, width: 120, height: 120, background: people[k].color }}
              />
            )}
            <div className="pin" style={{ left: `${x}%`, top: `${y}%` }}>
              <Avatar who={k} />
              <small>
                {people[k].name}
                {exact ? '' : ' (area)'}
              </small>
            </div>
          </div>
        );
      })}

      {!hidden && (
        <div className="pin" style={{ left: `${pos.me[0]}%`, top: `${pos.me[1]}%` }}>
          <Avatar who="me" size={40} />
          <small>You</small>
        </div>
      )}

      {hidden && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 30, textAlign: 'center' }}>
          <Card>
            <h3>{paused ? 'Paused for 1 hour' : 'Location is off'}</h3>
            <div className="sub">Nobody can see where you are.</div>
          </Card>
        </div>
      )}
    </div>
  );
}
