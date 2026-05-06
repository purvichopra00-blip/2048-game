// ============================================================
// Tile Component – Animated tile with theme support
// Uses React Native built-in Animated API (Expo Go compatible)
// ============================================================

import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
} from 'react-native';
import type { Tile as TileType, GridSize, TileTheme } from '../engine/types';
import { getTileColor } from '../constants/colors';
import { getTileContent } from '../constants/themes';

interface Props {
  tile: TileType;
  gridSize: GridSize;
  theme: TileTheme;
  cellSize: number;
  gap: number;
  padding: number;
}

export default function TileComponent({
  tile,
  gridSize,
  theme,
  cellSize,
  gap,
  padding,
}: Props) {
  const colors = getTileColor(tile.value);
  const content = getTileContent(tile.value, theme);

  // Compute target position
  const targetX = padding + tile.position.col * (cellSize + gap);
  const targetY = padding + tile.position.row * (cellSize + gap);

  // Start position (from previous position or target)
  const startX = tile.previousPosition
    ? padding + tile.previousPosition.col * (cellSize + gap)
    : targetX;
  const startY = tile.previousPosition
    ? padding + tile.previousPosition.row * (cellSize + gap)
    : targetY;

  // Animation values
  const translateX = useRef(new Animated.Value(startX)).current;
  const translateY = useRef(new Animated.Value(startY)).current;
  const scale = useRef(new Animated.Value(tile.isNew ? 0 : tile.mergedFrom ? 0.8 : 1)).current;
  const opacity = useRef(new Animated.Value(tile.isNew ? 0 : 1)).current;

  useEffect(() => {
    const animations: Animated.CompositeAnimation[] = [];

    // Slide to target (Fixed timing for non-bouncy feel)
    animations.push(
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: targetX,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: targetY,
          duration: 100,
          useNativeDriver: true,
        }),
      ])
    );

    // New tile pop-in
    if (tile.isNew) {
      animations.push(
        Animated.timing(scale, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        })
      );
      animations.push(
        Animated.timing(opacity, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        })
      );
    }

    // Merge effect (clean scale-up)
    if (tile.mergedFrom) {
      animations.push(
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.1,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 80,
            useNativeDriver: true,
          }),
        ])
      );
    }

    Animated.parallel(animations).start();
  }, [tile.position.row, tile.position.col, tile.id]);

  // Font size scales with grid and value
  const fontSize =
    theme === 'emojis'
      ? cellSize * 0.45
      : tile.value >= 1024
      ? cellSize * 0.25
      : tile.value >= 128
      ? cellSize * 0.3
      : cellSize * 0.38;

  return (
    <Animated.View
      style={[
        styles.tile,
        {
          width: cellSize,
          height: cellSize,
          backgroundColor: colors.bg,
          borderRadius: cellSize * 0.15,
          borderBottomWidth: cellSize * 0.08,
          borderBottomColor: colors.border,
          opacity,
          transform: [
            { translateX },
            { translateY },
            { scale },
          ],
        },
      ]}
    >
      <Text
        style={[
          styles.tileText,
          {
            fontSize,
            color: colors.text,
          },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {content}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  tileText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  colorDot: {
    position: 'absolute',
  },
});
