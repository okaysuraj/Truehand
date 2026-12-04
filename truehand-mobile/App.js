import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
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

const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_KEY || '';

function AppContent() {
  const initAuth = useAuthStore((state) => state.initAuth);
  const loading = useAuthStore((state) => state.loading);
  const userId = useAuthStore((state) => state.user?.id);
  React.useEffect(() => {
    useCartStore.getState().syncForUser(userId);
  }, [userId]);

  React.useEffect(() => {
    initAuth();
  }, [initAuth]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AccessibilityProvider>
          <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
            {loading ? (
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
  return (
    <ErrorBoundary scope="Root">
      <AppContent />
    </ErrorBoundary>
  );
}
