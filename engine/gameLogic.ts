// ============================================================
// 2048 Game Engine – Core Logic
// ============================================================

import type {
  Tile,
  Position,
  GridSize,
  GameMode,
  GameState,
  GameHistory,
  Direction,
  MoveResult,
} from './types';
import { SeededRandom } from './seededRandom';

let tileIdCounter = 0;

/** Reset the tile ID counter (for new games) */
export function resetTileIdCounter() {
  tileIdCounter = 0;
}

/** Create a new tile */
function createTile(value: number, position: Position): Tile {
  return {
    id: ++tileIdCounter,
    value,
    position: { ...position },
    isNew: true,
  };
}

// ----------------------------------------------------------
// Grid helpers
// ----------------------------------------------------------

/** Create an empty grid */
export function createEmptyGrid(size: GridSize): (Tile | null)[][] {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

/** Deep-clone a grid (tiles are plain objects) */
export function cloneGrid(grid: (Tile | null)[][]): (Tile | null)[][] {
  return grid.map((row) =>
    row.map((tile) => (tile ? { ...tile, position: { ...tile.position } } : null))
  );
}

/** Get all empty cell positions */
export function getEmptyCells(grid: (Tile | null)[][]): Position[] {
  const cells: Position[] = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (!grid[r][c]) cells.push({ row: r, col: c });
    }
  }
  return cells;
}

/** Place a random tile (90% = 2, 10% = 4) in a random empty cell */
export function spawnRandomTile(
  grid: (Tile | null)[][],
  rng?: SeededRandom
): Tile | null {
  const empty = getEmptyCells(grid);
  if (empty.length === 0) return null;

  const rand = rng ? rng.next() : Math.random();
  const idx = rng
    ? rng.nextInt(0, empty.length)
    : Math.floor(Math.random() * empty.length);
  const pos = empty[idx];
  const value = rand < 0.9 ? 2 : 4;
  const tile = createTile(value, pos);
  grid[pos.row][pos.col] = tile;
  return tile;
}

// ----------------------------------------------------------
// Movement & Merging
// ----------------------------------------------------------

interface TraversalVectors {
  rows: number[];
  cols: number[];
}

function getTraversals(direction: Direction, size: number): TraversalVectors {
  const range = Array.from({ length: size }, (_, i) => i);
  const rows = direction === 'down' ? [...range].reverse() : [...range];
  const cols = direction === 'right' ? [...range].reverse() : [...range];
  return { rows, cols };
}

function getVector(direction: Direction): Position {
  switch (direction) {
    case 'up':    return { row: -1, col: 0 };
    case 'down':  return { row: 1,  col: 0 };
    case 'left':  return { row: 0,  col: -1 };
    case 'right': return { row: 0,  col: 1 };
  }
}

function withinBounds(pos: Position, size: number): boolean {
  return pos.row >= 0 && pos.row < size && pos.col >= 0 && pos.col < size;
}

/** Find the farthest empty position in a direction, plus the next cell (potential merge target) */
function findFarthest(
  grid: (Tile | null)[][],
  pos: Position,
  vector: Position,
  size: number
): { farthest: Position; next: Position | null } {
  let prev: Position;
  let cell = { ...pos };

  do {
    prev = { ...cell };
    cell = { row: prev.row + vector.row, col: prev.col + vector.col };
  } while (withinBounds(cell, size) && !grid[cell.row][cell.col]);

  return {
    farthest: prev,
    next: withinBounds(cell, size) ? cell : null,
  };
}

/** Execute a move in the given direction. Returns a new grid + score delta + whether anything moved. */
export function move(
  inputGrid: (Tile | null)[][],
  direction: Direction
): MoveResult {
  const size = inputGrid.length;
  const grid = cloneGrid(inputGrid);
  const vector = getVector(direction);
  const traversals = getTraversals(direction, size);

  let scoreGained = 0;
  let moved = false;
  const mergedTiles: Tile[] = [];

  // Track which cells already received a merge this move
  const merged: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false)
  );

  // Clear animation flags
  for (const row of grid) {
    for (const tile of row) {
      if (tile) {
        tile.isNew = false;
        tile.mergedFrom = undefined;
        tile.previousPosition = { ...tile.position };
      }
    }
  }

  for (const r of traversals.rows) {
    for (const c of traversals.cols) {
      const tile = grid[r][c];
      if (!tile) continue;

      const { farthest, next } = findFarthest(grid, { row: r, col: c }, vector, size);

      // Check merge
      if (next && grid[next.row][next.col]) {
        const target = grid[next.row][next.col]!;
        if (target.value === tile.value && !merged[next.row][next.col]) {
          // Merge
          const mergedTile: Tile = {
            id: ++tileIdCounter,
            value: tile.value * 2,
            position: { ...next },
            previousPosition: { ...tile.position },
            mergedFrom: [{ ...tile }, { ...target }],
            isNew: false,
          };

          grid[next.row][next.col] = mergedTile;
          grid[r][c] = null;
          merged[next.row][next.col] = true;
          scoreGained += mergedTile.value;
          mergedTiles.push(mergedTile);
          moved = true;
          continue;
        }
      }

      // Move to farthest
      if (farthest.row !== r || farthest.col !== c) {
        grid[farthest.row][farthest.col] = {
          ...tile,
          position: { ...farthest },
          previousPosition: { ...tile.position },
        };
        grid[r][c] = null;
        moved = true;
      }
    }
  }

  return { grid, score: scoreGained, moved, mergedTiles };
}

// ----------------------------------------------------------
// Win / Lose Detection
// ----------------------------------------------------------

export function hasWon(grid: (Tile | null)[][]): boolean {
  const size = grid.length;
  // In a 3x3 grid, 1024 is the theoretical maximum tile achievable 
  // (assuming 2s and 4s spawn). So we lower the win condition to 1024.
  const winTarget = size === 3 ? 1024 : 2048;

  for (const row of grid) {
    for (const tile of row) {
      if (tile && tile.value >= winTarget) return true;
    }
  }
  return false;
}

export function canMove(grid: (Tile | null)[][]): boolean {
  const size = grid.length;
  // Any empty cell?
  if (getEmptyCells(grid).length > 0) return true;
  // Any adjacent equal?
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = grid[r][c]?.value;
      if (val === undefined) continue;
      if (c + 1 < size && grid[r][c + 1]?.value === val) return true;
      if (r + 1 < size && grid[r + 1][c]?.value === val) return true;
    }
  }
  return false;
}

// ----------------------------------------------------------
// Game State Management
// ----------------------------------------------------------

/** Initialize a new game */
export function initGame(
  gridSize: GridSize,
  mode: GameMode,
  bestScore: number = 0,
  rng?: SeededRandom
): GameState {
  resetTileIdCounter();
  const grid = createEmptyGrid(gridSize);
  spawnRandomTile(grid, rng);
  spawnRandomTile(grid, rng);
  return {
    grid,
    score: 0,
    bestScore,
    gridSize,
    mode,
    won: false,
    lost: false,
    keepPlaying: false,
    moveCount: 0,
    paused: false,
  };
}

/** Serialize grid to simple number array for history */
export function serializeGrid(grid: (Tile | null)[][]): (number | null)[][] {
  return grid.map((row) => row.map((tile) => (tile ? tile.value : null)));
}

/** Deserialize number array back to tile grid */
export function deserializeGrid(data: (number | null)[][]): (Tile | null)[][] {
  resetTileIdCounter();
  return data.map((row, r) =>
    row.map((val, c) =>
      val !== null ? createTile(val, { row: r, col: c }) : null
    )
  );
}

/** Create a history snapshot */
export function createSnapshot(state: GameState): GameHistory {
  return {
    grid: serializeGrid(state.grid),
    score: state.score,
    won: state.won,
    lost: state.lost,
    keepPlaying: state.keepPlaying,
  };
}

/** Restore from a history snapshot */
export function restoreSnapshot(
  snapshot: GameHistory,
  state: GameState
): GameState {
  return {
    ...state,
    grid: deserializeGrid(snapshot.grid),
    score: snapshot.score,
    won: snapshot.won,
    lost: snapshot.lost,
    keepPlaying: snapshot.keepPlaying,
  };
}

/** Process a full game turn: move → check win → spawn → check lose */
export function processTurn(
  state: GameState,
  direction: Direction
): { newState: GameState; moved: boolean; mergedTiles: Tile[] } {
  const result = move(state.grid, direction);

  if (!result.moved) {
    return { newState: state, moved: false, mergedTiles: [] };
  }

  const newScore = state.score + result.score;
  const newBest = Math.max(state.bestScore, newScore);

  // Spawn new tile
  spawnRandomTile(result.grid);

  const won = !state.won && !state.keepPlaying && hasWon(result.grid);
  const isZen = state.mode === 'zen';
  const lost = !isZen && !canMove(result.grid);

  return {
    newState: {
      ...state,
      grid: result.grid,
      score: newScore,
      bestScore: newBest,
      won: state.won || won,
      lost,
      moveCount: state.moveCount + 1,
    },
    moved: true,
    mergedTiles: result.mergedTiles,
  };
}
