// ============================================================
// GameOverlay – Win / Lose / Keep Playing overlay
// ============================================================

import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';
import { Colors } from '../constants/colors';

interface Props {
  type: 'win' | 'lose' | 'paused';
  score: number;
  targetTile?: number;
  onNewGame: () => void;
  onKeepPlaying?: () => void;
  onGoHome: () => void;
  onResume?: () => void;
}

export default function GameOverlay({
  type,
  score,
  targetTile = 2048,
  onNewGame,
  onKeepPlaying,
  onGoHome,
  onResume,
}: Props) {
  const isWin = type === 'win';
  const isPaused = type === 'paused';
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const getTitle = () => {
    if (isPaused) return 'Game Paused';
    return isWin ? 'You Win!' : 'Game Over';
  };

  const getEmoji = () => {
    if (isPaused) return '⏸️';
    return isWin ? '🎉' : '😢';
  };

  const getSubtitle = () => {
    if (isPaused) return 'Ready to jump back in?';
    return isWin
      ? `You reached ${targetTile}! Amazing!`
      : 'No more moves available.';
  };

  return (
    <Animated.View
      style={[styles.overlay, { opacity: fadeAnim }]}
    >
      <View style={styles.content}>
        <Text style={styles.emoji}>{getEmoji()}</Text>
        <Text style={[styles.title, isWin && styles.titleWin]}>
          {getTitle()}
        </Text>
        <Text style={styles.subtitle}>{getSubtitle()}</Text>
        
        {!isPaused && (
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>Final Score</Text>
            <Text style={styles.scoreValue}>{score.toLocaleString()}</Text>
          </View>
        )}

        <View style={styles.buttons}>
          {isPaused && onResume && (
            <TouchableOpacity
              style={[styles.btn, styles.resumeBtn]}
              onPress={onResume}
              activeOpacity={0.7}
            >
              <Text style={styles.btnText}>▶ Resume Game</Text>
            </TouchableOpacity>
          )}
          {isWin && onKeepPlaying && (
            <TouchableOpacity
              style={[styles.btn, styles.keepBtn]}
              onPress={onKeepPlaying}
              activeOpacity={0.7}
            >
              <Text style={styles.btnText}>Keep Playing →</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.btn, styles.newGameBtn]}
            onPress={onNewGame}
            activeOpacity={0.7}
          >
            <Text style={styles.btnText}>↻ New Game</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, styles.homeBtn]}
            onPress={onGoHome}
            activeOpacity={0.7}
          >
            <Text style={[styles.btnText, styles.homeBtnText]}>
              ← Home
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
    padding: 24,
  },
  content: {
    backgroundColor: Colors.bgSecondary,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.2)',
    // Shadow
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 10,
  },
  emoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  titleWin: {
    color: Colors.success,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  scoreLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  scoreValue: {
    color: Colors.accent,
    fontSize: 40,
    fontWeight: '900',
  },
  buttons: {
    width: '100%',
    gap: 10,
  },
  btn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  keepBtn: {
    backgroundColor: Colors.success,
  },
  resumeBtn: {
    backgroundColor: Colors.accent,
    paddingVertical: 18,
    transform: [{ scale: 1.05 }],
  },
  newGameBtn: {
    backgroundColor: Colors.accent,
  },
  homeBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.textMuted,
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  homeBtnText: {
    color: Colors.textSecondary,
  },
});
