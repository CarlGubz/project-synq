import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'solid' | 'ghost';
  small?: boolean;
}

export function Button({ variant = 'solid', small, className = '', type = 'button', ...rest }: ButtonProps) {
  const cls = ['btn', variant === 'ghost' ? 'ghost' : '', small ? 'small' : '', className].filter(Boolean).join(' ');
  return <button type={type} className={cls} {...rest} />;
}
