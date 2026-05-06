// ============================================================
// Game Screen – Main gameplay with swipe gestures
// ============================================================

import React, { useCallback, useState, useRef, useMemo, useEffect } from 'react';
import { StyleSheet, View, Text, PanResponder, Alert, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Grid from '../components/Grid';
import GameHeader from '../components/GameHeader';
import Timer from '../components/Timer';
import GameOverlay from '../components/GameOverlay';
import { Colors } from '../constants/colors';
import { useGame } from '../contexts/GameContext';
import { createInterstitial, GameBannerAd, AD_EVENT_TYPE } from '../components/Ads';
import type { Direction } from '../engine/types';

const SWIPE_THRESHOLD = 10;
const VELOCITY_THRESHOLD = 0.3;

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    game,
    settings,
    animationKey,
    canUndo,
    handleMove,
    handleUndo,
    handleNewGame,
    keepPlaying,
    dispatch,
  } = useGame();

  const [timeUp, setTimeUp] = useState(false);
  const isProcessingRef = useRef(false);
  const interstitialRef = useRef<any>(null);

  // Load interstitial on mount
  useEffect(() => {
    const interstitial = createInterstitial();
    const unsubscribe = interstitial.addAdEventListener(AD_EVENT_TYPE.LOADED, () => {
      interstitialRef.current = interstitial;
    });

    interstitial.load();
    return unsubscribe;
  }, []);

  const isTimeAttack = game.mode === 'timeAttack';
  const showWinOverlay = game.won && !game.keepPlaying;
  const showLoseOverlay = game.lost || (isTimeAttack && timeUp);

  const showInterstitial = useCallback(() => {
    if (interstitialRef.current) {
      interstitialRef.current.show();
      // Pre-load next one
      const nextInterstitial = createInterstitial();
      nextInterstitial.load();
      interstitialRef.current = nextInterstitial;
    }
  }, []);

  // Determine direction from pan gesture
  const getDirection = (dx: number, dy: number): Direction | null => {
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    // If it's a very small movement, don't decide yet
    if (absDx < 5 && absDy < 5) return null;

    if (absDx > absDy) {
      return dx > 0 ? 'right' : 'left';
    } else {
      return dy > 0 ? 'down' : 'up';
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        // Allow taps to pass through to buttons
        onStartShouldSetPanResponder: () => false,
        onStartShouldSetPanResponderCapture: () => false,
        
        // Capture move gestures anywhere on screen
        onMoveShouldSetPanResponder: (_, gestureState) => {
          return Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2;
        },
        onMoveShouldSetPanResponderCapture: (_, gestureState) => {
          return Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2;
        },

        onPanResponderMove: (_, gestureState) => {
          if (isProcessingRef.current) return;

          const { dx, dy, vx, vy } = gestureState;
          const absDx = Math.abs(dx);
          const absDy = Math.abs(dy);
          const absVx = Math.abs(vx);
          const absVy = Math.abs(vy);

          // Trigger on either distance or high velocity (flick)
          const isFlick = absVx > VELOCITY_THRESHOLD || absVy > VELOCITY_THRESHOLD;
          const isMove = absDx > SWIPE_THRESHOLD || absDy > SWIPE_THRESHOLD;

          if (isFlick || isMove) {
            const dir = getDirection(dx, dy);
            if (dir) {
              isProcessingRef.current = true;
              handleMove(dir);
            }
          }
        },
        onPanResponderRelease: () => {
          isProcessingRef.current = false;
        },
        onPanResponderTerminate: () => {
          isProcessingRef.current = false;
        },
        onShouldBlockNativeResponder: () => true,
        onPanResponderTerminationRequest: () => false,
      }),
    [handleMove]
  );

  const handleTimeUp = useCallback(() => {
    setTimeUp(true);
  }, []);

  const handleGoHome = useCallback(() => {
    Alert.alert(
      'Exit Game',
      'Are you sure you want to exit?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: () => router.navigate('/?manual=true')
        },
      ]
    );
  }, [router]);


  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom + 16 },
      ]}
      {...panResponder.panHandlers}
    >
      {/* Header & Score Section (now combined in Header) */}
      <GameHeader
        mode={game.mode}
        gridSize={game.gridSize}
        theme={settings.theme}
        score={game.score}
        bestScore={game.bestScore}
        canUndo={canUndo}
        onNewGame={() => {
          Alert.alert(
            'Restart Game',
            'Are you sure you want to start a new game?',
            [
              { text: 'No', style: 'cancel' },
              {
                text: 'Yes',
                style: 'destructive',
                onPress: () => {
                  setTimeUp(false);
                  handleNewGame();
                },
              },
            ]
          );
        }}
        onUndo={handleUndo}
        onBack={handleGoHome}
      />

      {/* Timer (Time Attack only) */}
      {isTimeAttack && (
        <Timer
          duration={60}
          isActive={!game.lost && !game.won && !timeUp && !game.paused}
          onTimeUp={handleTimeUp}
        />
      )}

      {/* Game Grid Section */}
      <View style={styles.gridSection}>
        {/* Fixed Container for Grid + Hint */}
        <View style={styles.boardContainer}>
          <View
            style={styles.gestureArea}
          >
            <Grid
              grid={game.grid}
              gridSize={game.gridSize}
              theme={settings.theme}
              animationKey={animationKey}
            />
          </View>

          {/* Theme Hint */}
          {(settings.theme === 'colors' || settings.theme === 'emojis') && (
            <View style={styles.colorHintContainer}>
              <Text style={styles.colorHintText}>
                {settings.theme === 'emojis'
                  ? `Keep swiping the tiles until you get a ${game.gridSize === 3 ? '🍬' : '🔥'}`
                  : 'Keep swiping the tiles until you get the darkest color'}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Swipe hint */}
      {game.moveCount === 0 && (
        <View style={styles.hintContainer}>
          <View style={styles.hint}>
            <View style={styles.hintText}>
              {/* Using text-based arrows since we can't load custom icons */}
              <View style={styles.arrowRow}>
                <View style={styles.arrowKey}>
                  <View style={styles.arrowUp} />
                </View>
              </View>
              <View style={styles.arrowRow}>
                <View style={styles.arrowKey}>
                  <View style={styles.arrowLeft} />
                </View>
                <View style={styles.arrowKey}>
                  <View style={styles.arrowDown} />
                </View>
                <View style={styles.arrowKey}>
                  <View style={styles.arrowRight} />
                </View>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Banner Ad Area */}
      <View style={styles.adContainer}>
        <GameBannerAd />
      </View>

      {/* Pause Overlay */}
      {game.paused && (
        <GameOverlay
          type="paused"
          score={game.score}
          onNewGame={() => {
            showInterstitial();
            setTimeUp(false);
            handleNewGame();
            dispatch({ type: 'RESUME' });
          }}
          onResume={() => dispatch({ type: 'RESUME' })}
          onGoHome={() => {
            showInterstitial();
            handleGoHome();
          }}
        />
      )}

      {/* Win Overlay */}
      {showWinOverlay && (
        <GameOverlay
          type="win"
          score={game.score}
          targetTile={game.gridSize === 3 ? 1024 : 2048}
          onNewGame={() => {
            showInterstitial();
            setTimeUp(false);
            handleNewGame();
          }}
          onKeepPlaying={keepPlaying}
          onGoHome={() => {
            showInterstitial();
            handleGoHome();
          }}
        />
      )}

      {/* Lose Overlay */}
      {showLoseOverlay && (
        <GameOverlay
          type="lose"
          score={game.score}
          onNewGame={() => {
            showInterstitial();
            setTimeUp(false);
            handleNewGame();
          }}
          onGoHome={() => {
            showInterstitial();
            handleGoHome();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    gap: 0,
    overflow: 'hidden',
  },
  gridSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  boardContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gestureArea: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0)', // Ensure touches are caught
  },
  hintContainer: {
    alignItems: 'center',
    paddingBottom: 10,
  },
  hint: {
    opacity: 0.3,
  },
  hintText: {
    alignItems: 'center',
    gap: 4,
  },
  arrowRow: {
    flexDirection: 'row',
    gap: 4,
  },
  arrowKey: {
    width: 28,
    height: 28,
    backgroundColor: Colors.bgCell,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowUp: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: Colors.textSecondary,
  },
  arrowDown: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: Colors.textSecondary,
  },
  arrowLeft: {
    width: 0,
    height: 0,
    borderTopWidth: 5,
    borderBottomWidth: 5,
    borderRightWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: Colors.textSecondary,
  },
  arrowRight: {
    width: 0,
    height: 0,
    borderTopWidth: 5,
    borderBottomWidth: 5,
    borderLeftWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: Colors.textSecondary,
  },
  adContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    backgroundColor: 'transparent',
    minHeight: 50,
  },
  colorHintContainer: {
    paddingHorizontal: 40,
    alignItems: 'center',
    marginTop: 18, // Fixed distance from grid
    marginBottom: 5,
    minHeight: 30,
  },
  colorHintText: {
    color: Colors.accent,
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
});
