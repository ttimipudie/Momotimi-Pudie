
import React, { useState, useEffect, useRef } from 'react';

interface WordSearchGridProps {
  grid: string[][];
  onWordSelected: (word: string) => void;
  foundWords: { start: {x: number, y: number}, end: {x: number, y: number}, color: string }[];
  activeHintPos: {x: number, y: number} | null;
}

const WordSearchGrid: React.FC<WordSearchGridProps> = ({ grid, onWordSelected, foundWords, activeHintPos }) => {
  const [isSelecting, setIsSelecting] = useState(false);
  const [startPos, setStartPos] = useState<{x: number, y: number} | null>(null);
  const [endPos, setEndPos] = useState<{x: number, y: number} | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const getGridCoords = (e: React.MouseEvent | React.TouchEvent) => {
    if (!gridRef.current) return null;
    const rect = gridRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const x = Math.floor(((clientX - rect.left) / rect.width) * grid[0].length);
    const y = Math.floor(((clientY - rect.top) / rect.height) * grid.length);
    
    if (x >= 0 && x < grid[0].length && y >= 0 && y < grid.length) {
      return { x, y };
    }
    return null;
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    const coords = getGridCoords(e);
    if (coords) {
      setIsSelecting(true);
      setStartPos(coords);
      setEndPos(coords);
    }
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isSelecting || !startPos) return;
    const coords = getGridCoords(e);
    if (coords) {
      if (coords.x === startPos.x || coords.y === startPos.y) {
        setEndPos(coords);
      }
    }
  };

  const handleEnd = () => {
    if (isSelecting && startPos && endPos) {
      let word = "";
      const dx = Math.sign(endPos.x - startPos.x);
      const dy = Math.sign(endPos.y - startPos.y);
      const length = Math.max(Math.abs(endPos.x - startPos.x), Math.abs(endPos.y - startPos.y)) + 1;
      
      for (let i = 0; i < length; i++) {
        word += grid[startPos.y + i * dy][startPos.x + i * dx];
      }
      onWordSelected(word);
    }
    setIsSelecting(false);
    setStartPos(null);
    setEndPos(null);
  };

  return (
    <div 
      ref={gridRef}
      onMouseDown={handleStart}
      onMouseMove={handleMove}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      onTouchEnd={handleEnd}
      className="relative grid bg-slate-900 rounded-xl shadow-2xl border-4 border-slate-800 p-2 select-none touch-none"
      style={{
        gridTemplateColumns: `repeat(${grid[0].length}, 1fr)`,
        width: 'min(90vw, 500px)',
        aspectRatio: '1/1'
      }}
    >
      {/* Found Words Highlights */}
      {foundWords.map((fw, i) => (
        <Highlight key={i} start={fw.start} end={fw.end} color={fw.color} gridSize={grid.length} isPermanent />
      ))}

      {/* Current Selection Highlight */}
      {isSelecting && startPos && endPos && (
        <Highlight start={startPos} end={endPos} color="rgba(56, 189, 248, 0.3)" gridSize={grid.length} />
      )}

      {/* Active Hint pulsing circle */}
      {activeHintPos && (
        <div 
          className="absolute border-4 border-blue-400 rounded-full animate-ping pointer-events-none"
          style={{
            left: `${activeHintPos.x * (100 / grid[0].length)}%`,
            top: `${activeHintPos.y * (100 / grid.length)}%`,
            width: `${100 / grid[0].length}%`,
            height: `${100 / grid.length}%`,
            zIndex: 10
          }}
        />
      )}

      {grid.map((row, y) => row.map((char, x) => (
        <div key={`${x}-${y}`} className="flex items-center justify-center font-bold text-lg md:text-2xl text-slate-100 z-[5] drop-shadow-sm">
          {char}
        </div>
      )))}
    </div>
  );
};

const Highlight: React.FC<{ start: {x: number, y: number}, end: {x: number, y: number}, color: string, gridSize: number, isPermanent?: boolean }> = ({ start, end, color, gridSize, isPermanent }) => {
  const minX = Math.min(start.x, end.x);
  const maxX = Math.max(start.x, end.x);
  const minY = Math.min(start.y, end.y);
  const maxY = Math.max(start.y, end.y);
  
  const width = (maxX - minX + 1) * (100 / gridSize);
  const height = (maxY - minY + 1) * (100 / gridSize);
  const left = minX * (100 / gridSize);
  const top = minY * (100 / gridSize);

  return (
    <div 
      className={`absolute rounded-full pointer-events-none transition-all duration-200 ${isPermanent ? 'animate-in zoom-in-90' : ''}`}
      style={{
        backgroundColor: color,
        left: `${left}%`,
        top: `${top}%`,
        width: `${width}%`,
        height: `${height}%`,
        zIndex: 0
      }}
    />
  );
};

export default WordSearchGrid;
