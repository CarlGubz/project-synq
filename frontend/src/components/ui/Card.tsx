import type { CSSProperties, ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  stack?: boolean;
  row?: boolean;
  style?: CSSProperties;
  /** Render as a full-width clickable button */
  onClick?: () => void;
}

export function Card({ children, stack, row, style, onClick }: CardProps) {
  const cls = ['card', stack ? 'stack' : '', row ? 'row' : '', onClick ? 'card-btn' : ''].filter(Boolean).join(' ');
  if (onClick) {
    return (
      <button type="button" className={cls} style={style} onClick={onClick}>
        {children}
      </button>
    );
  }
  return (
    <div className={cls} style={style}>
      {children}
    </div>
  );
}
