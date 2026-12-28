import { IconMoon, IconSun } from '@tabler/icons-react';

export default function ThemeToggle({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button
      className="themeToggle"
      type="button"
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      {dark ? <IconSun /> : <IconMoon />}
    </button>
  );
}
