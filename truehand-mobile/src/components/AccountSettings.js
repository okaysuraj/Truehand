import React, { useState } from 'react';
import { View, Switch, StyleSheet, Alert, Platform } from 'react-native';
import { sendPasswordResetEmail, sendEmailVerification } from 'firebase/auth';
import {
  Screen,
  Text,
  Button,
  Group,
  Row,
  Section,
  Notice,
  EmptyState,
  useAccessibility,
} from './ui';
import { LoadingState, StatusPill } from './ui/Feedback';
import Icon from './ui/Icon';
import { auth } from '../config/firebase';
import { useAuthStore } from '../store/useAuthStore';
import api from '../services/api';
import settings from '../../../shared/account-settings.json';
import { createPushRegistrationHook } from '../../../shared/push-registration';
import { pushAdapter } from '../services/pushRegistration';
import {
  createAccountSettingsHook,
  updatePreference,
} from '../../../shared/account-settings';
import { colors, typography, radii } from '../theme/theme';
import { readableLabel } from './marketplace/presentation';

const usePush = createPushRegistrationHook(React, pushAdapter);
const useSettings = createAccountSettingsHook(React, api);

export default function AccountSettings({ section, navigation }) {
  const user = useAuthStore((state) => state.user);
  const { preferences, error, loading, busy, save, retry } = useSettings(
    user?.id,
  );
  const [notice, setNotice] = useState('');
  const [securityError, setSecurityError] = useState('');
  const [sending, setSending] = useState(false);
  const { highContrast } = useAccessibility();
  const push = usePush(user?.id);

  async function performSecurityAction(action) {
    if (sending) return;
    setSending(true);
    setNotice('');
    setSecurityError('');
    try {
      if (!auth.currentUser) throw new Error('Please sign in again.');
      if (action === 'reset') {
        await sendPasswordResetEmail(auth, auth.currentUser.email);
        setNotice('Password reset email dispatched. Please check your inbox.');
      } else {
        await sendEmailVerification(auth.currentUser);
        setNotice('Verification email dispatched. Please check your inbox.');
      }
    } catch (failure) {
      setSecurityError(
        failure.message || 'Unable to complete this security request. Please retry.',
      );
    } finally {
      setSending(false);
    }
  }

  function confirmSecurity(action) {
    const isReset = action === 'reset';
    const title = isReset ? 'Reset password' : 'Email verification';
    const message = isReset
      ? `Send a password reset link to ${user?.email}?`
      : `Send an email verification link to ${user?.email}?`;

    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        performSecurityAction(action);
      }
    } else {
      Alert.alert(title, message, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send email',
          onPress: () => performSecurityAction(action),
        },
      ]);
    }
  }

  const title =
    section === 'security'
      ? settings.securityTitle
      : section === 'region'
        ? settings.regionTitle
        : section === 'notifications'
          ? settings.notificationTitle
          : settings.title;

  return (
    <Screen
      navigation={navigation}
      title={title}
      subtitle={!section ? 'Preferences, alerts & security' : undefined}
      onRefresh={user ? retry : undefined}
      refreshing={loading}
    >
      {!user ? (
        <EmptyState
          icon="settings-outline"
          title="Account preferences"
          message="Sign in to customize notifications, region, and security settings."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : (
        <View style={styles.container}>
          <Notice error onRetry={retry}>
            {error}
          </Notice>
          <Notice error>{securityError}</Notice>
          <Notice>{notice}</Notice>

          {/* Region and Language */}
          {(!section || section === 'region') && (
            <Section title={settings.regionTitle}>
              <Group>
                {Object.entries(settings.region).map(([key, value], index, all) => (
                  <View
                    key={key}
                    style={[
                      styles.regionRow,
                      index < all.length - 1 && styles.rowSeparator,
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={typography.labelMd}>{readableLabel(key)}</Text>
                      <Text style={styles.regionValue}>{value}</Text>
                    </View>
                    <Icon name="chevron-forward" size={16} color={colors.outline} />
                  </View>
                ))}
              </Group>
            </Section>
          )}

          {/* Notifications */}
          {(!section || section === 'notifications') && (
            <Section title={settings.notificationTitle}>
              <View style={{ gap: 12 }}>
                <Button
                  variant="secondary"
                  icon="notifications-outline"
                  busy={push.busy}
                  onPress={push.enable}
                >
                  Enable device push notifications
                </Button>
                {!!push.notice && <Notice>{push.notice}</Notice>}

                {loading && <LoadingState label="Loading preferences…" />}

                {preferences &&
                  Object.entries(settings.notificationCategories).map(
                    ([category, label]) => (
                      <Group key={category} style={styles.categoryCard}>
                        <Text style={[typography.labelMd, { color: colors.primary }]}>
                          {label}
                        </Text>
                        <View style={styles.channelsContainer}>
                          {['email', 'push'].map((channel) => (
                            <View key={channel} style={styles.channelRow}>
                              <Text style={styles.channelLabel}>
                                {channel === 'email' ? 'Email alerts' : 'Push notifications'}
                              </Text>
                              <Switch
                                accessibilityLabel={`${label} ${channel}`}
                                trackColor={{ false: '#D9DDD6', true: colors.primary }}
                                value={!!preferences[category]?.[channel]}
                                disabled={busy}
                                onValueChange={(val) =>
                                  save(updatePreference(preferences, category, channel, val))
                                }
                              />
                            </View>
                          ))}
                        </View>
                      </Group>
                    ),
                  )}
              </View>
            </Section>
          )}

          {/* Account Security */}
          {(!section || section === 'security') && (
            <Section title={settings.securityTitle}>
              <Group style={styles.securityCard}>
                <View style={styles.emailSecurityRow}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={typography.labelSm}>Account email</Text>
                    <Text style={[typography.bodyMd, { fontWeight: '600' }]}>
                      {user.email}
                    </Text>
                  </View>
                  <StatusPill
                    value={auth.currentUser?.emailVerified ? 'Verified' : 'Unverified'}
                  />
                </View>
              </Group>

              <View style={styles.securityActions}>
                {Object.entries(settings.securityActions)
                  .filter(([key]) =>
                    key === 'reset'
                      ? auth.currentUser?.providerData?.some(
                          (p) => p.providerId === 'password',
                        )
                      : !auth.currentUser?.emailVerified,
                  )
                  .map(([key, label]) => (
                    <Button
                      key={key}
                      variant="secondary"
                      icon={key === 'reset' ? 'key-outline' : 'mail-outline'}
                      disabled={sending}
                      busy={sending}
                      onPress={() => confirmSecurity(key)}
                    >
                      {label}
                    </Button>
                  ))}
              </View>
            </Section>
          )}

          {/* Auxiliary Account Links */}
          {!section && (
            <Section title="Tools and device logs">
              <Group>
                {settings.links.map((link, index) => (
                  <Row
                    key={link.feature}
                    title={link.label}
                    last={index === settings.links.length - 1}
                    onPress={() =>
                      navigation.navigate('Feature', { feature: link.feature })
                    }
                  />
                ))}
              </Group>
            </Section>
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  rowSeparator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.separator,
  },
  regionValue: {
    ...typography.bodySm,
    color: colors.outline,
    marginTop: 2,
  },
  categoryCard: {
    padding: 16,
    gap: 12,
  },
  channelsContainer: {
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
    paddingTop: 8,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  channelLabel: {
    ...typography.bodyMd,
    color: colors.charcoal,
  },
  securityCard: {
    padding: 16,
  },
  emailSecurityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  securityActions: {
    gap: 10,
    marginTop: 6,
  },
});
