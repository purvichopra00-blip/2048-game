// ============================================================
// Ads Component – AdMob Banner and Interstitial logic
// ============================================================

import { Platform, View, Text, Alert } from 'react-native';

let BannerAd: any = null;
let BannerAdSize: any = null;
let TestIds: any = null;
let InterstitialAd: any = null;
let AdEventType: any = null;

try {
  // Try to load the library
  const AdMob = require('react-native-google-mobile-ads');
  BannerAd = AdMob.BannerAd;
  BannerAdSize = AdMob.BannerAdSize;
  TestIds = AdMob.TestIds;
  InterstitialAd = AdMob.InterstitialAd;
  AdEventType = AdMob.AdEventType;
} catch (e) {
  console.warn('AdMob library not found or failed to load. Using mocks.');
}

// Export safe constants
export const AD_EVENT_TYPE = AdEventType || { LOADED: 'loaded' };

// Ad Unit IDs
// Note: User provided iOS IDs for production.
export const AD_UNITS = {
  BANNER: Platform.select({
    ios: (__DEV__ && TestIds) ? TestIds.ADAPTIVE_BANNER : 'ca-app-pub-4536210339227120/9311361929',
    android: (__DEV__ && TestIds) ? TestIds.ADAPTIVE_BANNER : 'ca-app-pub-4536210339227120/9311361929', // Fallback
  }) || 'TEST_BANNER',
  
  INTERSTITIAL: Platform.select({
    ios: (__DEV__ && TestIds) ? TestIds.INTERSTITIAL : 'ca-app-pub-4536210339227120/8921403123',
    android: (__DEV__ && TestIds) ? TestIds.INTERSTITIAL : 'ca-app-pub-4536210339227120/8921403123', // Fallback
  }) || 'TEST_INTERSTITIAL',
};

/**
 * Standard Banner Ad component
 */
export const GameBannerAd = () => {
  if (!BannerAd) {
    return (
      <View style={{ height: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: '#eee' }}>
        <Text style={{ fontSize: 10, color: '#999' }}>Ads unavailable in Expo Go</Text>
      </View>
    );
  }
  return (
    <BannerAd
      unitId={AD_UNITS.BANNER}
      size={BannerAdSize ? BannerAdSize.ANCHORED_ADAPTIVE_BANNER : 'BANNER'}
      requestOptions={{
        requestNonPersonalizedAdsOnly: true,
      }}
      onAdFailedToLoad={(error) => {
        console.error('Banner failed to load: ', error);
        // Only alert if we are in a build (not Expo Go) to avoid annoyance
        if (!__DEV__) {
          // You can remove this alert after debugging
          // Alert.alert('Ad Error', `Banner failed: ${error.message}`);
        }
      }}
    />
  );
};

/**
 * Interstitial Ad Helper
 */
export const createInterstitial = () => {
  const isAvailable = InterstitialAd && typeof InterstitialAd.createForAdRequest === 'function';
  
  if (!isAvailable) {
    return {
      load: () => {
        // Mock loading
      },
      show: () => {
        if (__DEV__) {
          Alert.alert('AdMob Mock', 'Full-screen Interstitial Ad would show here in a real build.');
        }
      },
      addAdEventListener: (event: any, callback: any) => {
        // Immediately trigger 'loaded' for the mock after a short delay
        if (event === AD_EVENT_TYPE.LOADED) {
          const timer = setTimeout(callback, 500);
          return () => clearTimeout(timer);
        }
        return () => {};
      },
    };
  }
  const ad = InterstitialAd.createForAdRequest(AD_UNITS.INTERSTITIAL, {
    requestNonPersonalizedAdsOnly: true,
  });

  // Add error logging
  ad.addAdEventListener(AD_EVENT_TYPE.ERROR, (error) => {
    console.error('Interstitial failed to load: ', error);
  });

  return ad;
};

