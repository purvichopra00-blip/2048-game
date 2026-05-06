// ============================================================
// Timer Component – Countdown for Time Attack mode
// ============================================================

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, Animated } from 'react-native';
import { Colors } from '../constants/colors';

interface Props {
  duration: number; // seconds
  isActive: boolean;
  onTimeUp: () => void;
}

export default function Timer({ duration, isActive, onTimeUp }: Props) {
  const [remaining, setRemaining] = useState(duration);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressWidth = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setRemaining(duration);
    progressWidth.setValue(1);
  }, [duration]);

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          onTimeUp();
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, onTimeUp]);

  useEffect(() => {
    Animated.timing(progressWidth, {
      toValue: remaining / duration,
      duration: 900,
      useNativeDriver: false,
    }).start();
  }, [remaining, duration]);

  const barWidth = progressWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const isLow = remaining <= 10;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.icon}>⏱</Text>
        <Text style={[styles.time, isLow && styles.timeLow]}>{timeStr}</Text>
      </View>
      <View style={styles.barBg}>
        <Animated.View
          style={[
            styles.bar,
            isLow ? styles.barLow : styles.barNormal,
            { width: barWidth },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  icon: {
    fontSize: 18,
  },
  time: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  timeLow: {
    color: Colors.danger,
  },
  barBg: {
    height: 4,
    backgroundColor: Colors.bgCell,
    borderRadius: 2,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 2,
  },
  barNormal: {
    backgroundColor: Colors.accent,
  },
  barLow: {
    backgroundColor: Colors.danger,
  },
});
