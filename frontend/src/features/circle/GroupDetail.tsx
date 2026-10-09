import { useNavigate } from 'react-router-dom';
import { people } from '@/data/seed';
import { Avatar, AvatarStack, Button, Card, PageHeader, Pill } from '@/components/ui';
import { useStore } from '@/store/useStore';

export function GroupDetail({ groupId }: { groupId: string }) {
  const navigate = useNavigate();
  const group = useStore((s) => s.groups.find((g) => g.id === groupId));
  const albums = useStore((s) => s.albums.filter((a) => a.groupId === groupId));
  const { setCview, setPlanGroup, setPlanStep, removeMember } = useStore.getState();

  if (!group) return null;

  return (
    <div className="stack">
      <PageHeader title={group.name} onBack={() => setCview('groups')} />
      <Card stack>
        <Pill tone="free" block>Next time everyone’s free</Pill>
        <h2>Saturday, 3–6 PM</h2>
        <AvatarStack members={group.members} />
        <Button
          onClick={() => {
            setPlanGroup(group.id);
            setPlanStep(1);
            navigate('/plan');
          }}
        >
          Make a plan with {group.name}
        </Button>
      </Card>

      <h3>Albums</h3>
      {albums.length ? (
        <div className="stack" style={{ gap: 10 }}>
          {albums.map((a) => (
            <Card key={a.id} row onClick={() => setCview(`album:${a.id}`)} style={{ padding: 12 }}>
              {a.photos[0] ? (
                <img src={a.photos[0].src} alt="" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover' }} />
              ) : (
                <span className="thumb" style={{ background: 'var(--line)' }} />
              )}
              <div style={{ flex: 1 }}>
                <strong>{a.title}</strong>
                <div className="sub">
                  {a.date}, {a.photos.length} photos{a.keep ? '' : ', auto-deletes'}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="sub">Albums appear here after each plan.</div>
      )}

      <h3>Members</h3>
      {group.members.map((k) => (
        <Card key={k} row style={{ padding: '12px 16px' }}>
          <Avatar who={k} size={40} />
          <strong style={{ flex: 1 }}>{people[k].name}</strong>
          <Button small variant="ghost" style={{ minHeight: 36 }} onClick={() => removeMember(group.id, k)}>
            Remove
          </Button>
        </Card>
      ))}
    </div>
  );
}
