// ============================================================
// Game Context – Central state manager for the 2048 game
// ============================================================

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';
import type {
  GameState,
  GameHistory,
  Direction,
  GridSize,
  GameMode,
  Settings,
  Tile,
} from '../engine/types';
import {
  initGame,
  processTurn,
  createSnapshot,
  restoreSnapshot,
  serializeGrid,
  deserializeGrid,
} from '../engine/gameLogic';
import {
  getBestScore,
  setBestScore,
  saveGameState,
  loadGameState,
  saveGameHistory,
  loadGameHistory,
  getSettings,
  saveSettings as persistSettings,
} from '../hooks/useGameStorage';

// ---- Action types ----

type GameAction =
  | { type: 'INIT'; state: GameState }
  | { type: 'MOVE'; direction: Direction }
  | { type: 'UNDO' }
  | { type: 'NEW_GAME' }
  | { type: 'KEEP_PLAYING' }
  | { type: 'SET_SETTINGS'; settings: Partial<Settings> }
  | { type: 'LOAD_SETTINGS'; settings: Settings }
  | { type: 'LOAD_GAME'; game: GameState; history: GameHistory[] }
  | { type: 'SET_BEST_SCORE'; score: number }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'SET_READY' };

// ---- Combined state ----

interface CombinedState {
  game: GameState;
  history: GameHistory[];
  settings: Settings;
  lastMergedTiles: Tile[];
  animationKey: number;
  isReady: boolean;
}

// ---- Reducer ----

function gameReducer(state: CombinedState, action: GameAction): CombinedState {
  switch (action.type) {
    case 'INIT':
      return {
        ...state,
        game: action.state,
        history: [],
        lastMergedTiles: [],
        animationKey: state.animationKey + 1,
      };

    case 'MOVE': {
      if (state.game.won && !state.game.keepPlaying) return state;
      if (state.game.lost) return state;

      const snapshot = createSnapshot(state.game);
      const { newState, moved, mergedTiles } = processTurn(
        state.game,
        action.direction
      );

      if (!moved) return state;

      const newHistory = [snapshot]; // Only keep exactly 1 move back

      return {
        ...state,
        game: newState,
        history: newHistory,
        lastMergedTiles: mergedTiles,
        animationKey: state.animationKey + 1,
      };
    }

    case 'UNDO': {
      if (state.history.length === 0) return state;

      const prevSnapshot = state.history[0];
      const restored = restoreSnapshot(prevSnapshot, state.game);

      return {
        ...state,
        game: restored,
        history: [], // Clear history so they can't undo again until a new move is made
        lastMergedTiles: [],
        animationKey: state.animationKey + 1,
      };
    }

    case 'NEW_GAME': {
      const newGame = initGame(
        state.game.gridSize,
        state.game.mode,
        state.game.bestScore
      );
      return {
        ...state,
        game: newGame,
        history: [],
        lastMergedTiles: [],
        animationKey: state.animationKey + 1,
      };
    }

    case 'KEEP_PLAYING':
      return {
        ...state,
        game: { ...state.game, keepPlaying: true, won: true },
      };

    case 'SET_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.settings },
      };

    case 'LOAD_SETTINGS':
      return {
        ...state,
        settings: action.settings,
      };

    case 'LOAD_GAME':
      return {
        ...state,
        game: action.game,
        history: action.history,
        animationKey: state.animationKey + 1,
      };

    case 'PAUSE':
      return {
        ...state,
        game: { ...state.game, paused: true },
      };

    case 'RESUME':
      return {
        ...state,
        game: { ...state.game, paused: false },
      };

    case 'SET_READY':
      return {
        ...state,
        isReady: true,
      };

    case 'SET_BEST_SCORE':
      return {
        ...state,
        game: { ...state.game, bestScore: action.score },
      };

    default:
      return state;
  }
}

// ---- Context ----

interface GameContextValue {
  game: GameState;
  settings: Settings;
  lastMergedTiles: Tile[];
  animationKey: number;
  canUndo: boolean;
  isReady: boolean;
  dispatch: React.Dispatch<GameAction>;
  startGame: (mode: GameMode, gridSize: GridSize) => Promise<void>;
  handleMove: (direction: Direction) => void;
  handleUndo: () => void;
  handleNewGame: () => void;
  keepPlaying: () => void;
  updateSettings: (s: Partial<Settings>) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

// ---- Provider ----

const initialState: CombinedState = {
  game: initGame(4, 'classic', 0),
  history: [],
  settings: {
    theme: 'numbers',
    gridSize: 4,
  },
  lastMergedTiles: [],
  animationKey: 0,
  isReady: false,
};

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load settings and game session on mount
  useEffect(() => {
    (async () => {
      // Load settings
      const settings = await getSettings();
      dispatch({ type: 'LOAD_SETTINGS', settings });

      // Load saved game
      const savedData = await loadGameState();
      if (savedData) {
        try {
          const gameData = savedData as any;
          const restoredGame: GameState = {
            grid: deserializeGrid(gameData.grid),
            score: gameData.score,
            bestScore: gameData.bestScore,
            gridSize: gameData.gridSize,
            mode: gameData.mode,
            won: gameData.won,
            lost: gameData.lost,
            keepPlaying: gameData.keepPlaying,
            moveCount: gameData.moveCount || 0,
            paused: false, // Don't start paused when resuming anymore
          };
          const restoredHistory = (await loadGameHistory()) as GameHistory[] || [];
          dispatch({ type: 'LOAD_GAME', game: restoredGame, history: restoredHistory });
        } catch (e) {
          console.error('Failed to restore game session', e);
        }
      }
      
      // Mark as ready even if no game was found
      dispatch({ type: 'SET_READY' });
    })();
  }, []);

  // Save game state immediately on background
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState.match(/inactive|background/)) {
        // App is going to background, save immediately but DON'T pause
        
        const data = {
          grid: serializeGrid(state.game.grid),
          score: state.game.score,
          bestScore: state.game.bestScore,
          gridSize: state.game.gridSize,
          mode: state.game.mode,
          won: state.game.won,
          lost: state.game.lost,
          keepPlaying: state.game.keepPlaying,
          moveCount: state.game.moveCount,
        };
        saveGameState(data);
        saveGameHistory(state.history);
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [state.game, state.history]);

  // Auto-save game state (debounced)
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      const data = {
        grid: serializeGrid(state.game.grid),
        score: state.game.score,
        bestScore: state.game.bestScore,
        gridSize: state.game.gridSize,
        mode: state.game.mode,
        won: state.game.won,
        lost: state.game.lost,
        keepPlaying: state.game.keepPlaying,
        moveCount: state.game.moveCount,
      };
      saveGameState(data);
      saveGameHistory(state.history);
    }, 2000);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state.game, state.history]);

  // Persist best score
  useEffect(() => {
    setBestScore(state.game.mode, state.game.gridSize, state.game.score);
  }, [state.game.score, state.game.mode, state.game.gridSize]);

  // Feedback Effect removed

  const startGame = useCallback(
    async (mode: GameMode, gridSize: GridSize) => {
      const best = await getBestScore(mode, gridSize);
      const newGame = initGame(gridSize, mode, best);
      dispatch({ type: 'INIT', state: newGame });
    },
    []
  );

  const handleMove = useCallback(
    (direction: Direction) => {
      dispatch({ type: 'MOVE', direction });
    },
    []
  );

  const handleUndo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const handleNewGame = useCallback(() => {
    dispatch({ type: 'NEW_GAME' });
  }, []);

  const handleKeepPlaying = useCallback(() => {
    dispatch({ type: 'KEEP_PLAYING' });
  }, []);

  const updateSettings = useCallback((s: Partial<Settings>) => {
    dispatch({ type: 'SET_SETTINGS', settings: s });
    persistSettings(s);
  }, []);

  const canUndo = state.history.length > 0;

  return (
    <GameContext.Provider
      value={{
        game: state.game,
        settings: state.settings,
        lastMergedTiles: state.lastMergedTiles,
        animationKey: state.animationKey,
        canUndo,
        isReady: state.isReady,
        dispatch,
        startGame,
        handleMove,
        handleUndo,
        handleNewGame,
        keepPlaying: handleKeepPlaying,
        updateSettings,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within a GameProvider');
  return ctx;
}
