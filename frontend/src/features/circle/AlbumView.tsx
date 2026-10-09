import { Card, LockNote, Toggle } from '@/components/ui';
import { ChevronLeft } from '@/components/ui';
import { AddPhotosButton } from '@/features/photos/AddPhotosButton';
import { PhotoGrid } from '@/features/photos/PhotoGrid';
import { useStore } from '@/store/useStore';

export function AlbumView({ albumId }: { albumId: string }) {
  const album = useStore((s) => s.albums.find((a) => a.id === albumId));
  const group = useStore((s) => s.groups.find((g) => g.id === album?.groupId));
  const { setCview, toggleKeep } = useStore.getState();

  if (!album || !group) return null;
  const n = album.photos.length;

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="back" onClick={() => setCview(`g:${group.id}`)} aria-label="Back">
          <ChevronLeft />
        </button>
        <div>
          <h1 style={{ fontSize: 24 }}>{album.title}</h1>
          <div className="sub">
            {group.name}, {album.date}, {n} photo{n === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      <AddPhotosButton albumId={album.id} label="Add photos" />

      {n ? (
        <PhotoGrid photos={album.photos} />
      ) : (
        <Card stack>
          <h3>No photos yet</h3>
          <div className="sub">Everyone in {group.name} can add photos from this day. They all land here in one place.</div>
        </Card>
      )}

      <Card row>
        <div style={{ flex: 1 }}>
          <h3>Keep this album forever</h3>
          <div className="sub">
            {album.keep
              ? 'Saved for good. Included with Sync+.'
              : `Deletes itself in ${album.daysLeft || 30} days unless someone keeps it.`}
          </div>
        </div>
        <Toggle checked={album.keep} label="Keep album forever" onChange={() => toggleKeep(album.id)} />
      </Card>

      <LockNote>
        Only {group.name} can see this album. Sync removes the location hidden inside each photo before anyone else sees it.
      </LockNote>
    </div>
  );
}
