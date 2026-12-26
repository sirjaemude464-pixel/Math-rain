import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { z } from 'zod';
import { getStorage } from '../storage.ts';

export const SETTINGS_KEY = 'minesweeper-settings';

const schema = z.object({
  theme: z.enum(['light', 'dark']),
  skinId: z.string(),
});
type Settings = z.infer<typeof schema>;
type Value = Settings & { update: (patch: Partial<Settings>) => void };

const DEFAULTS: Settings = { theme: 'light', skinId: 'default' };
const Ctx = createContext<Value | null>(null);

function load(fallback: Settings = DEFAULTS): Settings {
  try {
    const raw = getStorage()?.getItem(SETTINGS_KEY);
    const result = schema.safeParse(raw ? JSON.parse(raw) : null);
    return result.success ? result.data : fallback;
  } catch {
    return fallback;
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(() => load());

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === SETTINGS_KEY) setSettings((s) => load(s));
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const update = (patch: Partial<Settings>) =>
    setSettings((s) => {
      const next = { ...load(s), ...patch };
      try {
        getStorage()?.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        return next;
      }
      return next;
    });
  return (
    <Ctx.Provider value={{ ...settings, update }}>{children}</Ctx.Provider>
  );
}

export function useSettings(): Value {
  const value = useContext(Ctx);
  if (!value) throw new Error('SettingsProvider is missing');
  return value;
}
