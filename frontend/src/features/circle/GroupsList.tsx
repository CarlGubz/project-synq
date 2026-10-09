import { AvatarStack, Button, Card } from '@/components/ui';
import { useStore } from '@/store/useStore';

export function GroupsList() {
  const groups = useStore((s) => s.groups);
  const setCview = useStore((s) => s.setCview);
  return (
    <>
      <Button onClick={() => setCview('newGroup')}>Create a group</Button>
      {groups.map((g) => (
        <Card key={g.id} row onClick={() => setCview(`g:${g.id}`)}>
          <div style={{ flex: 1 }}>
            <h3>{g.name}</h3>
            <div className="sub">{g.members.length} people</div>
          </div>
          <AvatarStack members={g.members} includeMe={false} limit={3} />
        </Card>
      ))}
    </>
  );
}
