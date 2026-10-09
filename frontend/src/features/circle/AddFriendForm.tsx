import { useState } from 'react';
import { Button, PageHeader, TextField } from '@/components/ui';
import { useStore } from '@/store/useStore';

export function AddFriendForm() {
  const { setCview, sendInvite, toast } = useStore.getState();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');

  return (
    <div className="stack">
      <PageHeader title="Add a friend" onBack={() => setCview('groups')} />
      <p className="sub" style={{ margin: 0 }}>
        They’ll get a private invite. Nobody can find you by searching.
      </p>
      <TextField id="fname" label="Their name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Jamie" />
      <TextField id="fcontact" label="Phone or email" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="0400 000 000" />
      <Button onClick={() => sendInvite(name)}>Send invite</Button>
      <Button variant="ghost" onClick={() => toast('Invite link copied')}>
        Or copy an invite link
      </Button>
    </div>
  );
}
