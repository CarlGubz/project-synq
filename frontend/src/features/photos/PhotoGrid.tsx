import { useEffect, useRef, useState } from 'react';
import type { Photo } from '@/types';

function Lightbox({ photo, onClose }: { photo: Photo; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  return (
    <div
      className="lightbox"
      role="dialog"
      aria-label="Photo"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <img src={photo.src} alt={`Photo by ${photo.by}`} />
      <div style={{ color: '#fff', fontWeight: 600 }}>Added by {photo.by}</div>
      <button ref={closeRef} type="button" className="btn small" style={{ background: '#fff', color: '#1D1A24' }} onClick={onClose}>
        Close
      </button>
    </div>
  );
}

export function PhotoGrid({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<Photo | null>(null);
  if (!photos.length) return null;
  return (
    <>
      <div className="grid3">
        {photos.map((ph, i) => (
          <button key={i} type="button" aria-label={`Photo by ${ph.by}`} onClick={() => setOpen(ph)}>
            <img src={ph.src} alt="" />
          </button>
        ))}
      </div>
      {open && <Lightbox photo={open} onClose={() => setOpen(null)} />}
    </>
  );
}
