// ============================================================
// GameHeader Component – Title, controls, mode indicator
// ============================================================

import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import type { GameMode, TileTheme } from '../engine/types';
import { getTileColor } from '../constants/colors';
import { getTileContent } from '../constants/themes';

interface Props {
  mode: GameMode;
  gridSize: number;
  theme: TileTheme;
  score: number;
  bestScore: number;
  canUndo: boolean;
  onNewGame: () => void;
  onUndo: () => void;
  onBack: () => void;
}

const modeLabels: Record<GameMode, string> = {
  classic: '🎯 Classic',
  timeAttack: '⏱ Time Attack',
};

export default function GameHeader({
  mode,
  gridSize,
  theme,
  score,
  bestScore,
  canUndo,
  onNewGame,
  onUndo,
  onBack,
}: Props) {
  return (
    <View style={styles.container}>
      {/* Top Row: Title and Scores */}
      <View style={styles.topRow}>
        <View style={styles.titleContainer}>
          {theme === 'numbers' ? (
            <Text style={styles.titleText}>{gridSize === 3 ? '1024' : '2048'}</Text>
          ) : (
            <View style={[
              styles.targetHeaderBadge, 
              theme === 'colors' && { backgroundColor: getTileColor(gridSize === 3 ? 1024 : 2048).bg }
            ]}>
              <Text style={styles.targetHeaderText}>
                {theme === 'emojis' ? getTileContent(gridSize === 3 ? 1024 : 2048, theme) : ''}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.scoreContainer}>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>SCORE</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>HIGH SCORE</Text>
            <Text style={styles.scoreValue}>{bestScore}</Text>
          </View>
        </View>
      </View>

      {/* Bottom Row: Control Buttons */}
      <View style={styles.bottomRow}>
        <TouchableOpacity style={styles.controlBtn} onPress={onBack}>
          <Ionicons name="home" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        
        <View style={styles.rightControls}>
          <TouchableOpacity 
            style={[styles.controlBtn, !canUndo && styles.btnDisabled]} 
            onPress={onUndo}
            disabled={!canUndo}
          >
            <Ionicons name="arrow-undo" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlBtn} onPress={onNewGame}>
            <Ionicons name="refresh" size={28} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleText: {
    fontSize: 48,
    fontWeight: '800',
    color: '#776E65',
  },
  targetHeaderBadge: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#BBADA0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetHeaderText: {
    fontSize: 40,
  },
  scoreContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  scoreBox: {
    backgroundColor: '#BBADA0',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: '#EEE4DA',
    marginBottom: 2,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rightControls: {
    flexDirection: 'row',
    gap: 8,
  },
  controlBtn: {
    width: 54,
    height: 54,
    backgroundColor: '#BBADA0',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  controlIcon: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
