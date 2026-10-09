import type { CSSProperties, ReactNode } from 'react';
import { LockIcon } from './Icons';

export function LockNote({ children }: { children: ReactNode }) {
  return (
    <div className="lock">
      <LockIcon />
      <span>{children}</span>
    </div>
  );
}

export function Notice({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="lock" style={style}>
      {children}
    </div>
  );
}
