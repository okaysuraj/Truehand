import React, { useState } from 'react';
import { View, Switch, StyleSheet } from 'react-native';
import {
  Screen,
  Text,
  Field,
  Button,
  Group,
  Notice,
  EmptyState,
  TouchableOpacity,
  useAccessibility,
} from '../../components/ui';
import Icon from '../../components/ui/Icon';
import { useAuthStore } from '../../store/useAuthStore';
import { colors, typography, radii } from '../../theme/theme';
import api from '../../services/api';

export default function AddAddressScreen({ navigation, route }) {
  const userId = useAuthStore((state) => state.user?.id);
  const existing = route?.params?.address;
  const { highContrast } = useAccessibility();

  const [form, setForm] = useState({
    fullName: existing?.fullName || '',
    phone: existing?.phone || '',
    streetAddress: existing?.streetAddress || '',
    apartment: '',
    city: existing?.city || '',
    state: existing?.state || '',
    postalCode: existing?.postalCode || '',
    country: existing?.country || 'India',
    label: existing?.label || 'HOME',
    isDefault: existing?.isDefault || false,
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const required = [
    'fullName',
    'phone',
    'streetAddress',
    'city',
    'state',
    'postalCode',
    'country',
  ];

  const validPin = /^\d{6}$/.test(form.postalCode.trim());
  const validPhone = /^\+?[\d\s-]{10,15}$/.test(form.phone.trim());
  const valid =
    required.every((key) => String(form[key]).trim().length > 0) &&
    validPin &&
    validPhone;

  async function save() {
    if (busy || !valid) return;
    setBusy(true);
    setError('');
    try {
      const payload = Object.fromEntries(
        Object.entries(form)
          .filter(([key]) => key !== 'apartment')
          .map(([key, value]) => [
            key,
            typeof value === 'string' ? value.trim() : value,
          ]),
      );
      if (form.apartment.trim()) {
        payload.streetAddress =
          form.apartment.trim() + ', ' + payload.streetAddress;
      }
      if (existing) {
        await api.put('/addresses/' + existing.id + '/user/' + userId, payload);
      } else {
        await api.post('/addresses/user/' + userId, payload);
      }
      setSaved(true);
    } catch (failure) {
      setError(
        failure.response?.data?.error ||
          failure.response?.data?.message ||
          'Unable to save your address. Please review your details and retry.',
      );
    } finally {
      setBusy(false);
    }
  }

  const labelIcons = {
    HOME: 'home-outline',
    WORK: 'briefcase-outline',
    OTHER: 'location-outline',
  };

  return (
    <Screen
      navigation={navigation}
      title={existing ? 'Edit address' : 'Add delivery address'}
      subtitle="Where should your authentic handmade pieces arrive?"
      keyboard
      footer={
        userId &&
        !saved && (
          <Button busy={busy} disabled={!valid || busy} onPress={save}>
            {existing ? 'Save address updates' : 'Save delivery address'}
          </Button>
        )
      }
    >
      <Notice error>{error}</Notice>

      {!userId ? (
        <EmptyState
          icon="location-outline"
          title="Sign in to save addresses"
          message="Keep your delivery destinations ready for seamless 1-tap checkout."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : saved ? (
        <EmptyState
          icon="checkmark-circle-outline"
          title="Address saved"
          message="Your delivery destination is updated and ready for your orders."
          action="Done"
          onAction={() => navigation.goBack()}
        />
      ) : (
        <View style={styles.formContainer}>
          {/* Address Type Selector */}
          <View style={{ gap: 8 }}>
            <Text style={typography.labelMd}>Address type</Text>
            <View style={styles.labelRow}>
              {['HOME', 'WORK', 'OTHER'].map((label) => {
                const isSelected = form.label === label;
                return (
                  <TouchableOpacity
                    key={label}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    onPress={() => update('label', label)}
                    style={[
                      styles.labelChip,
                      isSelected && styles.labelChipActive,
                      highContrast && styles.contrastBorder,
                    ]}
                  >
                    <Icon
                      name={labelIcons[label]}
                      size={18}
                      color={isSelected ? '#fff' : colors.primary}
                    />
                    <Text
                      style={[
                        styles.labelText,
                        isSelected && styles.labelTextActive,
                      ]}
                    >
                      {label[0] + label.slice(1).toLowerCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Contact Details */}
          <Field
            label="Full name"
            placeholder="Recipient's name"
            autoComplete="name"
            textContentType="name"
            value={form.fullName}
            onChangeText={(v) => update('fullName', v)}
            editable={!busy}
          />

          <Field
            label="Phone number"
            hint="For delivery coordination and OTP verification."
            placeholder="10-digit mobile number"
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={15}
            value={form.phone}
            onChangeText={(v) => update('phone', v)}
            editable={!busy}
            error={
              form.phone && !validPhone
                ? 'Enter a valid 10-digit phone number'
                : undefined
            }
          />

          {/* Location Details */}
          <Field
            label="Flat, house no., building, apartment (optional)"
            placeholder="e.g. Flat 402, Lotus Residency"
            value={form.apartment}
            onChangeText={(v) => update('apartment', v)}
            editable={!busy}
          />

          <Field
            label="Street address & landmark"
            placeholder="Street name, area, colony, or nearest landmark"
            multiline
            numberOfLines={2}
            autoComplete="street-address"
            value={form.streetAddress}
            onChangeText={(v) => update('streetAddress', v)}
            editable={!busy}
          />

          {/* City & PIN Code Grid */}
          <View style={styles.twoColumnRow}>
            <View style={{ flex: 1 }}>
              <Field
                label="City"
                placeholder="City / Town"
                value={form.city}
                onChangeText={(v) => update('city', v)}
                editable={!busy}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Field
                label="PIN code"
                placeholder="6 digits"
                keyboardType="number-pad"
                maxLength={6}
                value={form.postalCode}
                onChangeText={(v) => update('postalCode', v)}
                editable={!busy}
                error={
                  form.postalCode && !validPin
                    ? 'Enter 6-digit PIN'
                    : undefined
                }
              />
            </View>
          </View>

          <View style={styles.twoColumnRow}>
            <View style={{ flex: 1 }}>
              <Field
                label="State"
                placeholder="State / Union Territory"
                value={form.state}
                onChangeText={(v) => update('state', v)}
                editable={!busy}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Field
                label="Country"
                value={form.country}
                onChangeText={(v) => update('country', v)}
                editable={!busy}
              />
            </View>
          </View>

          {/* Default Shipping Switch */}
          <Group style={styles.switchGroup}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={typography.labelMd}>Set as default delivery address</Text>
                <Text style={styles.switchSubtext}>
                  Automatically select this address for your future orders.
                </Text>
              </View>
              <Switch
                accessibilityLabel="Set as default shipping address"
                value={form.isDefault}
                onValueChange={(val) => update('isDefault', val)}
                trackColor={{ false: '#D9DDD6', true: colors.primary }}
              />
            </View>
          </Group>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    gap: 16,
  },
  labelRow: {
    flexDirection: 'row',
    gap: 10,
  },
  labelChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: radii.small,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.separator,
  },
  labelChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  labelText: {
    ...typography.labelMd,
    color: colors.primary,
  },
  labelTextActive: {
    color: '#fff',
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  switchGroup: {
    padding: 18,
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  switchSubtext: {
    ...typography.bodySm,
    color: colors.outline,
    lineHeight: 18,
  },
});
