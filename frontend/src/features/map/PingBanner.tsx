import { useEffect, useState } from 'react';
import { Avatar, Button } from '@/components/ui';
import { useStore } from '@/store/useStore';

/** Simulated "friend is nearby" push banner shown a moment after opening the map. */
export function PingBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (useStore.getState().pingShown) return;
    const h = setTimeout(() => {
      const s = useStore.getState();
      if (!s.nearby || s.share === 'off' || s.paused || !s.sharingWith.natalie) return;
      s.markPingShown();
      setShow(true);
    }, 2500);
    return () => clearTimeout(h);
  }, []);

  const sayHi = () => {
    setShow(false);
    useStore.getState().toast('Sent: “I’m close by, coffee?”');
  };

  return (
    <div className={`ping${show ? ' show' : ''}`} role="alert" aria-live="assertive">
      <div className="row">
        <Avatar who="natalie" size={44} />
        <div style={{ flex: 1 }}>
          <strong>Natalie is nearby</strong>
          <div className="sub">About 800 m away. Free for the next hour.</div>
        </div>
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <Button small style={{ flex: 1 }} onClick={sayHi}>
          Say hi
        </Button>
        <Button small variant="ghost" style={{ flex: 1 }} onClick={() => setShow(false)}>
          Not now
        </Button>
      </div>
    </div>
  );
}
