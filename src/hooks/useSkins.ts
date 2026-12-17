import { useEffect, useState } from 'react';
import { fetchSkins, type Skin } from '../api/skinsApi.ts';

export type SkinsState =
  | { status: 'loading' | 'error' | 'empty' }
  | { status: 'ready'; skins: Skin[] };

export function useSkins(category: string, enabled = true) {
  const [state, setState] = useState<SkinsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetchSkins(category, controller.signal)
      .then((skins) => {
        if (!controller.signal.aborted)
          setState(
            skins.length ? { status: 'ready', skins } : { status: 'empty' },
          );
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' });
      });
    return () => controller.abort();
  }, [category, enabled, attempt]);

  return { state, retry: () => setAttempt((n) => n + 1) };
}
