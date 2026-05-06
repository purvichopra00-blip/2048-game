// ============================================================
// ScoreBoard Component – Current score & best score display
// ============================================================

import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated } from 'react-native';
import { Colors } from '../constants/colors';

interface Props {
  score: number;
  bestScore: number;
}

export default function ScoreBoard({ score, bestScore }: Props) {
  const prevScoreRef = useRef(score);
  const scoreScale = useRef(new Animated.Value(1)).current;
  const scoreDelta = useRef(0);
  const scoreDeltaOpacity = useRef(new Animated.Value(0)).current;
  const scoreDeltaY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const diff = score - prevScoreRef.current;
    if (diff > 0) {
      // Bounce the score
      Animated.sequence([
        Animated.timing(scoreScale, {
          toValue: 1.15,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.spring(scoreScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]).start();

      // Show floating delta
      scoreDelta.current = diff;
      scoreDeltaOpacity.setValue(1);
      scoreDeltaY.setValue(0);

      Animated.parallel([
        Animated.timing(scoreDeltaOpacity, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scoreDeltaY, {
          toValue: -30,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();
    }
    prevScoreRef.current = score;
  }, [score]);

  return (
    <View style={styles.container}>
      <View style={styles.scoreBox}>
        <Text style={styles.label}>SCORE</Text>
        <View style={styles.scoreRow}>
          <Animated.Text
            style={[styles.scoreValue, { transform: [{ scale: scoreScale }] }]}
          >
            {score.toLocaleString()}
          </Animated.Text>
          <Animated.Text
            style={[
              styles.delta,
              { opacity: scoreDeltaOpacity, transform: [{ translateY: scoreDeltaY }] },
            ]}
          >
            +{scoreDelta.current}
          </Animated.Text>
        </View>
      </View>

      <View style={styles.scoreBox}>
        <Text style={styles.label}>BEST</Text>
        <Text style={styles.scoreValue}>{bestScore.toLocaleString()}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  scoreBox: {
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: 'center',
    minWidth: 100,
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.15)',
  },
  label: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  scoreRow: {
    position: 'relative',
  },
  scoreValue: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  delta: {
    position: 'absolute',
    right: -30,
    top: 0,
    color: Colors.success,
    fontSize: 14,
    fontWeight: '700',
  },
});
