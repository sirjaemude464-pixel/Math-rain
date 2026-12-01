import { z } from 'zod';
import {
  MAX_NAME_LENGTH,
  MINES,
  SIZE,
  createState,
  neighbors,
} from './rules.ts';
import type { Cell, GameState } from './types.ts';

export const KEY = 'minesweeper-save';

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const schema = z.object({
  board: z
    .array(
      z.object({
        mine: z.boolean(),
        rev: z.boolean(),
        flag: z.boolean(),
        cnt: z.number().int().min(0).max(8),
      }),
    )
    .length(SIZE * SIZE),
  status: z.enum(['playing', 'won', 'lost']),
  name: z.string().max(MAX_NAME_LENGTH),
});

export function getStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isConsistent(board: Cell[]): boolean {
  return (
    board.filter((c) => c.mine).length === MINES &&
    board.every(
      (c, i) => c.cnt === neighbors(i).filter((n) => board[n].mine).length,
    )
  );
}

function statusMatches(board: Cell[], status: GameState['status']): boolean {
  const lost = board.some((c) => c.mine && c.rev);
  const won = !lost && board.every((c) => c.mine || c.rev);
  const expected = lost ? 'lost' : won ? 'won' : 'playing';
  return status === expected;
}

export function loadState(storage: StorageLike | null): GameState {
  try {
    const raw = storage?.getItem(KEY);
    if (raw === null || raw === undefined) return createState();
    const result = schema.safeParse(JSON.parse(raw));
    if (
      result.success &&
      isConsistent(result.data.board) &&
      statusMatches(result.data.board, result.data.status)
    ) {
      return result.data;
    }
    storage?.removeItem(KEY);
  } catch {
    return createState();
  }
  return createState();
}

export function saveState(
  storage: StorageLike | null,
  state: GameState,
): void {
  try {
    storage?.setItem(KEY, JSON.stringify(state));
  } catch {
    return;
  }
}
