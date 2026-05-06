// ============================================================
// Color Palette & Tile Colors
// ============================================================

/** App-wide color tokens */
export const Colors = {
  // Backgrounds
  bg: '#FAF8EF', // Soft warm cream
  bgSecondary: '#F3EFE6',
  bgCard: '#FFFFFF',
  bgGrid: '#BBADA0', // Classic 2048 grid color
  bgCell: 'rgba(238, 228, 218, 0.35)',

  // Text
  textPrimary: '#776E65',
  textSecondary: '#8F7A66',
  textMuted: '#A39171',

  // Accents
  accent: '#F59563', // Soft orange
  accentLight: '#F67C5F',
  accentDark: '#F65E3B',
  accentGlow: 'rgba(245, 149, 99, 0.3)',

  // Status
  success: '#4ADE80',
  warning: '#EDCC61',
  danger: '#F65E3B',

  // Overlay
  overlay: 'rgba(250, 248, 239, 0.85)',
  overlayLight: 'rgba(250, 248, 239, 0.65)',
};

/** Tile colors with 3D border effects (Distinct Vibrant Progression) */
export const TileColors: Record<number, { bg: string; text: string; border: string }> = {
  2:    { bg: '#FDFCF0', text: '#776E65', border: '#F2E8D5' }, // Cream Beige
  4:    { bg: '#F3E5D8', text: '#776E65', border: '#EBD8C8' }, // Sand Beige
  8:    { bg: '#FFD8C2', text: '#776E65', border: '#F7C6A3' }, // Light Peach
  16:   { bg: '#FFB69B', text: '#FFFFFF', border: '#F2A082' }, // Warm Peach
  32:   { bg: '#FF9075', text: '#FFFFFF', border: '#E87D60' }, // Soft Coral
  64:   { bg: '#FF735C', text: '#FFFFFF', border: '#E66149' }, // Coral
  128:  { bg: '#F25C54', text: '#FFFFFF', border: '#D94B43' }, // Deep Coral
  256:  { bg: '#D05353', text: '#FFFFFF', border: '#B84545' }, // Rust Coral
  512:  { bg: '#AD3E3E', text: '#FFFFFF', border: '#963434' }, // Terracotta
  1024: { bg: '#8E3232', text: '#FFFFFF', border: '#7A2929' }, // Deep Clay
  2048: { bg: '#6D2626', text: '#FFFFFF', border: '#5A1F1F' }, // Mahogany
  4096: { bg: '#331B1B', text: '#FDFCF0', border: '#251313' }, // Dark Earth
  8192: { bg: '#FFFFFF', text: '#331B1B', border: '#F3E5D8' }, // Contrast White
};

/** Fallback for tiles > 8192 */
export function getTileColor(value: number): { bg: string; text: string; border: string } {
  return TileColors[value] || { bg: '#3C3A32', text: '#F9F6F2', border: '#2D2C25' };
}
