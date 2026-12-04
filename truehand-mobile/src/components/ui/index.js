import React, {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText,
  TextInput as NativeInput,
  TouchableOpacity as NativeTouchable,
  View,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
  InputAccessoryView,
  Keyboard,
} from 'react-native';
import { useScrollToTop } from '@react-navigation/native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Ionicons from './Icon';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { colors, typography, radii, motion } from '../../theme/theme';

const Preferences = createContext({
  reduceMotion: true,
  reduceTransparency: true,
  highContrast: false,
});
export function AccessibilityProvider({ children }) {
  const [preferences, setPreferences] = useState({
    reduceMotion: true,
    reduceTransparency: true,
    highContrast: false,
  });
  useEffect(() => {
    let active = true;
    const signals = [
      ['reduceMotion', 'isReduceMotionEnabled', 'reduceMotionChanged'],
      [
        'reduceTransparency',
        'isReduceTransparencyEnabled',
        'reduceTransparencyChanged',
      ],
      [
        'highContrast',
        Platform.OS === 'android'
          ? 'isHighTextContrastEnabled'
          : 'isDarkerSystemColorsEnabled',
        Platform.OS === 'android'
          ? 'highTextContrastChanged'
          : 'darkerSystemColorsChanged',
      ],
    ];
    const subscriptions = signals.map(([key, read, event]) => {
      const update = (value) => {
        if (active) setPreferences((current) => ({ ...current, [key]: value }));
      };
      if (AccessibilityInfo[read])
        AccessibilityInfo[read]()
          .then(update)
          .catch(() => {});
      else update(false);
      if (Platform.OS === 'android' && key === 'reduceTransparency')
        return null;
      return AccessibilityInfo.addEventListener(event, update);
    });
    return () => {
      active = false;
      subscriptions.forEach((subscription) => subscription?.remove());
    };
  }, []);
  return (
    <Preferences.Provider value={preferences}>{children}
      {Platform.OS === 'ios' && <InputAccessoryView nativeID="truehand-number-keyboard"><Material><View style={{ alignItems: 'flex-end', paddingHorizontal: 12 }}><Button variant="plain" onPress={() => Keyboard.dismiss()}>Done</Button></View></Material></InputAccessoryView>}
    </Preferences.Provider>
  );
}
export const useAccessibility = () => useContext(Preferences);
export const Text = forwardRef(function Text({ style, ...props }, ref) {
  return <NativeText ref={ref} {...props} style={[styles.text, style]} />;
});
// Shared defaults also keep the smaller operations screens legible and tappable.
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export const TouchableOpacity = forwardRef(function TouchableOpacity(
  { style, disabled, onPressIn, onPressOut, activeOpacity = 0.7, pressScale = 0.985, children, ...props },
  ref,
) {
  const scale = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);
  const { reduceMotion } = useAccessibility();
  useEffect(() => {
    if (disabled || reduceMotion) { scale.stopAnimation(); scale.setValue(1); setPressed(false); }
  }, [disabled, reduceMotion, scale]);
  useEffect(() => () => scale.stopAnimation(), [scale]);
  const animate = (value) => {
    if (!reduceMotion) Animated.spring(scale, { toValue: value, ...motion, useNativeDriver: true }).start();
  };
  return (
    <AnimatedPressable
      ref={ref}
      accessibilityRole="button"
      hitSlop={4}
      {...props}
      disabled={disabled}
      accessibilityState={{ ...props.accessibilityState, disabled: !!disabled }}
      onPressIn={(event) => { setPressed(true); animate(pressScale); onPressIn?.(event); }}
      onPressOut={(event) => { setPressed(false); animate(1); onPressOut?.(event); }}
      style={[styles.touch, style, { opacity: disabled ? 0.42 : pressed ? activeOpacity : 1, transform: [...(StyleSheet.flatten(style)?.transform || []), { scale }] }]}
    >{children}</AnimatedPressable>
  );
});
export const TextInput = forwardRef(function TextInput(
  { style, onFocus, onBlur, multiline, borderless = false, ...props },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const { highContrast } = useAccessibility();
  return (
    <NativeInput
      ref={ref}
      placeholderTextColor={colors.outline}
      selectionColor={colors.primary}
      textAlignVertical={multiline ? 'top' : 'center'}
      multiline={multiline}
      inputAccessoryViewID={Platform.OS === 'ios' && ['number-pad', 'decimal-pad', 'phone-pad'].includes(props.keyboardType) ? 'truehand-number-keyboard' : undefined}
      {...props}
      onFocus={(event) => { setFocused(true); onFocus?.(event); }}
      onBlur={(event) => { setFocused(false); onBlur?.(event); }}
      style={[styles.input, multiline && { minHeight: 112 }, style, highContrast && !borderless && { borderColor: colors.charcoal, borderWidth: 2 }, focused && { borderColor: colors.primary }]}
    />
  );
});
export function Material({ style, children }) {
  const { reduceTransparency, highContrast } = useAccessibility();
  if (reduceTransparency || highContrast || Platform.OS === 'android') {
    return (
      <View
        style={[
          styles.materialSolid,
          highContrast && styles.contrastBorder,
          style,
        ]}
      >
        {children}
      </View>
    );
  }
  return (
    <BlurView tint="light" intensity={80} style={[styles.material, style]}>
      {children}
    </BlurView>
  );
}
export const PressableScale = forwardRef(function PressableScale(props, ref) {
  return <TouchableOpacity {...props} ref={ref} pressScale={0.975} />;
});
export function Button({
  children,
  icon,
  variant = 'primary',
  busy,
  disabled,
  style,
  ...props
}) {
  return (
    <PressableScale
      accessibilityLabel={typeof children === 'string' ? children : undefined}
      {...props}
      accessibilityState={{ ...props.accessibilityState, busy: !!busy }}
      disabled={disabled || busy}
      style={[
        styles.button,
        variant === 'secondary' && styles.secondaryButton,
        variant === 'plain' && styles.plainButton,
        style,
      ]}
    >
      <View style={styles.buttonContent}>
        {busy ? (
          <ActivityIndicator
            color={variant === 'primary' ? '#fff' : colors.primary}
          />
        ) : (
          <>
            {icon && (
              <Ionicons
                name={icon}
                size={20}
                color={variant === 'primary' ? '#fff' : colors.primary}
              />
            )}
            <Text
              style={[
                typography.labelMd,
                {
                  textAlign: 'center',
                  color: variant === 'primary' ? '#fff' : colors.primary,
                },
              ]}
            >
              {children}
            </Text>
          </>
        )}
      </View>
    </PressableScale>
  );
}
export function IconButton({ icon, label, onPress, style, ...props }) {
  return (
    <TouchableOpacity
      {...props}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.iconButton, style]}
    >
      <Ionicons name={icon} size={23} color={colors.primary} />
    </TouchableOpacity>
  );
}
export function Header({ navigation, title, back = true, right, compactOpacity, onTop, onLayout }) {
  return (
    <Material style={styles.header}>
      <View onLayout={onLayout} style={styles.headerContent}>
      <View style={styles.headerSide}>
        {back && navigation?.canGoBack?.() && (
          <IconButton
            icon="chevron-back"
            label="Go back"
            onPress={() => navigation.goBack()}
          />
        )}
      </View>
      <TouchableOpacity accessibilityLabel="Scroll to top" onPress={onTop} style={{ flex: 1, alignItems: 'center' }} pressScale={1}>
        <Animated.View style={{ opacity: compactOpacity ? Animated.subtract(1, compactOpacity) : 0, position: 'absolute' }}>
          <Text style={styles.headerTitle}>TrueHand</Text>
        </Animated.View>
        <Animated.View style={{ opacity: compactOpacity || 1 }}><Text numberOfLines={1} style={styles.headerTitle}>{title}</Text></Animated.View>
      </TouchableOpacity>
      <View style={[styles.headerSide, { alignItems: 'flex-end' }]}>
        {right}
      </View>
      </View>
    </Material>
  );
}
export const Screen = forwardRef(function Screen({
  navigation,
  title,
  subtitle,
  children,
  footer,
  back = true,
  right,
  contentStyle,
  refreshControl,
  largeTitle = true,
  keyboard = true,
  onRefresh,
  refreshing,
  scrollKey,
  listData,
  renderItem,
  keyExtractor,
  listColumns = 1,
  listFooter,
  overlay,
  onScroll,
}, ref) {
  const tabHeight = useContext(BottomTabBarHeightContext) || 0;
  const insets = useSafeAreaInsets();
  const { reduceMotion } = useAccessibility();
  const scrollRef = useRef(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [headerHeight, setHeaderHeight] = useState(52);
  const [pulling, setPulling] = useState(false);
  useScrollToTop(scrollRef);
  React.useImperativeHandle(ref, () => ({
    scrollTo: (options) => listData ? scrollRef.current?.scrollToOffset({ offset: options.y || 0, animated: options.animated ?? !reduceMotion }) : scrollRef.current?.scrollTo(options),
    scrollToEnd: () => scrollRef.current?.scrollToEnd({ animated: !reduceMotion }),
  }), [listData, reduceMotion]);
  useEffect(() => {
    scrollY.setValue(0);
    if (listData) scrollRef.current?.scrollToOffset({ offset: 0, animated: false });
    else scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [scrollKey]);
  const toTop = () => listData ? scrollRef.current?.scrollToOffset({ offset: 0, animated: !reduceMotion }) : scrollRef.current?.scrollTo({ y: 0, animated: !reduceMotion });
  const header = <View style={{ gap: 24, paddingBottom: listData ? 24 : 0 }}>
    {largeTitle && <View style={{ gap: 7, marginBottom: 6 }}>
      <Text accessibilityRole="header" style={typography.headlineLg}>{title}</Text>
      {!!subtitle && <Text style={styles.secondaryText}>{subtitle}</Text>}
    </View>}{children}
  </View>;
  const scrollProps = {
    ref: scrollRef,
    keyboardShouldPersistTaps: 'handled',
    keyboardDismissMode: Platform.OS === 'ios' ? 'interactive' : 'on-drag',
    automaticallyAdjustKeyboardInsets: false,
    contentInsetAdjustmentBehavior: 'never',
    directionalLockEnabled: true,
    decelerationRate: 'normal',
    scrollEventThrottle: 16,
    scrollIndicatorInsets: { top: headerHeight, bottom: tabHeight + insets.bottom },
    onScroll: Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true, listener: onScroll }),
    refreshControl: refreshControl || (onRefresh ? <RefreshControl refreshing={refreshing ?? pulling} tintColor={colors.primary} onRefresh={async () => { if (pulling) return; setPulling(true); try { await onRefresh(); } finally { setPulling(false); } }} /> : undefined),
    contentContainerStyle: [styles.content, { paddingTop: headerHeight + 12, paddingBottom: (tabHeight || insets.bottom) + 28 }, contentStyle],
  };
  const Wrapper = keyboard ? KeyboardAvoidingView : View;
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.page}>
      <Wrapper
        style={styles.page}
        behavior={
          keyboard ? (Platform.OS === 'ios' ? 'padding' : 'height') : undefined
        }
      >
        {listData ? <Animated.FlatList {...scrollProps} key={listColumns} data={listData} renderItem={renderItem} keyExtractor={keyExtractor}
          numColumns={listColumns} columnWrapperStyle={listColumns > 1 ? { gap: 12 } : undefined}
          ItemSeparatorComponent={() => <View style={{ height: 16 }} />} ListHeaderComponent={header}
          ListFooterComponent={listFooter ? <View style={{ gap: 24, paddingTop: 24 }}>{listFooter}</View> : null}
          initialNumToRender={8} maxToRenderPerBatch={6} windowSize={7} removeClippedSubviews={false} /> :
          <Animated.ScrollView {...scrollProps}>{header}{listFooter}</Animated.ScrollView>}
        <Header navigation={navigation} title={title} back={back} right={right} onTop={toTop}
          onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}
          compactOpacity={largeTitle ? scrollY.interpolate({ inputRange: [28, 92], outputRange: [0, 1], extrapolate: 'clamp' }) : undefined} />
        {footer && (
          <Material
            style={[
              styles.footer,
              tabHeight > 0 && { paddingBottom: tabHeight + 12 },
            ]}
          >
            <SafeAreaView edges={tabHeight > 0 ? [] : ['bottom']}>
              {footer}
            </SafeAreaView>
          </Material>
        )}
      </Wrapper>
      {overlay}
    </SafeAreaView>
  );
});
export function Section({ title, action, onAction, children }) {
  return (
    <View style={{ gap: 12 }}>
      {(title || action) && (
        <View style={styles.sectionHeading}>
          <Text
            accessibilityRole="header"
            style={[typography.headlineMd, { flex: 1 }]}
          >
            {title}
          </Text>
          {action && (
            <TouchableOpacity onPress={onAction}>
              <Text style={styles.link}>{action}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      {children}
    </View>
  );
}
export function Group({ children, style }) {
  const { highContrast } = useAccessibility();
  return <View style={[styles.group, highContrast && { borderWidth: 1, borderColor: colors.charcoal }, style]}>{children}</View>;
}
export function Row({
  icon,
  title,
  subtitle,
  onPress,
  destructive,
  last,
  trailing,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.row, !last && styles.rowSeparator]}
    >
      {icon && (
        <View
          style={[
            styles.rowIcon,
            destructive && { backgroundColor: colors['error-container'] },
          ]}
        >
          <Ionicons
            name={icon}
            size={20}
            color={destructive ? colors.error : colors.primary}
          />
        </View>
      )}
      <View style={{ flex: 1, gap: 3 }}>
        <Text
          style={{
            fontWeight: '500',
            color: destructive ? colors.error : colors.charcoal,
          }}
        >
          {title}
        </Text>
        {!!subtitle && (
          <Text style={[typography.labelSm, styles.secondaryText]}>
            {subtitle}
          </Text>
        )}
      </View>
      {trailing || (
        <Ionicons name="chevron-forward" size={17} color={colors.outline} />
      )}
    </TouchableOpacity>
  );
}
export function Notice({ children, error, onRetry }) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!children) { opacity.setValue(0); return; }
    const animation = Animated.timing(opacity, { toValue: 1, duration: 140, useNativeDriver: true }); animation.start();
    if (Platform.OS === 'ios' && typeof children === 'string') AccessibilityInfo.announceForAccessibility(children);
    return () => animation.stop();
  }, [children, opacity]);
  if (!children) return null;
  return (
    <Animated.View
      style={[
        styles.notice,
        { opacity },
        error && { backgroundColor: colors['error-container'] },
      ]}
    >
      <Ionicons
        name={error ? 'alert-circle-outline' : 'checkmark-circle-outline'}
        size={21}
        color={error ? colors.error : colors.primary}
      />
      <View style={{ flex: 1, gap: 4 }}>
        <Text
          accessibilityRole={error ? 'alert' : undefined}
          accessibilityLiveRegion="polite"
          style={{
            fontSize: 15,
            lineHeight: 21,
            color: error ? colors.error : colors.primary,
          }}
        >
          {children}
        </Text>
        {onRetry && (
          <TouchableOpacity onPress={onRetry}>
            <Text style={styles.link}>Try again</Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
}
export function EmptyState({
  icon = 'bag-handle-outline',
  title,
  message,
  action,
  onAction,
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={34} color={colors.primary} />
      </View>
      <Text style={[typography.headlineMd, { textAlign: 'center' }]}>
        {title}
      </Text>
      {!!message && (
        <Text style={[styles.secondaryText, { textAlign: 'center' }]}>
          {message}
        </Text>
      )}
      {action && (
        <Button
          onPress={onAction}
          style={{ alignSelf: 'stretch', marginTop: 12 }}
        >
          {action}
        </Button>
      )}
    </View>
  );
}
export const Field = forwardRef(function Field(
  { label, hint, error, secureTextEntry, ...props },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const { highContrast } = useAccessibility();
  return (
    <View style={{ gap: 7 }}>
      <Text style={typography.labelMd}>{label}</Text>
      <View
        style={[
          styles.field,
          highContrast && { borderColor: colors.charcoal, borderWidth: 2 },
          focused && { borderColor: colors.primary },
          error && { borderColor: colors.error },
        ]}
      >
        <TextInput
          ref={ref}
          borderless
          accessibilityLabel={label}
          {...props}
          accessibilityHint={[props.accessibilityHint, error || hint].filter(Boolean).join('. ')}
          secureTextEntry={secureTextEntry && !visible}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          style={[styles.fieldInput, props.style]}
        />
        {secureTextEntry && (
          <IconButton
            icon={visible ? 'eye-off-outline' : 'eye-outline'}
            label={visible ? 'Hide password' : 'Show password'}
            onPress={() => setVisible(!visible)}
          />
        )}
      </View>
      {(hint || error) && (
        <Text
          accessibilityRole={error ? 'alert' : undefined}
          style={[
            typography.labelSm,
            { color: error ? colors.error : colors.outline },
          ]}
        >
          {error || hint}
        </Text>
      )}
    </View>
  );
});
export function SearchField({
  value,
  onChangeText,
  placeholder = 'Search handmade pieces',
  ...props
}) {
  const { highContrast } = useAccessibility();
  return (
    <View style={[styles.search, highContrast && { borderColor: colors.charcoal, borderWidth: 2 }]}>
      <Ionicons name="search" size={20} color={colors.outline} />
      <TextInput
        borderless
        accessibilityLabel="Search products"
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        {...props}
        style={styles.searchInput}
      />
      {!!value && (
        <IconButton
          icon="close-circle"
          label="Clear search"
          onPress={() => onChangeText('')}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  text: { ...typography.bodyMd, color: colors.charcoal },
  touch: { minHeight: 44, justifyContent: 'center' },
  disabled: { opacity: 0.42 },
  page: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: 20,
    paddingTop: 12,
    paddingBottom: 36,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    flexGrow: 1,
  },
  material: { backgroundColor: 'rgba(250,251,248,0.55)' },
  materialSolid: { backgroundColor: '#FAFBF8' },
  contrastBorder: { borderWidth: 1, borderColor: colors.charcoal },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerContent: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  headerSide: { width: 48 },
  headerTitle: {
    ...typography.labelMd,
    textAlign: 'center',
    color: colors.primary,
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  button: {
    minHeight: 54,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: radii.medium,
    backgroundColor: colors.primary,
  },
  secondaryButton: { backgroundColor: '#E6EFE8' },
  plainButton: { backgroundColor: 'transparent' },
  buttonContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryText: { color: colors.outline },
  link: { ...typography.labelMd, color: colors.primary },
  group: {
    backgroundColor: '#fff',
    borderRadius: radii.medium,
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 12,
  },
  rowSeparator: {
    borderBottomColor: colors.separator,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowIcon: {
    backgroundColor: '#E6EFE8',
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  notice: {
    padding: 14,
    borderRadius: radii.small,
    backgroundColor: '#E6EFE8',
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  empty: {
    paddingVertical: 32,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 12,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: '#E6EFE8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  footer: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 12 },
  input: {
    ...typography.bodyMd,
    color: colors.charcoal,
    backgroundColor: '#fff',
    minHeight: 50,
    padding: 14,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: colors['outline-variant'],
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors['outline-variant'],
    backgroundColor: '#fff',
    borderRadius: radii.small,
    overflow: 'hidden',
  },
  fieldInput: {
    flex: 1,
    minWidth: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9EDE6',
    paddingLeft: 14,
    paddingRight: 4,
    borderRadius: 14,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    borderWidth: 0,
    paddingHorizontal: 10,
    backgroundColor: 'transparent',
    minHeight: 48,
  },
});
