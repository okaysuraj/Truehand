import React, { useEffect, useRef } from 'react';
import {
  NavigationContainer,
  createNavigationContainerRef,
  DefaultTheme,
} from '@react-navigation/native';
import {
  createStackNavigator,
  CardStyleInterpolators,
} from '@react-navigation/stack';
import { Platform, ActivityIndicator, View } from 'react-native';
import { colors } from '../theme/theme';
import { useAccessibility } from '../components/ui';
import { watchPush } from '../services/pushRegistration';
import { useAuthStore } from '../store/useAuthStore';
import screens from './screens';

const Stack = createStackNavigator();

export const navigationRef = createNavigationContainerRef();

export function navigate(name, params) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  }
}

const linking = {
  prefixes: ['truehand://', 'https://truehand.app'],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Home: 'home',
          Search: 'explore',
          Cart: 'cart',
          Profile: 'profile',
        },
      },
      ProductDetail: 'product/:id',
      OrderDetail: 'order/:id',
      Tracking: 'tracking/:id',
      Login: 'login',
      Register: 'register',
      OTPVerification: 'verify-email',
      ResetPassword: 'reset-password',
      SellerSignup: 'seller/signup',
      SellerKYC: 'seller/kyc',
      Feature: 'feature/:feature',
    },
  },
};

export default function AppNavigator() {
  const { reduceMotion } = useAccessibility();
  const pendingNotification = useRef(false);
  const userId = useAuthStore((state) => state.user?.id);

  function openNotifications() {
    if (!navigationRef.isReady()) {
      pendingNotification.current = true;
      return;
    }
    pendingNotification.current = false;
    try {
      navigationRef.navigate('Feature', { feature: 'notifications' });
    } catch {}
  }

  useEffect(() => {
    let active = true;
    let dispose;
    pendingNotification.current = false;

    // Registration can finish after a sign-out; release that late subscription too.
    watchPush(userId, openNotifications)
      .then((cleanup) => {
        if (active) dispose = cleanup;
        else cleanup();
      })
      .catch(() => {});

    return () => {
      active = false;
      dispose?.();
    };
  }, [userId]);

  return (
    <NavigationContainer
      ref={navigationRef}
      linking={linking}
      fallback={
        <View
          style={{
            flex: 1,
            backgroundColor: colors.background,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ActivityIndicator color={colors.primary} />
        </View>
      }
      theme={{
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          primary: colors.primary,
          background: colors.background,
          card: '#fff',
          text: colors.charcoal,
          border: colors.separator,
          notification: colors.primary,
        },
      }}
      onReady={() => {
        if (pendingNotification.current) openNotifications();
      }}
    >
      <Stack.Navigator
        initialRouteName="MainTabs"
        screenOptions={{
          headerShown: false,
          animation: reduceMotion ? 'fade' : 'default',
          gestureEnabled: true,
          gestureResponseDistance: 32,
          transitionSpec: reduceMotion
            ? {
                open: { animation: 'timing', config: { duration: 140 } },
                close: { animation: 'timing', config: { duration: 140 } },
              }
            : {
                open: {
                  animation: 'spring',
                  config: {
                    stiffness: 1000,
                    damping: 110,
                    mass: 3,
                    overshootClamping: true,
                    restDisplacementThreshold: 0.01,
                    restSpeedThreshold: 0.01,
                  },
                },
                close: {
                  animation: 'spring',
                  config: {
                    stiffness: 1000,
                    damping: 110,
                    mass: 3,
                    overshootClamping: true,
                    restDisplacementThreshold: 0.01,
                    restSpeedThreshold: 0.01,
                  },
                },
              },
          cardStyle: { backgroundColor: colors.background },
          ...(Platform.OS === 'ios' && !reduceMotion
            ? { cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS }
            : {}),
        }}
      >
        {screens.map((screen) => (
          <Stack.Screen key={screen.name} {...screen} />
        ))}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
