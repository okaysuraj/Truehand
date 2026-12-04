import React, { useEffect, useRef, useState } from 'react';
import { AppState, View, Animated, StyleSheet } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Screen, Text, Button, Field, Notice, TouchableOpacity, useAccessibility } from './ui';
import Ionicons from './ui/Icon';
import { nativeVoiceRecognition } from '../services/voice-recognition';
import { createVoiceSearchHook } from '../../../shared/voice-search';
import { colors, typography } from '../theme/theme';

const useVoiceSearch = createVoiceSearchHook(React, nativeVoiceRecognition);

export default function VoiceSearch({ navigation }) {
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(
    AppState.currentState === 'active',
  );
  const voice = useVoiceSearch(focused && foreground);
  const { reduceMotion } = useAccessibility();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (value) =>
      setForeground(value === 'active'),
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let anim;
    if (voice.listening && !reduceMotion) {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.15,
            duration: 650,
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration: 650,
            useNativeDriver: true,
          }),
        ]),
      );
      anim.start();
    } else {
      pulse.setValue(1);
    }
    return () => anim?.stop();
  }, [voice.listening, reduceMotion, pulse]);

  const search = () => {
    if (!voice.query.trim()) return;
    navigation.navigate('Feature', {
      feature: 'catalog',
      search: voice.query.trim(),
    });
  };

  return (
    <Screen
      navigation={navigation}
      title="Voice search"
      subtitle="Speak a craft name, material, or style."
      keyboard
      contentStyle={{ gap: 20 }}
    >
      <Notice error>{voice.error}</Notice>

      <View style={styles.card}>
        <View style={{ alignItems: 'center', paddingVertical: 18, gap: 16 }}>
          <Animated.View
            style={[
              styles.micCircle,
              voice.listening && styles.micCircleActive,
              { transform: [{ scale: pulse }] },
            ]}
          >
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={
                voice.listening ? 'Stop listening' : 'Start voice input'
              }
              disabled={voice.busy}
              onPress={voice.toggle}
              style={styles.micButton}
            >
              <Ionicons
                name={voice.listening ? 'mic' : 'mic-outline'}
                size={36}
                color={voice.listening ? '#fff' : colors.primary}
              />
            </TouchableOpacity>
          </Animated.View>
          <Text
            accessibilityLiveRegion="polite"
            style={[
              typography.headlineMd,
              {
                color: voice.listening ? colors.primary : colors.charcoal,
                textAlign: 'center',
              },
            ]}
          >
            {voice.busy
              ? 'Preparing microphone…'
              : voice.listening
                ? 'Listening… speak now'
                : 'Tap to speak'}
          </Text>
          <Text
            style={[
              styles.body,
              { color: colors.outline, textAlign: 'center', paddingHorizontal: 16 },
            ]}
          >
            Speech recognition converts your spoken query into editable search keywords.
          </Text>
        </View>
      </View>

      <Field
        label="Recognized search text"
        accessibilityLabel="Recognized search text"
        placeholder="e.g. ceramic bowls, linen napkins"
        maxLength={200}
        value={voice.query}
        onChangeText={voice.setQuery}
        returnKeyType="search"
        onSubmitEditing={search}
      />

      <View style={{ gap: 12 }}>
        <Button
          icon="search"
          disabled={!voice.query.trim()}
          onPress={search}
        >
          Search catalog
        </Button>
        <Button
          variant="plain"
          onPress={() =>
            navigation.navigate('Feature', {
              feature: 'catalog',
            })
          }
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          Browse all categories
        </Button>
      </View>

      <View style={styles.tips}>
        <Text style={[typography.labelSm, { color: colors.outline }]}>
          Try saying:
        </Text>
        <Text style={{ fontStyle: 'italic', color: colors.primary }}>
          "Hand-thrown ceramic vase" · "Indigo woven cotton throw" · "Brass tea light holder"
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EDEFEA',
    alignItems: 'center',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
  },
  micCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8EDE3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  micCircleActive: {
    backgroundColor: colors.primary,
  },
  micButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tips: {
    padding: 16,
    backgroundColor: '#EAEFE9',
    borderRadius: 16,
    gap: 6,
  },
});
