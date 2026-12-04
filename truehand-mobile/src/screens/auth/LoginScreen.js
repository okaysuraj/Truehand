import React, { useRef, useState } from 'react';
import { View, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Screen, Text, Field, Button, Notice } from '../../components/ui';
import { useAuthStore } from '../../store/useAuthStore';
import { colors, typography } from '../../theme/theme';

export default function LoginScreen({ navigation }) {
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const passwordRef = useRef(null);

  const submit = async () => {
    Keyboard.dismiss();
    if (busy || !email.trim() || !password) return;
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
      navigation.navigate('MainTabs', { screen: 'Profile' });
    } catch (failure) {
      setError(failure.message || 'Please check your email and password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      navigation={navigation}
      title="Welcome back."
      subtitle="A world of handmade, just for you."
      keyboard
      contentStyle={{ gap: 20 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ gap: 20 }}>
          <View style={{ paddingVertical: 12, gap: 10 }}>
            <Text style={[typography.displayLg, { color: colors.primary }]}>
              A little closer{'\n'}to the craft.
            </Text>
            <Text style={{ color: colors.outline, fontSize: 16, lineHeight: 22 }}>
              Sign in to save the pieces you love and follow their journey home.
            </Text>
          </View>
          <Notice error>{error}</Notice>
          <Field
            label="Email address"
            placeholder="you@example.com"
            value={email}
            onChangeText={(val) => {
              setEmail(val);
              if (error) setError('');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <Field
            ref={passwordRef}
            label="Password"
            placeholder="Your password"
            value={password}
            onChangeText={(val) => {
              setPassword(val);
              if (error) setError('');
            }}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
          />
          <View style={{ alignItems: 'flex-end' }}>
            <Button
              variant="plain"
              onPress={() => navigation.navigate('ForgotPassword')}
              style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 }}
            >
              Forgot password?
            </Button>
          </View>
          <View style={{ gap: 12, marginTop: 4 }}>
            <Button
              busy={busy}
              disabled={!email.trim() || !password}
              onPress={submit}
            >
              Sign in
            </Button>
            <Button
              variant="secondary"
              onPress={() => navigation.navigate('Register')}
            >
              Create an account
            </Button>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Screen>
  );
}
