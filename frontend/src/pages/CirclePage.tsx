import { Segmented } from '@/components/ui';
import { AddFriendForm } from '@/features/circle/AddFriendForm';
import { AlbumView } from '@/features/circle/AlbumView';
import { FriendsList } from '@/features/circle/FriendsList';
import { GroupDetail } from '@/features/circle/GroupDetail';
import { GroupsList } from '@/features/circle/GroupsList';
import { NewGroupForm } from '@/features/circle/NewGroupForm';
import { useStore } from '@/store/useStore';

const tabOptions = [
  { value: 'groups', label: 'Groups' },
  { value: 'friends', label: 'Friends' },
];

export function CirclePage() {
  const cview = useStore((s) => s.cview);
  const setCview = useStore((s) => s.setCview);

  if (cview === 'newGroup') return <NewGroupForm />;
  if (cview === 'addFriend') return <AddFriendForm />;
  if (cview.startsWith('album:')) return <AlbumView albumId={cview.slice(6)} />;
  if (cview.startsWith('g:')) return <GroupDetail groupId={cview.slice(2)} />;

  return (
    <div className="stack">
      <h1>Your circle</h1>
      <Segmented label="Circle view" options={tabOptions} value={cview === 'friends' ? 'friends' : 'groups'} onChange={setCview} />
      {cview === 'friends' ? <FriendsList /> : <GroupsList />}
    </div>
  );
}
