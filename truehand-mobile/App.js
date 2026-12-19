import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  EBGaramond_400Regular,
  EBGaramond_500Medium,
  EBGaramond_600SemiBold,
  EBGaramond_700Bold,
} from '@expo-google-fonts/eb-garamond';
import {
  HankenGrotesk_400Regular,
  HankenGrotesk_500Medium,
  HankenGrotesk_600SemiBold,
  HankenGrotesk_700Bold,
} from '@expo-google-fonts/hanken-grotesk';
import AppNavigator from './src/navigation/AppNavigator';
import { useAuthStore } from './src/store/useAuthStore';
import { StripeProvider } from '@stripe/stripe-react-native';
import { useCartStore } from './src/store/useCartStore';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AccessibilityProvider, Text } from './src/components/ui';
import { colors, typography } from './src/theme/theme';
import ErrorBoundary from './src/components/ErrorBoundary';

SplashScreen.preventAutoHideAsync().catch(() => {});

const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_KEY || '';

function AppContent({ fontsReady }) {
  const initAuth = useAuthStore((state) => state.initAuth);
  const loading = useAuthStore((state) => state.loading);
  const userId = useAuthStore((state) => state.user?.id);

  useEffect(() => {
    useCartStore.getState().syncForUser(userId);
  }, [userId]);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    if (fontsReady && !loading) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsReady, loading]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AccessibilityProvider>
          <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
            {!fontsReady || loading ? (
              <View
                style={{
                  flex: 1,
                  backgroundColor: colors.background,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 20,
                }}
              >
                <Text
                  style={[typography.headlineLg, { color: colors.primary }]}
                >
                  TrueHand
                </Text>
                <ActivityIndicator
                  color={colors.primary}
                  accessibilityLabel="Opening TrueHand"
                />
              </View>
            ) : (
              <AppNavigator />
            )}
            <StatusBar style="dark" />
          </StripeProvider>
        </AccessibilityProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    EBGaramond_400Regular,
    EBGaramond_500Medium,
    EBGaramond_600SemiBold,
    EBGaramond_700Bold,
    HankenGrotesk_400Regular,
    HankenGrotesk_500Medium,
    HankenGrotesk_600SemiBold,
    HankenGrotesk_700Bold,
  });
  const fontsReady = fontsLoaded || !!fontError;

  return (
    <ErrorBoundary scope="Root">
      <AppContent fontsReady={fontsReady} />
    </ErrorBoundary>
  );
}
