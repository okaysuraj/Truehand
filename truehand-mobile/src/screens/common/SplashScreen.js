import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator, Animated, StyleSheet } from 'react-native';
import { Text, useAccessibility } from '../../components/ui';
import { typography, colors } from '../../theme/theme';
import { useAuthStore } from '../../store/useAuthStore';
import Icon from '../../components/ui/Icon';

export default function SplashScreen({ navigation }) {
  const loading = useAuthStore((s) => s.loading);
  const userId = useAuthStore((s) => s.user?.id);
  const { reduceMotion } = useAccessibility();

  const opacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const scale = useRef(new Animated.Value(reduceMotion ? 1 : 0.95)).current;

  useEffect(() => {
    if (!reduceMotion) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          stiffness: 300,
          damping: 24,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [reduceMotion, opacity, scale]);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        navigation.replace(userId ? 'MainTabs' : 'Welcome');
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [loading, userId, navigation]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.brandContainer,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
      >
        <View style={styles.emblemContainer}>
          <Icon name="leaf" size={32} color={colors.primary} />
        </View>

        <Text
          accessibilityRole="header"
          style={[typography.headlineLg, styles.brandTitle]}
        >
          TrueHand
        </Text>

        <Text style={styles.tagline}>
          Made of human stories
        </Text>
      </Animated.View>

      <View style={styles.loaderContainer}>
        <ActivityIndicator
          size="small"
          color={colors.primary}
          accessibilityLabel="Starting TrueHand application"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors['surface-linen'],
    padding: 24,
  },
  brandContainer: {
    alignItems: 'center',
    gap: 10,
  },
  emblemContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#E6EFE8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  brandTitle: {
    color: colors.primary,
    letterSpacing: -0.5,
  },
  tagline: {
    ...typography.bodySm,
    color: colors.outline,
    letterSpacing: 0.2,
  },
  loaderContainer: {
    position: 'absolute',
    bottom: 60,
  },
});
