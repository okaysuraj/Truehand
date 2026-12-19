import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import {
  Screen,
  Text,
  Field,
  Button,
  Notice,
  EmptyState,
} from '../../components/ui';
import { useAuthStore } from '../../store/useAuthStore';
import { colors, typography } from '../../theme/theme';

function extractCode(input) {
  const value = (input || '').trim();
  if (!value) return '';
  if (!value.includes('://') && !value.includes('?')) return value;
  try {
    const query = value.split('?')[1]?.split('#')[0] || '';
    const params = new URLSearchParams(query);
    return (params.get('oobCode') || params.get('token') || '').trim();
  } catch {
    return value;
  }
}

export default function OTPVerificationScreen({ navigation, route }) {
  const verifyEmail = useAuthStore((state) => state.verifyEmail);
  const email = route?.params?.email;
  const linkToken = extractCode(
    route?.params?.oobCode || route?.params?.token || '',
  );
  const [manualInput, setManualInput] = useState('');
  const [status, setStatus] = useState(
    linkToken ? 'verifying' : 'waiting',
  );
  const [message, setMessage] = useState(
    linkToken
      ? 'Verifying your email link…'
      : email
        ? `We sent a verification link to ${email}. Open the link to activate your account.`
        : 'Open the verification link sent to your email, then return to sign in.',
  );
  const [error, setError] = useState('');
  const requestRef = useRef(null);

  const runVerification = async (rawCode) => {
    const code = extractCode(rawCode);
    if (!code) {
      setError('Paste the verification link or code from your email.');
      return;
    }
    setError('');
    setStatus('verifying');
    setMessage('Verifying your email link…');
    try {
      await verifyEmail(code);
      setStatus('verified');
      setMessage('Email verified successfully. You can now sign in.');
    } catch (failure) {
      setStatus('failed');
      setError(
        failure?.message ||
          'This verification link could not be verified. Request a new link and try again.',
      );
      setMessage('Verification failed.');
    }
  };

  useEffect(() => {
    if (!linkToken) return;
    if (requestRef.current === linkToken) return;
    requestRef.current = linkToken;
    runVerification(linkToken);
  }, [linkToken]);

  const openMail = () => {
    Linking.openURL('mailto:').catch(() => {});
  };

  return (
    <Screen
      navigation={navigation}
      title={linkToken || status === 'verified' ? 'Email verification' : 'Check your inbox'}
      subtitle="Verify your email link to activate your TrueHand account."
      keyboard
      contentStyle={{ gap: 20 }}
    >
      <Notice error>{error}</Notice>

      {status === 'verifying' ? (
        <View
          style={{
            padding: 32,
            backgroundColor: '#fff',
            borderRadius: 16,
            alignItems: 'center',
            gap: 14,
          }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[typography.bodyMd, { textAlign: 'center', color: colors['on-surface-variant'] }]}>
            {message}
          </Text>
        </View>
      ) : status === 'verified' ? (
        <EmptyState
          icon="checkmark-circle-outline"
          title="Email verified"
          message={message}
          action="Go to sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : (
        <>
          <EmptyState
            icon={status === 'failed' ? 'alert-circle-outline' : 'mail-open-outline'}
            title={status === 'failed' ? 'Verification incomplete' : 'You’re almost here.'}
            message={message}
          />

          <View
            style={{
              padding: 16,
              backgroundColor: '#fff',
              borderRadius: 16,
              gap: 12,
            }}
          >
            <Field
              label="Have a verification link or code?"
              placeholder="Paste link or oobCode from your email"
              autoCapitalize="none"
              autoCorrect={false}
              value={manualInput}
              onChangeText={(value) => {
                setManualInput(value);
                if (error) setError('');
              }}
            />
            <Button
              variant="secondary"
              disabled={!manualInput.trim()}
              onPress={() => runVerification(manualInput)}
            >
              Verify email
            </Button>
          </View>

          <View style={{ gap: 12 }}>
            <Button onPress={() => navigation.navigate('Login')}>
              Return to sign in
            </Button>
            <Button variant="secondary" icon="mail-outline" onPress={openMail}>
              Open mail app
            </Button>
          </View>

          <View
            style={{
              padding: 16,
              backgroundColor: '#fff',
              borderRadius: 16,
              gap: 6,
            }}
          >
            <Text style={[typography.labelMd, { color: colors.primary }]}>
              Didn’t receive the email?
            </Text>
            <Text style={{ ...typography.bodySm, color: colors.outline }}>
              Check your spam or junk folder. Verification links typically arrive within 1 to 2 minutes.
            </Text>
          </View>
        </>
      )}
    </Screen>
  );
}
