import type { CSSProperties, ReactNode } from 'react';

interface IconProps {
  size?: number;
  strokeWidth?: number;
  style?: CSSProperties;
  color?: string;
  children: ReactNode;
  round?: boolean;
}

export function Icon({ size = 22, strokeWidth = 2, style, color = 'currentColor', children, round }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap={round ? 'round' : undefined}
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const ChevronRight = () => (
  <Icon size={20} round>
    <path d="M9 6l6 6-6 6" />
  </Icon>
);

export const ChevronLeft = () => (
  <Icon round>
    <path d="M15 6l-6 6 6 6" />
  </Icon>
);

export const LockIcon = () => (
  <Icon size={20} style={{ flexShrink: 0 }}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Icon>
);

export const HomeIcon = () => (
  <Icon>
    <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  </Icon>
);

export const MapIcon = () => (
  <Icon>
    <path d="M12 21s-7-6.3-7-11a7 7 0 0 1 14 0c0 4.7-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);

export const PlusIcon = () => (
  <Icon size={26} strokeWidth={2.6} round>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

export const CalendarIcon = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Icon>
);

export const CircleIcon = () => (
  <Icon>
    <circle cx="9" cy="8" r="3.5" />
    <circle cx="17" cy="9" r="2.5" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5" />
  </Icon>
);
