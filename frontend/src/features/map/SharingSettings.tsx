import { people } from '@/data/seed';
import { Avatar, Button, Card, Chip, Segmented, Toggle } from '@/components/ui';
import { useStore } from '@/store/useStore';
import type { ShareMode } from '@/types';

const shareOptions: { value: ShareMode; label: string }[] = [
  { value: 'off', label: 'Never' },
  { value: 'plans', label: 'During plans' },
  { value: 'always', label: 'Always' },
];

const shareHelp: Record<ShareMode, string> = {
  off: 'Your location is never shared.',
  plans: 'Shared only from 1 hour before a plan until it ends, then it switches off by itself.',
  always: 'Shared all the time, but only with the people switched on below.',
};

export function ShareModeCard() {
  const share = useStore((s) => s.share);
  const setShare = useStore((s) => s.setShare);
  return (
    <Card stack>
      <h3>When can people see me?</h3>
      <Segmented label="Location sharing" options={shareOptions} value={share} onChange={setShare} />
      <div className="sub">{shareHelp[share]}</div>
    </Card>
  );
}

export function WhoCanSeeCard() {
  const groups = useStore((s) => s.groups);
  const sharingWith = useStore((s) => s.sharingWith);
  const precise = useStore((s) => s.precise);
  const { toggleShareGroup, toggleSharingWith, togglePrecise } = useStore.getState();

  return (
    <Card stack>
      <h3>Who can see me</h3>
      <div className="chips">
        {groups.map((g) => (
          <Chip key={g.id} pressed={g.members.every((k) => sharingWith[k])} onClick={() => toggleShareGroup(g.id)}>
            {g.name}
          </Chip>
        ))}
      </div>
      <div className="sub">Tap a group to share with everyone in it, or switch people on one by one.</div>
      {Object.keys(people).map((k) => (
        <div key={k} className="row">
          <Avatar who={k} />
          <div style={{ flex: 1 }}>
            <strong>{people[k].name}</strong>
            <div className="sub">{sharingWith[k] ? (precise[k] ? 'Exact spot' : 'Suburb only') : 'Can’t see you'}</div>
          </div>
          {sharingWith[k] && (
            <Button small variant="ghost" style={{ minHeight: 36, padding: '0 12px' }} onClick={() => togglePrecise(k)}>
              {precise[k] ? 'Make vague' : 'Make exact'}
            </Button>
          )}
          <Toggle checked={sharingWith[k]} label={`Share with ${people[k].name}`} onChange={() => toggleSharingWith(k)} />
        </div>
      ))}
    </Card>
  );
}

export function NearbyAlertsCard() {
  const nearby = useStore((s) => s.nearby);
  const toggleNearby = useStore((s) => s.toggleNearby);
  return (
    <Card row>
      <div style={{ flex: 1 }}>
        <h3>Nearby alerts</h3>
        <div className="sub">
          Get a ping when someone who shares with you is within 1 km. Works only if you both added each other.
        </div>
      </div>
      <Toggle checked={nearby} label="Nearby alerts" onChange={toggleNearby} />
    </Card>
  );
}
