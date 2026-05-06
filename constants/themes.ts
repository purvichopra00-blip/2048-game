// ============================================================
// Tile Themes
// ============================================================

import type { TileTheme } from '../engine/types';

/** Emoji mapping by tile value */
export const EmojiMap: Record<number, string> = {
  2:    '🍕',
  4:    '🍔',
  8:    '🌮',
  16:   '🍟',
  32:   '🌭',
  64:   '🍩',
  128:  '🎂',
  256:  '🍰',
  512:  '🧁',
  1024: '🍬', // Candy
  2048: '🔥', // Win for 4x4
  4096: '💥', // Explosion
  8192: '👑', // Crown
};

/** Get display content for a tile based on theme */
export function getTileContent(value: number, theme: TileTheme): string {
  switch (theme) {
    case 'emojis':
      return EmojiMap[value] || '✨';
    case 'colors':
      return ''; // No text in color theme
    case 'numbers':
    default:
      return String(value);
  }
}

/** Theme labels for the settings screen */
export const ThemeLabels: Record<TileTheme, string> = {
  numbers: 'Numbers',
  emojis: 'Emojis',
  colors: 'Colors',
};

/** Theme preview tiles */
export const ThemePreviews: Record<TileTheme, string[]> = {
  numbers: ['2', '4', '1024', '2048'],
  emojis: ['🍕', '🍔', '🍬', '🔥'],
  colors: ['', '', '', ''],
};
