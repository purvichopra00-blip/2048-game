// ============================================================
// Home Screen – Mode selection & grid size picker
// ============================================================

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import ModeCard from '../components/ModeCard';
import { Colors } from '../constants/colors';
import { useGame } from '../contexts/GameContext';
import type { GridSize, GameMode, TileTheme } from '../engine/types';
import { ThemeLabels, ThemePreviews } from '../constants/themes';
import { getTileColor } from '../constants/colors';

const TILE_VALUES = [2, 4, 1024, 2048];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { startGame, settings, updateSettings, game, isReady } = useGame();
  const [selectedSize, setSelectedSize] = useState<GridSize>(settings.gridSize);

  const params = useLocalSearchParams();
  const isManual = params.manual === 'true';

  // Auto-redirect if a game is in progress (and we didn't just manually navigate home)
  useEffect(() => {
    if (isReady && game.moveCount > 0 && !game.lost && !isManual) {
      router.replace('/game');
    }
  }, [isReady, game.moveCount, game.lost, router, isManual]);

  const handleSelectMode = useCallback(
    async (mode: GameMode) => {
      updateSettings({ gridSize: selectedSize });
      await startGame(mode, selectedSize);
      router.push('/game');
    },
    [selectedSize, startGame, router, updateSettings]
  );


  const gridSizes: GridSize[] = [3, 4];
  const themes: TileTheme[] = ['numbers', 'emojis', 'colors'];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 },
      ]}
    >
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>2048</Text>
      </View>

      {/* Grid Size Selector */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Grid Options</Text>
        <View style={styles.sizeRow}>
          {gridSizes.map((size) => (
            <TouchableOpacity
              key={size}
              style={[
                styles.sizeBtn,
                selectedSize === size && styles.sizeBtnActive,
              ]}
              onPress={() => setSelectedSize(size)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.sizeBtnText,
                  selectedSize === size && styles.sizeBtnTextActive,
                ]}
              >
                {size}×{size}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Theme Selector */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tile Theme</Text>
        <View style={styles.themeRow}>
          {themes.map((theme) => (
            <TouchableOpacity
              key={theme}
              style={[
                styles.themeCard,
                settings.theme === theme && styles.themeCardActive,
              ]}
              onPress={() => updateSettings({ theme })}
              activeOpacity={0.7}
            >
              <View style={styles.themePreview}>
                {ThemePreviews[theme].map((preview, i) => {
                  const colors = getTileColor(TILE_VALUES[i]);
                  return (
                    <View
                      key={i}
                      style={[
                        styles.previewTile,
                        { backgroundColor: colors.bg },
                      ]}
                    >
                      <Text
                        style={[styles.previewText, { color: colors.text }]}
                      >
                        {preview}
                      </Text>
                    </View>
                  );
                })}
              </View>
              <Text
                style={[
                  styles.themeLabel,
                  settings.theme === theme && styles.themeLabelActive,
                ]}
              >
                {ThemeLabels[theme]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Game Modes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Game Modes</Text>
        <View style={styles.modeList}>
          <ModeCard
            title="Classic"
            emoji="🎯"
            description={`Standard rules. Reach ${selectedSize === 3 ? '1024' : '2048'} to win!`}
            color={Colors.accent}
            onPress={() => handleSelectMode('classic')}
          />
          <ModeCard
            title="Time Attack"
            emoji="⏱"
            description="Race against the clock! 60 seconds."
            color={Colors.warning}
            onPress={() => handleSelectMode('timeAttack')}
          />
        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    padding: 20,
    gap: 28,
  },
  logoContainer: {
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  logo: {
    fontSize: 64,
    fontWeight: '900',
    color: Colors.accent,
    letterSpacing: 4,
    textShadowColor: Colors.accentGlow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  emojiLogo: {
    fontSize: 64,
  },
  colorLogo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.1)',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: '500',
    letterSpacing: 2,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  sizeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sizeBtn: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  sizeBtnActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent + '15',
  },
  sizeBtnText: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textSecondary,
  },
  sizeBtnTextActive: {
    color: Colors.accent,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  themeCard: {
    minWidth: '30%',
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  themeCardActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent + '15',
  },
  themePreview: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  previewTile: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewText: {
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  themeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  themeLabelActive: {
    color: Colors.accent,
  },
  modeList: {
    gap: 10,
  },
});
