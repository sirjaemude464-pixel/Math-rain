import { useSettings } from '../context/SettingsContext.tsx';

export function ThemeToggle() {
  const { theme, update } = useSettings();
  return (
    <button
      onClick={() => update({ theme: theme === 'dark' ? 'light' : 'dark' })}
    >
      Theme: {theme}
    </button>
  );
}
