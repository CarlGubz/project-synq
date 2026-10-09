import { useEffect } from 'react';
import { Button, LockNote } from '@/components/ui';
import { MapCanvas } from '@/features/map/MapCanvas';
import { PingBanner } from '@/features/map/PingBanner';
import { NearbyAlertsCard, ShareModeCard, WhoCanSeeCard } from '@/features/map/SharingSettings';
import { useStore } from '@/store/useStore';

export function MapPage() {
  const share = useStore((s) => s.share);
  const paused = useStore((s) => s.paused);
  const togglePause = useStore((s) => s.togglePause);

  // Simulated live movement; swap for a websocket feed from the backend later.
  useEffect(() => {
    const h = setInterval(() => useStore.getState().movePeople(), 4000);
    return () => clearInterval(h);
  }, []);

  return (
    <div className="stack">
      <PingBanner />
      <div className="row between">
        <h1>Map</h1>
        {share !== 'off' && (
          <Button small variant="ghost" onClick={togglePause}>
            {paused ? 'Resume' : 'Pause 1 hour'}
          </Button>
        )}
      </div>
      <MapCanvas />
      <ShareModeCard />
      <WhoCanSeeCard />
      <NearbyAlertsCard />
      <LockNote>People can only see you if you added each other. Sync never keeps a history of where you’ve been.</LockNote>
    </div>
  );
}
