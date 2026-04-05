
import React from 'react';
import { LevelData, Orientation } from '../types';

interface CrosswordBoardProps {
  levelData: LevelData;
  userInputs: string[][];
  onCellClick: (x: number, y: number) => void;
  onInputChange: (x: number, y: number, value: string) => void;
  selectedCell: { x: number, y: number } | null;
  solvedWordIds: string[];
}

const CrosswordBoard: React.FC<CrosswordBoardProps> = ({
  levelData,
  userInputs,
  onCellClick,
  onInputChange,
  selectedCell,
  solvedWordIds
}) => {
  const { gridSize, words } = levelData;

  // Build the underlying structure
  const grid = Array.from({ length: gridSize }, () => Array(gridSize).fill(null));
  
  // Track starting positions for labels
  const startLabels: Map<string, number> = new Map();
  let labelCounter = 1;

  words.forEach((w) => {
    // Fix: Check if required crossword properties are present before processing
    if (w.x === undefined || w.y === undefined || w.orientation === undefined) return;

    const key = `${w.x},${w.y}`;
    if (!startLabels.has(key)) {
      startLabels.set(key, labelCounter++);
    }
    for (let i = 0; i < w.word.length; i++) {
      // Fix: These properties now exist on WordData in types.ts
      const cx = w.orientation === Orientation.ACROSS ? w.x + i : w.x;
      const cy = w.orientation === Orientation.DOWN ? w.y + i : w.y;
      
      // Safety check for grid bounds
      if (cy < gridSize && cx < gridSize) {
        grid[cy][cx] = w.word[i];
      }
    }
  });

  return (
    <div 
      className="grid gap-px bg-[#d2b48c] border-2 border-[#8b4513] shadow-2xl rounded p-1 overflow-auto max-w-[90vw] lg:max-w-full"
      style={{
        gridTemplateColumns: `repeat(${gridSize}, minmax(28px, 32px))`,
        gridTemplateRows: `repeat(${gridSize}, minmax(28px, 32px))`,
        width: 'fit-content'
      }}
    >
      {grid.map((row, y) => 
        row.map((letter, x) => {
          const isActive = letter !== null;
          const displayChar = userInputs[y][x];
          const isSolved = displayChar !== '';
          const label = startLabels.get(`${x},${y}`);

          return (
            <div
              key={`${x}-${y}`}
              className={`
                relative aspect-square flex items-center justify-center text-sm md:text-base font-black select-none
                ${isActive ? (isSolved ? 'bg-white text-[#5c4033] animate-in zoom-in-50 duration-500' : 'bg-[#e6ccb2] text-transparent') : 'bg-[#4a3728] border-none'}
                ${isActive ? 'border border-[#d2b48c]' : ''}
                transition-all duration-300
              `}
              onClick={() => onCellClick(x, y)}
            >
              {isActive && label && (
                <span className="absolute top-0.5 left-0.5 text-[8px] text-[#8b4513] font-bold leading-none pointer-events-none">
                  {label}
                </span>
              )}
              {isSolved ? letter : ''}
              
              {/* Decorative faint grid lines for empty boxes */}
              {isActive && !isSolved && (
                <div className="absolute inset-0 opacity-10 flex items-center justify-center">
                  <div className="w-1/2 h-1/2 border border-[#8b4513] rounded-sm"></div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default CrosswordBoard;