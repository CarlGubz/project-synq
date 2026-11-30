import { people, ME_COLOR } from '@/data/seed';
import { initialOf, useAuth } from '@/store/useAuth';
import type { PersonId } from '@/types';

interface AvatarProps {
  /** A person id, or "me" for the current user. */
  who: PersonId | 'me';
  size?: number;
  fontSize?: number;
}

export function Avatar({ who, size, fontSize }: AvatarProps) {
  const me = useAuth((s) => s.user);
  const isMe = who === 'me';
  const p = isMe ? null : people[who];
  const style: React.CSSProperties = {
    background: isMe ? me?.color ?? ME_COLOR : p?.color ?? '#8C8698',
    ...(size ? { width: size, height: size } : {}),
    ...(fontSize ? { fontSize } : {}),
  };
  return (
    <span className="av" style={style} aria-hidden="true">
      {isMe ? (me ? initialOf(me.name) : '?') : p?.init ?? '?'}
    </span>
  );
}

interface AvatarStackProps {
  members: PersonId[];
  includeMe?: boolean;
  limit?: number;
}

export function AvatarStack({ members, includeMe = true, limit }: AvatarStackProps) {
  const list = limit ? members.slice(0, limit) : members;
  return (
    <div className="avs">
      {includeMe && <Avatar who="me" />}
      {list.map((k) => (
        <Avatar key={k} who={k} />
      ))}
    </div>
  );
}
