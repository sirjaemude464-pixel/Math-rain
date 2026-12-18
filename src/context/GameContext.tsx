import {
  createContext,
  useContext,
  type Dispatch,
  type ReactNode,
} from 'react';
import { useGame } from '../hooks/useGame.ts';
import type { Action, GameState } from '../types.ts';

type Value = { state: GameState; dispatch: Dispatch<Action> };
const Ctx = createContext<Value | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useGame()}>{children}</Ctx.Provider>;
}

export function useGameContext(): Value {
  const value = useContext(Ctx);
  if (!value) throw new Error('GameProvider is missing');
  return value;
}
