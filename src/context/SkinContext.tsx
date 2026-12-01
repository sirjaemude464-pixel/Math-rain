import { createContext, useContext, type ReactNode } from 'react';
import { DEFAULT_SKIN, type Skin } from '../api/skinsApi.ts';
import { useSkins } from '../hooks/useSkins.ts';
import { useSettings } from './SettingsContext.tsx';

const Ctx = createContext<Skin>(DEFAULT_SKIN);

export function SkinProvider({ children }: { children: ReactNode }) {
  const { skinId } = useSettings();
  const { state } = useSkins('');
  const skin =
    state.status === 'ready'
      ? (state.skins.find((s) => s.id === skinId) ?? DEFAULT_SKIN)
      : DEFAULT_SKIN;
  return <Ctx.Provider value={skin}>{children}</Ctx.Provider>;
}

export const useSkin = (): Skin => useContext(Ctx);
