import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { people } from '@/data/seed';
import { Avatar, Button, Card, Chip, PageHeader, Pill, Segmented } from '@/components/ui';
import { AddPhotosButton } from '@/features/photos/AddPhotosButton';
import { PhotoGrid } from '@/features/photos/PhotoGrid';
import { useStore } from '@/store/useStore';
import type { PlanPhase } from '@/types';

const phaseLabel: Record<PlanPhase, string> = { before: 'Coming up', live: 'Happening now', memory: 'Memory' };
const phaseOptions: { value: PlanPhase; label: string }[] = [
  { value: 'before', label: 'Before' },
  { value: 'live', label: 'During' },
  { value: 'memory', label: 'After' },
];
const quickReplies = ['Running 10 mins late', 'Leaving now', 'We’re by the playground', 'Where are you?'];

const nameOf = (k: string) => people[k]?.name ?? k;

export function PlanSpace({ planId }: { planId: string }) {
  const navigate = useNavigate();
  const plan = useStore((s) => s.plans.find((p) => p.id === planId));
  const group = useStore((s) => s.groups.find((g) => g.id === plan?.groupId));
  const album = useStore((s) => s.albums.find((a) => a.id === plan?.albumId));
  const { setPhase, addComment, planAgain } = useStore.getState();
  const [draft, setDraft] = useState('');

  if (!plan || !group || !album) {
    return (
      <div className="stack">
        <PageHeader title="Plan not found" onBack={() => navigate('/')} />
      </div>
    );
  }

  const send = () => {
    const v = draft.trim();
    if (!v) return;
    addComment(plan.id, v);
    setDraft('');
  };

  const addLabel =
    plan.phase === 'before'
      ? 'Add a photo (e.g. picnic stuff)'
      : plan.phase === 'live'
        ? 'Take or add photos'
        : 'Add your photos from today';

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="back" onClick={() => navigate('/')} aria-label="Back">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <div style={{ flex: 1 }}>
          <Pill tone={plan.phase === 'memory' ? 'deal' : 'free'}>{phaseLabel[plan.phase]}</Pill>
        </div>
      </div>

      <div>
        <h1>
          {plan.activity}, {plan.place}
        </h1>
        <div className="sub" style={{ marginTop: 4 }}>
          {plan.time} with {group.name}
        </div>
      </div>

      <Segmented label="Demo: switch plan stage" options={phaseOptions} value={plan.phase} onChange={(p) => setPhase(plan.id, p)} />
      <p className="sub" style={{ margin: '-6px 0 0', fontSize: 12, textAlign: 'center' }}>
        Demo switch: see how the same plan changes before, during and after.
      </p>

      {plan.phase !== 'memory' ? (
        <Card stack style={{ padding: 16 }}>
          <div className="row between">
            <strong>Who’s coming</strong>
            <span className="sub">Sample forecast: 24°, light wind</span>
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <Pill tone="free">You: Join</Pill>
            {group.members.map((k) => (
              <Pill key={k} tone={plan.joins[k] === 'Join' ? 'free' : 'deal'}>
                {nameOf(k)}: {plan.joins[k] || 'Waiting'}
              </Pill>
            ))}
          </div>
          {plan.phase === 'before' && <div className="sub">Guests answer from a link. No app needed.</div>}
        </Card>
      ) : (
        <Card stack style={{ padding: 16 }}>
          <h3>
            {album.photos.length} photos from {group.members.length + 1} people
          </h3>
          <div className="sub">Anyone in {group.name} can still add photos for 7 days.</div>
          <Button onClick={() => planAgain(plan.id)}>Plan again: {group.name} free Sunday 11 Oct, 10 AM</Button>
        </Card>
      )}

      <div className="row between">
        <h2>Photos</h2>
        <span className="sub">{album.photos.length}</span>
      </div>
      <AddPhotosButton albumId={album.id} label={addLabel} />
      <PhotoGrid photos={album.photos} />

      <h2>Chat for this plan</h2>
      {plan.phase === 'live' && (
        <div className="chips" style={{ gap: 6 }}>
          {quickReplies.map((q) => (
            <Chip key={q} compact onClick={() => addComment(plan.id, q)}>
              {q}
            </Chip>
          ))}
        </div>
      )}
      <div className="stack" style={{ gap: 10 }}>
        {plan.comments.length ? (
          plan.comments.map((c, i) => (
            <div key={i} className="row" style={{ alignItems: 'flex-start' }}>
              <Avatar who={c.by} size={32} fontSize={c.by === 'me' ? 12 : undefined} />
              <div className="card" style={{ padding: '10px 14px', flex: 1, borderRadius: 16, boxShadow: 'none' }}>
                <div className="sub" style={{ fontSize: 12 }}>
                  {c.by === 'me' ? 'You' : nameOf(c.by)}, {c.t}
                </div>
                <div>{c.text}</div>
              </div>
            </div>
          ))
        ) : (
          <div className="sub">No comments yet.</div>
        )}
      </div>
      <div className="row">
        <label htmlFor="cmt" className="sub sr-only">
          Comment
        </label>
        <input
          id="cmt"
          className="text-input round"
          placeholder="Write a comment"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <Button small onClick={send}>
          Send
        </Button>
      </div>
    </div>
  );
}
