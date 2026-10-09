import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';

export function Toast() {
  const msg = useStore((s) => s.toastMsg);
  const id = useStore((s) => s.toastId);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!id) return;
    setVisible(true);
    const h = setTimeout(() => setVisible(false), 2400);
    return () => clearTimeout(h);
  }, [id]);

  return (
    <div className={`toast${visible ? ' show' : ''}`} role="status" aria-live="polite">
      {msg}
    </div>
  );
}
