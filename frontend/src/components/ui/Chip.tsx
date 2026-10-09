import type { ButtonHTMLAttributes } from 'react';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  pressed?: boolean;
  compact?: boolean;
}

export function Chip({ pressed, compact, className = '', type = 'button', ...rest }: ChipProps) {
  return (
    <button
      type={type}
      className={['chip', compact ? 'compact' : '', className].filter(Boolean).join(' ')}
      aria-pressed={pressed}
      {...rest}
    />
  );
}
