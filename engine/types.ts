// ============================================================
// 2048 Game – Type Definitions
// ============================================================

export type GridSize = 3 | 4;

export type GameMode = 'classic' | 'timeAttack';

export type TileTheme = 'numbers' | 'emojis' | 'colors';

export interface Position {
  row: number;
  col: number;
}

export interface Tile {
  id: number;
  value: number;
  position: Position;
  previousPosition?: Position;
  mergedFrom?: [Tile, Tile];
  isNew?: boolean;
}

export interface GameState {
  grid: (Tile | null)[][];
  score: number;
  bestScore: number;
  gridSize: GridSize;
  mode: GameMode;
  won: boolean;
  lost: boolean;
  keepPlaying: boolean;
  moveCount: number;
  paused?: boolean;
}

export interface GameHistory {
  grid: (number | null)[][];
  score: number;
  won: boolean;
  lost: boolean;
  keepPlaying: boolean;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface MoveResult {
  grid: (Tile | null)[][];
  score: number;
  moved: boolean;
  mergedTiles: Tile[];
}

export interface DailyChallenge {
  date: string;
  seed: number;
  bestScore: number;
  completed: boolean;
}

export interface Settings {
  theme: TileTheme;
  gridSize: GridSize;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  score: number;
  date: string;
  mode: GameMode;
  gridSize: GridSize;
}
