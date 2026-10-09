import { Button } from '@/components/ui';

export function ThemeButton() {
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
  };
  return (
    <Button small variant="ghost" onClick={toggle} aria-label="Switch light or dark">
      Theme
    </Button>
  );
}
