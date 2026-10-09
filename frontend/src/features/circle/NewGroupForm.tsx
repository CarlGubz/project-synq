import { people } from '@/data/seed';
import { Button, Chip, PageHeader, TextField } from '@/components/ui';
import { useStore } from '@/store/useStore';

export function NewGroupForm() {
  const name = useStore((s) => s.draftName);
  const members = useStore((s) => s.draftMembers);
  const { setCview, setDraftName, toggleDraftMember, saveGroup } = useStore.getState();

  return (
    <div className="stack">
      <PageHeader title="New group" onBack={() => setCview('groups')} />
      <TextField id="gname" label="Group name" value={name} onChange={(e) => setDraftName(e.target.value)} placeholder="e.g. Work friends" />
      <h3>Who’s in it?</h3>
      <div className="chips">
        {Object.keys(people).map((k) => (
          <Chip key={k} pressed={members.includes(k)} onClick={() => toggleDraftMember(k)}>
            {people[k].name}
          </Chip>
        ))}
      </div>
      <p className="sub" style={{ margin: 0 }}>
        Members only see each other’s free and busy times, never what you’re doing.
      </p>
      <Button onClick={saveGroup}>Save group</Button>
    </div>
  );
}
