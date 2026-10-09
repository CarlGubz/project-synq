import type { ReactNode } from 'react';
import { ChevronLeft } from './Icons';

interface PageHeaderProps {
  title?: string;
  onBack?: () => void;
  children?: ReactNode;
}

/** Title row with an optional back button. */
export function PageHeader({ title, onBack, children }: PageHeaderProps) {
  return (
    <div className="row">
      {onBack && (
        <button type="button" className="back" onClick={onBack} aria-label="Back">
          <ChevronLeft />
        </button>
      )}
      {title && <h1>{title}</h1>}
      {children}
    </div>
  );
}
