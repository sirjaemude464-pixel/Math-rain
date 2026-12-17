import type { MouseEvent } from 'react';
import type { Skin } from '../api/skinsApi.ts';
import { useSkin } from '../context/SkinContext.tsx';
import { SIZE } from '../rules.ts';
import type { Cell } from '../types.ts';

interface CellViewProps {
  cell: Cell;
  index: number;
  onReveal: (index: number) => void;
  onFlag: (index: number) => void;
}

function getLabel(cell: Cell, skin: Skin): string {
  if (cell.rev)
    return cell.mine ? skin.mine : cell.cnt > 0 ? String(cell.cnt) : '';
  return cell.flag ? skin.flag : '';
}

function getClassName(cell: Cell): string {
  if (!cell.rev) return 'cell';
  return cell.mine ? 'cell revealed mine' : 'cell revealed';
}

export function CellView({ cell, index, onReveal, onFlag }: CellViewProps) {
  const skin = useSkin();
  const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    onFlag(index);
  };

  return (
    <div
      role="button"
      aria-label={`Cell ${Math.floor(index / SIZE) + 1} ${(index % SIZE) + 1}`}
      className={getClassName(cell)}
      onClick={() => onReveal(index)}
      onContextMenu={handleContextMenu}
    >
      {getLabel(cell, skin)}
    </div>
  );
}
