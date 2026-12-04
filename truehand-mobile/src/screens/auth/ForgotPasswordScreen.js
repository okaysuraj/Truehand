import React, { useState } from 'react';
import { View, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Screen, Field, Button, Notice, EmptyState } from '../../components/ui';
import { authService } from '../../services/authService';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function send() {
    Keyboard.dismiss();
    if (busy || !email.trim()) return;
    setBusy(true);
    setError('');
    try {
      await authService.forgotPassword({ email: email.trim() });
      setSent(true);
    } catch (failure) {
      setError(
        failure.message ||
          'Unable to send the recovery email. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      navigation={navigation}
      title="A fresh start."
      subtitle="We’ll email you a link to reset your password."
      keyboard
      contentStyle={{ gap: 20 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ gap: 20 }}>
          <Notice error>{error}</Notice>
          {sent ? (
            <View style={{ gap: 16 }}>
              <EmptyState
                icon="mail-outline"
                title="Check your inbox"
                message={
                  'Open the recovery link sent to ' +
                  email.trim() +
                  ', then come back to sign in.'
                }
                action="Back to sign in"
                onAction={() => navigation.navigate('Login')}
              />
              <Button
                variant="secondary"
                onPress={() => {
                  setSent(false);
                  setError('');
                }}
              >
                Use a different email address
              </Button>
            </View>
          ) : (
            <>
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
                returnKeyType="send"
                onSubmitEditing={send}
              />
              <View style={{ gap: 12, marginTop: 4 }}>
                <Button busy={busy} disabled={!email.trim()} onPress={send}>
                  Send reset link
                </Button>
                <Button
                  variant="plain"
                  onPress={() => navigation.navigate('Login')}
                  style={{ minHeight: 44, justifyContent: 'center' }}
                >
                  Remember your password? Sign in
                </Button>
              </View>
            </>
          )}
        </View>
      </TouchableWithoutFeedback>
    </Screen>
  );
}
