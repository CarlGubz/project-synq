import { filterLabels, kindIcon } from '@/data/seed';
import { Pill } from '@/components/ui';
import type { Venue } from '@/types';

export function VenueIcon({ venue, size = 26 }: { venue: Venue; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={venue.color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: kindIcon[venue.kind] }}
    />
  );
}

interface VenueCardProps {
  venue: Venue;
  selected: boolean;
  onToggle: () => void;
}

const HIGHLIGHT_TAGS = ['playground', 'pram', 'dog', 'quiet'] as const;

export function VenueCard({ venue, selected, onToggle }: VenueCardProps) {
  const tagText = venue.tags
    .filter((t) => (HIGHLIGHT_TAGS as readonly string[]).includes(t))
    .map((t) => filterLabels[t])
    .join(', ');
  return (
    <button type="button" className="venue" aria-pressed={selected} onClick={onToggle}>
      <span className="thumb" style={{ background: venue.color + '22' }}>
        <VenueIcon venue={venue} />
      </span>
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <strong>{venue.name}</strong>
        <span className="sub">
          {venue.cuisine}, {venue.rating} stars, {venue.price}, {venue.mins} min
        </span>
        {tagText && (
          <span className="sub" style={{ color: 'var(--free)', fontWeight: 600 }}>
            {tagText}
          </span>
        )}
        {venue.deal && <Pill tone="deal" block>{venue.deal}</Pill>}
      </span>
      <span aria-hidden="true" style={{ fontWeight: 700, color: 'var(--plum)' }}>
        {selected ? 'Added' : ''}
      </span>
    </button>
  );
}
