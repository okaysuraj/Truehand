import React from 'react';
import { View, Linking } from 'react-native';
import { Screen, Text, Button, EmptyState } from '../../components/ui';
import { colors, typography } from '../../theme/theme';

export default function OTPVerificationScreen({ navigation, route }) {
  const email = route?.params?.email;

  const openMail = () => {
    Linking.openURL('mailto:').catch(() => {});
  };

  return (
    <Screen
      navigation={navigation}
      title="Check your inbox"
      subtitle="Verify your email to continue."
      contentStyle={{ gap: 24 }}
    >
      <EmptyState
        icon="mail-open-outline"
        title="You’re almost here."
        message={
          email
            ? `We sent a verification link to ${email}. Open the link to activate your account.`
            : 'Open the verification link in your email, then return to sign in.'
        }
      />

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
          marginTop: 8,
        }}
      >
        <Text style={[typography.labelMd, { color: colors.primary }]}>
          Didn’t receive the email?
        </Text>
        <Text style={{ fontSize: 14, lineHeight: 20, color: colors.outline }}>
          Please check your spam or junk folder. Verification links typically arrive within 1 to 2 minutes.
        </Text>
      </View>
    </Screen>
  );
}
