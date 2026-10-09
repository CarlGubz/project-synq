import { people } from '@/data/seed';
import { Avatar, Button, Card } from '@/components/ui';
import { useStore } from '@/store/useStore';

export function FriendsList() {
  const groups = useStore((s) => s.groups);
  const pending = useStore((s) => s.pendingInvites);
  const setCview = useStore((s) => s.setCview);

  return (
    <>
      <Button onClick={() => setCview('addFriend')}>Add a friend</Button>
      {pending.map((n, i) => (
        <Card key={`${n}-${i}`} row>
          <span className="av" style={{ background: '#8C8698', width: 44, height: 44 }}>
            {(n[0] || '?').toUpperCase()}
          </span>
          <div style={{ flex: 1 }}>
            <strong>{n}</strong>
            <div className="sub">Invite sent, waiting for them to join</div>
          </div>
        </Card>
      ))}
      {Object.keys(people).map((k) => (
        <Card key={k} row>
          <Avatar who={k} size={44} />
          <div style={{ flex: 1 }}>
            <strong>{people[k].name}</strong>
            <div className="sub">
              {groups.filter((g) => g.members.includes(k)).map((g) => g.name).join(', ') || 'Not in a group yet'}
            </div>
          </div>
        </Card>
      ))}
    </>
  );
}
