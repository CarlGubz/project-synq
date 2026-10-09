import { useMemo } from 'react';
import { filterLabels, venues } from '@/data/seed';
import { Button, Card, Chip, PageHeader, Segmented } from '@/components/ui';
import { VenueCard } from '@/features/venues/VenueCard';
import { selectCurrentGroup, useStore } from '@/store/useStore';
import type { FilterKey, SortKey, Venue } from '@/types';

const filterKeys = Object.keys(filterLabels) as FilterKey[];

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'rating', label: 'Top rated' },
  { value: 'deals', label: 'Deals now' },
  { value: 'near', label: 'Closest' },
];

export function PlanStepVenues() {
  const vibe = useStore((s) => s.vibe);
  const filters = useStore((s) => s.filters);
  const sort = useStore((s) => s.sort);
  const picks = useStore((s) => s.picks);
  const group = useStore(selectCurrentGroup);
  const { setPlanStep, setSort, toggleFilter, togglePick, sendVote, setVibe } = useStore.getState();

  const matches = (v: Venue) =>
    filters.every((f) => (f === 'cheap' ? v.price === 'Free' || v.price === '$' : v.tags.includes(f)));

  const list = useMemo(() => {
    const l = venues.filter((v) => vibe === 'Surprise me' || v.kind === vibe).filter(matches);
    if (sort === 'rating') l.sort((x, y) => y.rating - x.rating);
    if (sort === 'deals') l.sort((x, y) => Number(!!y.deal) - Number(!!x.deal) || y.rating - x.rating);
    if (sort === 'near') l.sort((x, y) => x.mins - y.mins);
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vibe, filters, sort]);

  const alternatives = venues.filter(matches).filter((v) => v.kind !== vibe);
  const altKinds = [...new Set(alternatives.map((v) => v.kind))];

  return (
    <div className="stack">
      <PageHeader title={vibe === 'Surprise me' ? 'Ideas for you' : vibe} onBack={() => setPlanStep(1)} />
      <Segmented label="Sort places" options={sortOptions} value={sort} onChange={setSort} />
      <div className="chips" style={{ gap: 6 }}>
        {filterKeys.map((f) => (
          <Chip key={f} compact pressed={filters.includes(f)} onClick={() => toggleFilter(f)}>
            {filterLabels[f]}
          </Chip>
        ))}
      </div>

      {!list.length && (
        <Card stack>
          <h3>No {vibe === 'Surprise me' ? 'places' : vibe.toLowerCase() + ' spots'} match all of that nearby</h3>
          {altKinds.length ? (
            <>
              <div className="sub">
                {alternatives.length} {alternatives.length === 1 ? 'place fits' : 'places fit'} if you try{' '}
                {altKinds.join(' or ').toLowerCase()} instead.
              </div>
              <div className="chips">
                {altKinds.map((k) => (
                  <Chip key={k} onClick={() => setVibe(k)}>
                    Try {k.toLowerCase()}
                  </Chip>
                ))}
              </div>
            </>
          ) : (
            <div className="sub">Remove a filter to see more.</div>
          )}
        </Card>
      )}

      {list.map((v) => (
        <VenueCard key={v.id} venue={v} selected={picks.includes(v.id)} onToggle={() => togglePick(v.id)} />
      ))}

      <p className="sub" style={{ margin: 0 }}>
        Tap up to 3 for {group.name} to vote on.
      </p>
      <Button disabled={!picks.length} onClick={sendVote}>
        Send vote to {group.name} ({picks.length})
      </Button>
    </div>
  );
}
