// ============================================================
// Root Layout – App shell with GameProvider
// ============================================================

import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GameProvider } from '../contexts/GameContext';
import { Colors } from '../constants/colors';
import * as SplashScreen from 'expo-splash-screen';
import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency';

// Prevent splash screen from staying
SplashScreen.hideAsync();

// Initialize AdMob safely
try {
  const AdMobModule = require('react-native-google-mobile-ads');
  const mobileAds = AdMobModule.default || AdMobModule;
  if (typeof mobileAds === 'function') {
    mobileAds().initialize();
  } else if (mobileAds.initialize) {
    mobileAds.initialize();
  }
} catch (e) {
  // Silent fail for Expo Go
}

export default function RootLayout() {
  React.useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const { status } = await requestTrackingPermissionsAsync();
        if (status === 'granted') {
          console.log('Tracking permission granted');
        }
      } catch (e) {
        console.error('Tracking permission error', e);
      }
    }, 1500); // 1.5s delay to ensure app is fully active
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <GameProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.bg },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen 
            name="game" 
            options={{ 
              gestureEnabled: false,
              fullScreenGestureEnabled: false,
              headerShown: false,
              animation: 'fade', // Fade instead of slide to disable back gesture
            }} 
          />
        </Stack>
      </GameProvider>
    </View>
  );
}
