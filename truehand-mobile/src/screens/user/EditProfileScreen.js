import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import {
  Screen,
  Text,
  Field,
  Button,
  Group,
  Notice,
  EmptyState,
  useAccessibility,
} from '../../components/ui';
import { LoadingState } from '../../components/ui/Feedback';
import Icon from '../../components/ui/Icon';
import useAccountRecords from '../../hooks/useAccountRecords';
import api from '../../services/api';
import { colors, typography, radii } from '../../theme/theme';

export default function EditProfileScreen({ navigation }) {
  const { user, data, error, reload } = useAccountRecords(['/users/me']);
  const [changes, setChanges] = useState({});
  const [saving, setSaving] = useState(false);
  const [writeError, setWriteError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const { highContrast } = useAccessibility();

  const original = data?.[0] || {};
  const form = data ? { ...original, ...changes } : null;

  const hasChanges = Object.keys(changes).some(
    (key) => changes[key] !== original[key],
  );

  const valid = !!form?.firstName?.trim();

  async function save() {
    if (saving || !valid || !hasChanges) return;
    setSaving(true);
    setWriteError('');
    setSavedNotice('');
    try {
      await api.put('/users/' + user.id, {
        firstName: form.firstName?.trim(),
        lastName: form.lastName?.trim() || '',
        phone: form.phone?.trim() || '',
        bio: form.bio?.trim() || '',
      });
      setSavedNotice('Your profile details were updated.');
      setTimeout(() => {
        navigation.goBack();
      }, 600);
    } catch (failure) {
      setWriteError(
        failure.response?.data?.error ||
          failure.response?.data?.message ||
          'Unable to save your profile. Please check your connection and try again.',
      );
    } finally {
      setSaving(false);
    }
  }

  const bioLength = form?.bio?.length || 0;

  return (
    <Screen
      navigation={navigation}
      title="Personal details"
      subtitle="How you appear to makers, couriers, and the community."
      footer={
        form && (
          <Button
            busy={saving}
            disabled={!valid || !hasChanges || saving}
            onPress={save}
          >
            Save changes
          </Button>
        )
      }
    >
      <Notice error onRetry={reload}>
        {error || writeError}
      </Notice>
      <Notice>{savedNotice}</Notice>

      {!user ? (
        <EmptyState
          icon="person-outline"
          title="Sign in to edit profile"
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : !data && !error ? (
        <LoadingState label="Loading your details…" />
      ) : null}

      {form && (
        <View style={styles.container}>
          {/* Avatar Preview */}
          <View style={styles.avatarContainer}>
            <View
              style={[
                styles.avatarCircle,
                highContrast && styles.contrastBorder,
              ]}
            >
              <Text style={styles.avatarText}>
                {(
                  form.firstName?.[0] ||
                  form.email?.[0] ||
                  'T'
                ).toUpperCase()}
              </Text>
            </View>
            <View style={{ alignItems: 'center', gap: 2 }}>
              <Text style={typography.headlineMd}>
                {[form.firstName, form.lastName].filter(Boolean).join(' ') ||
                  'Your Name'}
              </Text>
              <Text style={styles.roleBadge}>
                {user?.role === 'SELLER'
                  ? 'Artisan Maker'
                  : user?.role === 'DELIVERY'
                    ? 'Delivery Partner'
                    : 'TrueHand Patron'}
              </Text>
            </View>
          </View>

          {/* Account Email (Non-editable here) */}
          <Group style={styles.emailCard}>
            <Icon name="mail-outline" size={20} color={colors.primary} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.emailLabel}>Registered email</Text>
              <Text style={styles.emailValue}>{form.email}</Text>
            </View>
            <Icon name="lock-closed-outline" size={16} color={colors.outline} />
          </Group>

          {/* Name Fields */}
          <View style={styles.nameRow}>
            <View style={{ flex: 1 }}>
              <Field
                label="First name"
                placeholder="Given name"
                autoComplete="given-name"
                textContentType="givenName"
                value={form.firstName || ''}
                maxLength={50}
                editable={!saving}
                onChangeText={(value) =>
                  setChanges((current) => ({ ...current, firstName: value }))
                }
              />
            </View>
            <View style={{ flex: 1 }}>
              <Field
                label="Last name"
                placeholder="Family name"
                autoComplete="family-name"
                textContentType="familyName"
                value={form.lastName || ''}
                maxLength={50}
                editable={!saving}
                onChangeText={(value) =>
                  setChanges((current) => ({ ...current, lastName: value }))
                }
              />
            </View>
          </View>

          {/* Phone Field */}
          <Field
            label="Phone number"
            hint="Used for courier delivery updates and OTP verification"
            placeholder="+91 98765 43210"
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            value={form.phone || ''}
            maxLength={16}
            editable={!saving}
            onChangeText={(value) =>
              setChanges((current) => ({ ...current, phone: value }))
            }
          />

          {/* Biography */}
          <View style={{ gap: 4 }}>
            <Field
              label="Biography"
              hint={`${bioLength}/500 characters. Tell makers and patrons a little about yourself.`}
              placeholder="Tell us what handcrafted pieces you love or craft…"
              multiline
              numberOfLines={4}
              maxLength={500}
              value={form.bio || ''}
              editable={!saving}
              onChangeText={(value) =>
                setChanges((current) => ({ ...current, bio: value }))
              }
            />
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  avatarContainer: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E6EFE8',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  avatarText: {
    ...typography.displayMd,
    color: colors.primary,
    fontWeight: '700',
  },
  roleBadge: {
    ...typography.caption,
    color: colors.outline,
    letterSpacing: 0.5,
  },
  emailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  emailLabel: {
    ...typography.caption,
    color: colors.outline,
  },
  emailValue: {
    ...typography.bodyMd,
    color: colors.charcoal,
    fontWeight: '500',
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
