import type { CSSProperties, ReactNode } from 'react';

interface PillProps {
  tone: 'free' | 'deal';
  children: ReactNode;
  /** Align to the start inside a column stack */
  block?: boolean;
  style?: CSSProperties;
}

export function Pill({ tone, children, block, style }: PillProps) {
  return (
    <span className={`pill ${tone}`} style={{ ...(block ? { alignSelf: 'flex-start' } : {}), ...style }}>
      {children}
    </span>
  );
}
