import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  ScrollView,
  AccessibilityInfo,
  findNodeHandle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, IconButton, useAccessibility } from './index';
import { colors, typography } from '../../theme/theme';

// Only the grabber owns the drag; scrolling and form controls keep their gestures.
export default function Sheet({ visible, title, onClose, children, scroll = false, returnFocusRef }) {
  const { height } = useWindowDimensions();
  const { reduceMotion } = useAccessibility();
  const [presented, setPresented] = useState(visible);
  const y = useRef(new Animated.Value(height)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const current = useRef(height);
  const origin = useRef(0);
  const transition = useRef(0);
  const headingRef = useRef(null);
  const content = useRef(children);
  if (visible) content.current = children;
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (event) => setKeyboardHeight(event.endCoordinates.height));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardHeight(0));
    return () => { show.remove(); hide.remove(); y.stopAnimation(); opacity.stopAnimation(); };
  }, [y, opacity]);
  useEffect(() => {
    const id = y.addListener(({ value }) => {
      current.current = value;
    });
    return () => y.removeListener(id);
  }, [y]);
  const settle = (toValue, velocity = 0, complete) => {
    const id = ++transition.current;
    const finish = ({ finished }) => { if (finished && id === transition.current) complete?.(); };
    if (reduceMotion) {
      y.setValue(0);
      Animated.timing(opacity, {
        toValue: toValue === 0 ? 1 : 0,
        duration: 140,
        useNativeDriver: true,
      }).start(finish);
    } else {
      Animated.timing(opacity, {
        toValue: toValue === 0 ? 1 : 0,
        duration: 180,
        useNativeDriver: true,
      }).start();
      Animated.spring(y, {
        toValue,
        velocity,
        stiffness: 380,
        damping: 38,
        mass: 1,
        overshootClamping: true,
        useNativeDriver: true,
      }).start(finish);
    }
  };
  const dismiss = (velocity = 0) =>
    settle(height, velocity, () => {
      Keyboard.dismiss();
      setPresented(false);
      closeRef.current();
      requestAnimationFrame(() => {
        if (Platform.OS === 'web') returnFocusRef?.current?.focus?.();
        else if (returnFocusRef?.current) { const node = findNodeHandle(returnFocusRef.current); if (node) AccessibilityInfo.setAccessibilityFocus(node); }
      });
    });
  useEffect(() => {
    if (visible) {
      setPresented(true);
      settle(0);
    } else if (presented) settle(height, 0, () => setPresented(false));
  }, [visible, reduceMotion]);
  const gestures = PanResponder.create({
    onStartShouldSetPanResponder: () => !reduceMotion,
    onMoveShouldSetPanResponder: (_, gesture) =>
      !reduceMotion &&
      Math.abs(gesture.dy) > 8 &&
      Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderGrant: () => {
      transition.current += 1;
      Animated.timing(opacity, { toValue: 1, duration: 100, useNativeDriver: true }).start();
      origin.current = current.current;
      y.stopAnimation((value) => {
        origin.current = value;
        current.current = value;
      });
    },
    onPanResponderMove: (_, gesture) => {
      const next = origin.current + gesture.dy;
      // Progressive resistance when pulling past the expanded position.
      y.setValue(next >= 0 ? next : (next * 0.55) / (1 + Math.abs(next) / 240));
    },
    onPanResponderRelease: (_, gesture) => {
      const velocity = gesture.vy * 1000;
      const projected =
        current.current + ((velocity / 1000) * 0.998) / (1 - 0.998);
      if (projected > height * 0.28 && velocity >= 0) dismiss(velocity);
      else settle(0, velocity);
    },
    onPanResponderTerminate: () => settle(0),
    onPanResponderTerminationRequest: () => false,
  });
  return (
    <Modal
      transparent
      visible={presented}
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => dismiss()}
      onShow={() => { if (Platform.OS !== 'web' && headingRef.current) { const node = findNodeHandle(headingRef.current); if (node) AccessibilityInfo.setAccessibilityFocus(node); } }}
    >
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: reduceMotion ? opacity : Animated.multiply(opacity, y.interpolate({ inputRange: [0, height], outputRange: [1, 0], extrapolate: 'clamp' })) }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss sheet"
            onPress={() => dismiss()}
            style={styles.scrim}
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          onAccessibilityEscape={() => dismiss()}
          style={[
            styles.sheet,
            {
              maxHeight: Math.max(180, (height - keyboardHeight) * 0.88),
              opacity,
              transform: [{ translateY: reduceMotion ? 0 : y }],
            },
          ]}
        >
          <View {...gestures.panHandlers} style={styles.grabArea} accessible accessibilityRole="adjustable" accessibilityLabel="Sheet position" accessibilityHint="Drag down to close. You can also use the close button."
            accessibilityActions={[{ name: 'decrement', label: 'Close sheet' }]} onAccessibilityAction={(event) => { if (event.nativeEvent.actionName === 'decrement') dismiss(); }}>
            <View style={styles.grabber} />
          </View>
          <View style={styles.heading}>
            <Text
              ref={headingRef}
              accessibilityRole="header"
              style={[typography.headlineMd, { flex: 1 }]}
            >
              {title}
            </Text>
            <IconButton
              icon="close"
              label="Close sheet"
              onPress={() => dismiss()}
            />
          </View>
          <SafeAreaView edges={['bottom']} style={{ flexShrink: 1 }}>
            {scroll ? <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'} nestedScrollEnabled
              contentContainerStyle={{ padding: 20, paddingTop: 0, gap: 18 }} automaticallyAdjustKeyboardInsets={false}>
              {content.current}
            </ScrollView> : content.current}
          </SafeAreaView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { flex: 1, backgroundColor: colors.scrim },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
    paddingBottom: 12,
  },
  grabArea: { alignItems: 'center', height: 44, justifyContent: 'center' },
  grabber: {
    width: 36,
    height: 5,
    backgroundColor: '#C3CBC2',
    borderRadius: 3,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
});
