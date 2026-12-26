import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_SKIN, type Skin } from '../api/skinsApi.ts';
import { useSkins } from '../hooks/useSkins.ts';
import { useSettings } from './SettingsContext.tsx';

type Value = ReturnType<typeof useSkins> & {
  skin: Skin;
  skins: Skin[];
  remember: (category: string, skins: Skin[]) => void;
};

const Ctx = createContext<Value | null>(null);

export function SkinProvider({ children }: { children: ReactNode }) {
  const { skinId } = useSettings();
  const { state, retry } = useSkins('');
  const [fresh, setFresh] = useState<Record<string, Skin[]>>({});
  const remember = useCallback(
    (category: string, list: Skin[]) =>
      setFresh((f) => ({ ...f, [category]: list })),
    [],
  );
  const full = state.status === 'ready' ? state.skins : [];
  const skins = [
    ...Object.values(fresh).flat(),
    ...full.filter((s) => !(s.category in fresh)),
  ];
  const skin = skins.find((s) => s.id === skinId) ?? DEFAULT_SKIN;
  return (
    <Ctx.Provider value={{ state, retry, skin, skins, remember }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSkinList(): Value {
  const value = useContext(Ctx);
  if (!value) throw new Error('SkinProvider is missing');
  return value;
}

export const useSkin = (): Skin => useSkinList().skin;
