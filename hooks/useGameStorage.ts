// ============================================================
// Game Storage Hook – AsyncStorage persistence
// ============================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GameMode, GridSize, Settings, TileTheme } from '../engine/types';

const KEYS = {
  BEST_SCORE: (mode: GameMode, size: GridSize) => `best_${mode}_${size}`,
  GAME_STATE: 'current_game_state',
  GAME_HISTORY: 'current_game_history',
  SETTINGS: 'app_settings',
  DAILY_BEST: (date: string) => `daily_${date}`,
};

const DEFAULT_SETTINGS: Settings = {
  theme: 'numbers',
  gridSize: 4,
};

// ---- Best Score ----

export async function getBestScore(mode: GameMode, size: GridSize): Promise<number> {
  try {
    const val = await AsyncStorage.getItem(KEYS.BEST_SCORE(mode, size));
    return val ? parseInt(val, 10) : 0;
  } catch {
    return 0;
  }
}

export async function setBestScore(mode: GameMode, size: GridSize, score: number) {
  try {
    const current = await getBestScore(mode, size);
    if (score > current) {
      await AsyncStorage.setItem(KEYS.BEST_SCORE(mode, size), String(score));
    }
  } catch {}
}

// ---- Game State ----

export async function saveGameState(data: object) {
  try {
    await AsyncStorage.setItem(KEYS.GAME_STATE, JSON.stringify(data));
  } catch {}
}

export async function loadGameState(): Promise<object | null> {
  try {
    const val = await AsyncStorage.getItem(KEYS.GAME_STATE);
    return val ? JSON.parse(val) : null;
  } catch {
    return null;
  }
}

export async function clearGameState() {
  try {
    await AsyncStorage.removeItem(KEYS.GAME_STATE);
    await AsyncStorage.removeItem(KEYS.GAME_HISTORY);
  } catch {}
}

// ---- Game History (for undo) ----

export async function saveGameHistory(history: object[]) {
  try {
    await AsyncStorage.setItem(KEYS.GAME_HISTORY, JSON.stringify(history));
  } catch {}
}

export async function loadGameHistory(): Promise<object[] | null> {
  try {
    const val = await AsyncStorage.getItem(KEYS.GAME_HISTORY);
    return val ? JSON.parse(val) : null;
  } catch {
    return null;
  }
}

// ---- Settings ----

export async function getSettings(): Promise<Settings> {
  try {
    const val = await AsyncStorage.getItem(KEYS.SETTINGS);
    return val ? { ...DEFAULT_SETTINGS, ...JSON.parse(val) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Partial<Settings>) {
  try {
    const current = await getSettings();
    await AsyncStorage.setItem(
      KEYS.SETTINGS,
      JSON.stringify({ ...current, ...settings })
    );
  } catch {}
}

// ---- Daily Challenge ----

export async function getDailyBest(date: string): Promise<number> {
  try {
    const val = await AsyncStorage.getItem(KEYS.DAILY_BEST(date));
    return val ? parseInt(val, 10) : 0;
  } catch {
    return 0;
  }
}

export async function setDailyBest(date: string, score: number) {
  try {
    const current = await getDailyBest(date);
    if (score > current) {
      await AsyncStorage.setItem(KEYS.DAILY_BEST(date), String(score));
    }
  } catch {}
}
