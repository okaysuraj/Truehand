import React, { useRef, useState } from 'react';
import { View, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Screen, Field, Button, Notice, EmptyState } from '../../components/ui';
import { authService } from '../../services/authService';

export default function ResetPasswordScreen({ navigation, route }) {
  const [token, setToken] = useState(
    route?.params?.oobCode || route?.params?.token || '',
  );
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  async function reset() {
    Keyboard.dismiss();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await authService.resetPassword({ token: token.trim(), password });
      setSaved(true);
    } catch (failure) {
      setError(
        failure.message ||
          'This recovery code could not be used. Request a new reset link.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      navigation={navigation}
      title="Your new password."
      subtitle="Choose a password to keep your account secure."
      keyboard
      contentStyle={{ gap: 20 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ gap: 20 }}>
          <Notice error>{error}</Notice>
          {saved ? (
            <EmptyState
              icon="checkmark-circle-outline"
              title="You’re all set"
              message="Your new password is ready to use."
              action="Sign in"
              onAction={() => navigation.navigate('Login')}
            />
          ) : (
            <>
              <Field
                label="Recovery code"
                placeholder="Code from your recovery link"
                value={token}
                onChangeText={(val) => {
                  setToken(val);
                  if (error) setError('');
                }}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
              <Field
                ref={passwordRef}
                label="New password"
                placeholder="At least 8 characters"
                hint="Use at least 8 characters."
                value={password}
                onChangeText={(val) => {
                  setPassword(val);
                  if (error) setError('');
                }}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
                onSubmitEditing={() => confirmRef.current?.focus()}
              />
              <Field
                ref={confirmRef}
                label="Confirm new password"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChangeText={(val) => {
                  setConfirmPassword(val);
                  if (error) setError('');
                }}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={reset}
              />
              <View style={{ gap: 12, marginTop: 4 }}>
                <Button
                  busy={busy}
                  disabled={!token.trim() || password.length < 8 || !confirmPassword}
                  onPress={reset}
                >
                  Save new password
                </Button>
                <Button
                  variant="plain"
                  onPress={() => navigation.navigate('ForgotPassword')}
                  style={{ minHeight: 44, justifyContent: 'center' }}
                >
                  Request a new reset link
                </Button>
              </View>
            </>
          )}
        </View>
      </TouchableWithoutFeedback>
    </Screen>
  );
}
