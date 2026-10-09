interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  label: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return <button type="button" className="toggle" role="switch" aria-checked={checked} aria-label={label} onClick={onChange} />;
}
