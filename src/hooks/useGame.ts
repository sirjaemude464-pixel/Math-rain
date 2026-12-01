import { useEffect, useReducer } from 'react';
import { gameReducer } from '../reducer.ts';
import { getStorage, loadState, saveState } from '../storage.ts';
import type { GameState } from '../types.ts';

const initGame = (): GameState => loadState(getStorage());

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, undefined, initGame);

  useEffect(() => {
    saveState(getStorage(), state);
  }, [state]);

  return { state, dispatch };
}
