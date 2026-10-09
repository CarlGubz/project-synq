import type { InputHTMLAttributes } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  /** Visually hide the label but keep it for screen readers */
  hideLabel?: boolean;
  round?: boolean;
}

export function TextField({ label, hideLabel, round, id, className = '', ...rest }: TextFieldProps) {
  return (
    <>
      {label && (
        <label htmlFor={id} className={hideLabel ? 'sub sr-only' : undefined} style={hideLabel ? undefined : { fontWeight: 600 }}>
          {label}
        </label>
      )}
      <input id={id} className={['text-input', round ? 'round' : '', className].filter(Boolean).join(' ')} {...rest} />
    </>
  );
}
