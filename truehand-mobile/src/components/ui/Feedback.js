import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, View, Platform, AccessibilityInfo } from 'react-native';
import { Text, useAccessibility, IconButton } from './index';
import { useContext } from 'react';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography } from '../../theme/theme';

export function LoadingState({ label = 'Loading…' }) {
  return <View accessibilityLiveRegion="polite" style={{ padding: 24, gap: 12, alignItems: 'center' }}>
    <ActivityIndicator color={colors.primary} accessibilityLabel={label} />
    <Text style={{ color: colors.outline }}>{label}</Text>
  </View>;
}
export function StatusPill({ value }) {
  if (value == null || value === '') return null;
  const text = String(value).replace(/_/g, ' ').toLowerCase().replace(/^./, (letter) => letter.toUpperCase());
  const success = /^(paid|completed|delivered|verified|approved|active|resolved|published|available|sent|yes)$/i.test(String(value));
  const failure = /reject|failed|blocked|suspended|cancel|error|declin/i.test(String(value));
  return <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: failure ? '#FBEDE9' : success ? '#E7F0E8' : '#F1EEE5' }}>
    <Text style={[typography.labelSm, { color: failure ? colors.error : success ? colors.primary : '#66562C' }]}>{text}</Text>
  </View>;
}
export function Reveal({ children, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const { reduceMotion } = useAccessibility();
  useEffect(() => {
    const animation = Animated.timing(opacity, { toValue: 1, duration: reduceMotion ? 100 : 160, useNativeDriver: true });
    animation.start(); return () => animation.stop();
  }, [opacity, reduceMotion]);
  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}
export function Toast({ message, error, onDismiss }) {
  const tabs = useContext(BottomTabBarHeightContext) || 0;
  const insets = useSafeAreaInsets();
  useEffect(() => { if (message && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(String(message)); }, [message]);
  useEffect(() => { if (!message || error) return; const timeout = setTimeout(onDismiss, 4500); return () => clearTimeout(timeout); }, [message, error, onDismiss]);
  if (!message) return null;
  return <View pointerEvents="box-none" style={{ position: 'absolute', left: 20, right: 20, bottom: (tabs || insets.bottom) + 16, zIndex: 20, alignItems: 'center' }}>
    <Reveal style={{ width: '100%', maxWidth: 680, backgroundColor: error ? '#FBEDE9' : '#E4EEE3', borderRadius: 16, paddingLeft: 16, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: error ? '#E6BEB4' : '#BBCFBA' }}>
      <Text accessibilityRole={error ? 'alert' : undefined} accessibilityLiveRegion="polite" style={{ flex: 1, color: error ? colors.error : colors.primary, fontSize: 15 }}>{message}</Text>
      <IconButton icon="close" label="Dismiss message" onPress={onDismiss} />
    </Reveal>
  </View>;
}
