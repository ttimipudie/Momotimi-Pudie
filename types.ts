
export enum Orientation {
  ACROSS = 'ACROSS',
  DOWN = 'DOWN'
}

export interface WordData {
  id: string;
  word: string;
  meaning: string;
  origin: string;
  story: string;
  // Grid position (calculated client-side)
  startPos?: { x: number, y: number };
  endPos?: { x: number, y: number };
  // Properties required for crossword-style rendering
  x?: number;
  y?: number;
  orientation?: Orientation;
}

export interface LevelData {
  levelNumber: number;
  title: string;
  description: string;
  words: WordData[];
  gridSize: number;
}