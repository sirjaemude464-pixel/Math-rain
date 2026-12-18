import { createContext, useContext, type ReactNode } from 'react';
import { DEFAULT_SKIN, type Skin } from '../api/skinsApi.ts';
import { useSkins } from '../hooks/useSkins.ts';
import { useSettings } from './SettingsContext.tsx';

type Value = ReturnType<typeof useSkins> & { skin: Skin };

const Ctx = createContext<Value | null>(null);

export function SkinProvider({ children }: { children: ReactNode }) {
  const { skinId } = useSettings();
  const { state, retry } = useSkins('');
  const skin =
    state.status === 'ready'
      ? (state.skins.find((s) => s.id === skinId) ?? DEFAULT_SKIN)
      : DEFAULT_SKIN;
  return <Ctx.Provider value={{ state, retry, skin }}>{children}</Ctx.Provider>;
}

export function useSkinList(): Value {
  const value = useContext(Ctx);
  if (!value) throw new Error('SkinProvider is missing');
  return value;
}

export const useSkin = (): Skin => useSkinList().skin;
