import React, { useRef, useState } from 'react';
import { View, Switch, Keyboard, TouchableWithoutFeedback } from 'react-native';
import {
  Screen,
  Text,
  Field,
  Button,
  Notice,
  TouchableOpacity,
} from '../../components/ui';
import { useAuthStore } from '../../store/useAuthStore';
import { colors } from '../../theme/theme';

export default function RegisterScreen({ navigation }) {
  const register = useAuthStore((state) => state.register);
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const update = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError('');
  };

  async function submit() {
    Keyboard.dismiss();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const [firstName, ...rest] = form.fullName.trim().split(/\s+/);
      await register({
        firstName,
        lastName: rest.join(' '),
        email: form.email.trim(),
        password: form.password,
        role: 'CUSTOMER',
      });
      navigation.replace('OTPVerification', { email: form.email.trim() });
    } catch (failure) {
      setError(
        failure.message || 'Unable to create your account. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      navigation={navigation}
      title="Find your people."
      subtitle="Join a community that values the handmade."
      keyboard
      contentStyle={{ gap: 20 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ gap: 20 }}>
          <Notice error>{error}</Notice>
          <Field
            label="Full name"
            placeholder="Your name"
            value={form.fullName}
            onChangeText={update('fullName')}
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
          />
          <Field
            ref={emailRef}
            label="Email address"
            placeholder="you@example.com"
            value={form.email}
            onChangeText={update('email')}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <Field
            ref={passwordRef}
            label="Password"
            placeholder="Create a password"
            hint="Use at least 8 characters."
            value={form.password}
            onChangeText={update('password')}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={submit}
          />
          <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityLabel="Accept terms and privacy policy"
            accessibilityState={{ checked: accepted }}
            onPress={() => setAccepted(!accepted)}
            style={{
              flexDirection: 'row',
              gap: 14,
              alignItems: 'center',
              minHeight: 44,
              paddingVertical: 6,
            }}
          >
            <Switch
              accessibilityLabel="Accept terms and privacy policy"
              value={accepted}
              onValueChange={setAccepted}
              trackColor={{ true: colors.primary }}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, color: colors.outline, lineHeight: 20 }}>
                I agree to the terms and privacy policy.
              </Text>
            </View>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Feature', { feature: 'terms' })}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={{ color: colors.primary, fontWeight: '500' }}>Read terms</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Feature', { feature: 'privacy' })}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={{ color: colors.primary, fontWeight: '500' }}>Privacy policy</Text>
            </TouchableOpacity>
          </View>
          <View style={{ gap: 12, marginTop: 4 }}>
            <Button
              busy={busy}
              disabled={
                !accepted ||
                !form.fullName.trim() ||
                !form.email.trim() ||
                form.password.length < 8
              }
              onPress={submit}
            >
              Create account
            </Button>
            <Button
              variant="plain"
              onPress={() => navigation.navigate('Login')}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              Already a member? Sign in
            </Button>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Screen>
  );
}
