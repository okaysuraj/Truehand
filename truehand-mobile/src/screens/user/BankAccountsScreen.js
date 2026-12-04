import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Screen,
  Text,
  Field,
  Button,
  Group,
  Row,
  Section,
  Notice,
  EmptyState,
  TouchableOpacity,
  useAccessibility,
} from '../../components/ui';
import { LoadingState, StatusPill } from '../../components/ui/Feedback';
import Sheet from '../../components/ui/Sheet';
import Icon from '../../components/ui/Icon';
import useAccountRecords from '../../hooks/useAccountRecords';
import api from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { colors, typography, radii } from '../../theme/theme';

export default function BankAccountsScreen({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const { data, error, reload } = useAccountRecords(['/wallet/banks']);
  const { highContrast } = useAccessibility();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const emptyForm = {
    bankName: '',
    accountName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    routingNumber: '',
    accountType: 'SAVINGS',
  };

  const [form, setForm] = useState(emptyForm);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setFormError('');
  };

  const accounts = data?.[0] || [];

  const valid =
    form.bankName.trim() &&
    form.accountName.trim() &&
    /^\d{6,34}$/.test(form.accountNumber.trim()) &&
    form.accountNumber.trim() === form.confirmAccountNumber.trim() &&
    /^[A-Z0-9]{4,11}$/i.test(form.routingNumber.trim());

  async function submit() {
    if (busy) return;
    if (form.accountNumber.trim() !== form.confirmAccountNumber.trim()) {
      setFormError('Account numbers do not match.');
      return;
    }
    if (!/^\d{6,34}$/.test(form.accountNumber.trim())) {
      setFormError('Enter a valid bank account number (6 to 34 digits).');
      return;
    }
    if (!form.routingNumber.trim()) {
      setFormError('Enter an IFSC / routing code.');
      return;
    }

    setBusy(true);
    setFormError('');
    try {
      await api.post('/wallet/banks', {
        bankName: form.bankName.trim(),
        accountName: form.accountName.trim(),
        accountNumber: form.accountNumber.trim(),
        routingNumber: form.routingNumber.trim().toUpperCase(),
        accountType: form.accountType,
      });
      setForm(emptyForm);
      setSheetOpen(false);
      setNotice('Bank account added. Penny-drop verification in progress.');
      reload();
    } catch (failure) {
      setFormError(
        failure.response?.data?.error ||
          failure.response?.data?.message ||
          'Unable to link this bank account. Please check your details and try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      navigation={navigation}
      title="Bank accounts"
      subtitle="Direct deposits for craft sales, earnings & refunds."
      onRefresh={user ? reload : undefined}
      refreshing={!!user && !data && !error}
      footer={
        user && (
          <Button
            icon="add-circle-outline"
            onPress={() => {
              setForm(emptyForm);
              setFormError('');
              setSheetOpen(true);
            }}
          >
            Add bank account
          </Button>
        )
      }
    >
      <Notice error onRetry={reload}>
        {error}
      </Notice>
      <Notice>{notice}</Notice>

      {!user ? (
        <EmptyState
          icon="business-outline"
          title="Sign in to manage accounts"
          message="Link your bank account to receive disbursements and refunds securely."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : !data && !error ? (
        <LoadingState label="Loading linked accounts…" />
      ) : accounts.length === 0 ? (
        <EmptyState
          icon="business-outline"
          title="No bank accounts linked"
          message="Add a bank account to receive payouts for your craft sales or order refunds."
          action="Add bank account"
          onAction={() => {
            setForm(emptyForm);
            setFormError('');
            setSheetOpen(true);
          }}
        />
      ) : (
        <View style={{ gap: 20 }}>
          {/* Information Notice */}
          <View
            style={[
              styles.infoBanner,
              highContrast && styles.contrastBorder,
            ]}
          >
            <Icon name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.infoText}>
              Newly linked accounts undergo verification. Only verified accounts can receive scheduled payouts.
            </Text>
          </View>

          {/* Account Cards */}
          <Section title="Linked accounts">
            {accounts.map((bank, index) => (
              <Group key={bank.id || index} style={styles.accountCard}>
                <View style={styles.accountHeader}>
                  <View style={styles.bankIconContainer}>
                    <Icon name="business-outline" size={22} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={typography.labelMd}>{bank.bankName}</Text>
                    <Text style={styles.accountHolderText}>{bank.accountName}</Text>
                  </View>
                  <StatusPill value={bank.status || 'VERIFIED'} />
                </View>

                <View style={styles.accountDivider} />

                <View style={styles.accountMetaRow}>
                  <View>
                    <Text style={styles.metaLabel}>Account number</Text>
                    <Text style={styles.metaValue}>
                      •••• •••• {bank.lastFour || (bank.accountNumber ? bank.accountNumber.slice(-4) : '••••')}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.metaLabel}>IFSC / Routing</Text>
                    <Text style={styles.metaValue}>
                      {bank.routingNumber || 'N/A'}
                    </Text>
                  </View>
                </View>

                {bank.accountType && (
                  <View style={styles.accountFooter}>
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>
                        {bank.accountType.toUpperCase()} ACCOUNT
                      </Text>
                    </View>
                    {bank.default && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                      </View>
                    )}
                  </View>
                )}
              </Group>
            ))}
          </Section>
        </View>
      )}

      {/* Add Bank Account Sheet */}
      <Sheet
        visible={sheetOpen}
        title="Add bank account"
        onClose={() => {
          if (!busy) setSheetOpen(false);
        }}
        scroll
      >
        <Notice error>{formError}</Notice>

        <View style={{ gap: 16 }}>
          <Field
            label="Bank name"
            placeholder="e.g. HDFC Bank, State Bank of India"
            value={form.bankName}
            onChangeText={(val) => update('bankName', val)}
            editable={!busy}
            autoCapitalize="words"
          />

          <Field
            label="Account holder name"
            hint="Must match the name registered with your bank"
            placeholder="e.g. Priya Sharma"
            value={form.accountName}
            onChangeText={(val) => update('accountName', val)}
            editable={!busy}
            autoCapitalize="words"
          />

          <Field
            label="Account number"
            placeholder="6 to 34 digits"
            keyboardType="number-pad"
            maxLength={34}
            secureTextEntry
            value={form.accountNumber}
            onChangeText={(val) => update('accountNumber', val)}
            editable={!busy}
          />

          <Field
            label="Confirm account number"
            placeholder="Re-enter your account number"
            keyboardType="number-pad"
            maxLength={34}
            value={form.confirmAccountNumber}
            onChangeText={(val) => update('confirmAccountNumber', val)}
            editable={!busy}
            error={
              form.confirmAccountNumber &&
              form.accountNumber !== form.confirmAccountNumber
                ? 'Account numbers do not match'
                : undefined
            }
          />

          <Field
            label="IFSC / Routing code"
            hint="11-character code found on your cheque or passbook"
            placeholder="e.g. HDFC0001234"
            autoCapitalize="characters"
            maxLength={11}
            value={form.routingNumber}
            onChangeText={(val) => update('routingNumber', val.toUpperCase())}
            editable={!busy}
          />

          <View style={{ gap: 8 }}>
            <Text style={typography.labelMd}>Account type</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {['SAVINGS', 'CURRENT'].map((type) => (
                <TouchableOpacity
                  key={type}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: form.accountType === type }}
                  onPress={() => update('accountType', type)}
                  style={[
                    styles.typeOption,
                    form.accountType === type && styles.typeOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.typeOptionText,
                      form.accountType === type && styles.typeOptionTextSelected,
                    ]}
                  >
                    {type[0] + type.slice(1).toLowerCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Button
            busy={busy}
            disabled={!valid || busy}
            onPress={submit}
            style={{ marginTop: 8 }}
          >
            Save bank account
          </Button>
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.small,
    backgroundColor: '#E6EFE8',
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  infoText: {
    ...typography.bodySm,
    color: colors.primary,
    flex: 1,
    lineHeight: 18,
  },
  accountCard: {
    padding: 18,
    gap: 12,
    marginBottom: 12,
  },
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bankIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E6EFE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountHolderText: {
    ...typography.labelSm,
    color: colors.outline,
  },
  accountDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginVertical: 4,
  },
  accountMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLabel: {
    ...typography.caption,
    color: colors.outline,
    marginBottom: 2,
  },
  metaValue: {
    ...typography.bodyMd,
    fontWeight: '600',
    color: colors.charcoal,
    letterSpacing: 0.5,
  },
  accountFooter: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  typeBadge: {
    backgroundColor: '#F0F3EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeBadgeText: {
    ...typography.caption,
    color: colors.outline,
    fontWeight: '600',
  },
  defaultBadge: {
    backgroundColor: '#DDE9DF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  defaultBadgeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  typeOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: colors['outline-variant'],
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  typeOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeOptionText: {
    ...typography.labelMd,
    color: colors.charcoal,
  },
  typeOptionTextSelected: {
    color: '#fff',
  },
});
