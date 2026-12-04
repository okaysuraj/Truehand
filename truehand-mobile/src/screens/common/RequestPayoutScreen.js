import React, { useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import * as Crypto from 'expo-crypto';
import {
  Screen,
  Text,
  Field,
  Button,
  Group,
  Notice,
  EmptyState,
  TouchableOpacity,
  Section,
  useAccessibility,
} from '../../components/ui';
import { LoadingState, StatusPill } from '../../components/ui/Feedback';
import Icon from '../../components/ui/Icon';
import { useAuthStore } from '../../store/useAuthStore';
import useAccountRecords from '../../hooks/useAccountRecords';
import { formatValue } from '../../../../shared/feature-contract';
import { colors, typography, radii } from '../../theme/theme';
import api from '../../services/api';

export default function RequestPayoutScreen({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const { data, error, reload } = useAccountRecords([
    '/wallet/' + user?.id,
    '/wallet/banks',
    '/wallet/payouts',
  ]);
  const [bankId, setBankId] = useState(null);
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [writeError, setWriteError] = useState('');
  const [notice, setNotice] = useState('');
  const { highContrast } = useAccessibility();

  const key = useRef(Crypto.randomUUID());
  const lock = useRef(false);

  const wallet = data?.[0];
  const verifiedBanks = (data?.[1] || []).filter(
    (bank) => bank.status === 'VERIFIED',
  );
  const payoutHistory = data?.[2] || [];

  const balance = Number(wallet?.balance || 0);
  const numAmount = Number(amount);
  const validAmount =
    /^\d+(?:\.\d{1,2})?$/.test(amount) && numAmount > 0 && numAmount <= balance;

  async function submit() {
    if (lock.current || !validAmount || !bankId) return;
    lock.current = true;
    setSaving(true);
    setWriteError('');
    setNotice('');
    try {
      await api.post('/wallet/payouts', {
        bankAccountId: bankId,
        amount: numAmount.toFixed(2),
        requestKey: key.current,
      });
      key.current = Crypto.randomUUID();
      setAmount('');
      setNotice('Payout request received. Processing via bank transfer.');
      reload();
    } catch (failure) {
      setWriteError(
        failure.response?.data?.error ||
          failure.response?.data?.message ||
          'Unable to submit payout request. Please try again.',
      );
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }

  const setPercent = (percent) => {
    if (balance <= 0) return;
    const calculated = (balance * (percent / 100)).toFixed(2);
    setAmount(calculated);
  };

  return (
    <Screen
      navigation={navigation}
      title="Request a payout"
      subtitle="Withdraw your craft revenue to your verified bank account."
      onRefresh={user ? reload : undefined}
      refreshing={!!user && !data && !error}
      listData={payoutHistory}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <Group style={styles.historyCard}>
          <View style={styles.historyHeader}>
            <View style={{ gap: 2 }}>
              <Text style={typography.labelMd}>
                {formatValue(item.amount, 'money')}
              </Text>
              <Text style={styles.historyBank}>
                {item.bankAccount || 'Bank transfer'}
              </Text>
            </View>
            <StatusPill value={item.status || 'PENDING'} />
          </View>
          <Text style={styles.historyDate}>
            Requested {formatValue(item.requestedAt, 'date')}
          </Text>
        </Group>
      )}
    >
      <Notice error onRetry={reload}>
        {error || writeError}
      </Notice>
      <Notice>{notice}</Notice>

      {!user ? (
        <EmptyState
          icon="wallet-outline"
          title="Sign in to request payouts"
          message="Sign in with your artisan account to manage and withdraw earnings."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : !data && !error ? (
        <LoadingState label="Loading payout information…" />
      ) : wallet ? (
        <View style={styles.container}>
          {/* Balance Display */}
          <View
            style={[
              styles.balanceCard,
              highContrast && styles.contrastBorder,
            ]}
          >
            <Text style={styles.balanceLabel}>Available for withdrawal</Text>
            <Text
              accessibilityRole="header"
              style={[typography.headlineLg, { color: '#fff', fontSize: 36 }]}
            >
              {formatValue(wallet.balance, 'money')}
            </Text>
            <Text style={styles.balanceSub}>
              Payouts reserve funds immediately upon submission.
            </Text>
          </View>

          {/* Bank Destination Selector */}
          <Section title="Destination bank account">
            {verifiedBanks.length === 0 ? (
              <EmptyState
                icon="business-outline"
                title="No verified bank accounts"
                message="A verified bank account is required to disburse your funds."
                action="Add verified account"
                onAction={() => navigation.navigate('BankAccounts')}
              />
            ) : (
              <Group>
                {verifiedBanks.map((bank, index) => {
                  const isSelected = bankId === bank.id;
                  return (
                    <TouchableOpacity
                      key={bank.id}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: isSelected }}
                      onPress={() => setBankId(bank.id)}
                      style={[
                        styles.bankRow,
                        index < verifiedBanks.length - 1 && styles.rowSeparator,
                      ]}
                    >
                      <View style={styles.bankIconCircle}>
                        <Icon name="business" size={18} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={typography.labelMd}>{bank.bankName}</Text>
                        <Text style={styles.bankDetails}>
                          {bank.accountName} · ending in {bank.lastFour}
                        </Text>
                      </View>
                      <Icon
                        name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={isSelected ? colors.primary : colors.outline}
                      />
                    </TouchableOpacity>
                  );
                })}
              </Group>
            )}
          </Section>

          {/* Amount Input & Quick Chips */}
          {verifiedBanks.length > 0 && (
            <Section title="Payout amount">
              <View style={{ gap: 12 }}>
                <Field
                  label="Amount (INR)"
                  hint={`Up to available balance of ${formatValue(wallet.balance, 'money')}`}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={amount}
                  onChangeText={setAmount}
                  editable={!saving && balance > 0}
                  error={
                    amount && !validAmount
                      ? numAmount > balance
                        ? 'Amount exceeds available balance'
                        : 'Enter a valid amount above zero'
                      : undefined
                  }
                />

                {balance > 0 && (
                  <View style={styles.chipsRow}>
                    {[
                      [25, '25%'],
                      [50, '50%'],
                      [75, '75%'],
                      [100, 'Max (100%)'],
                    ].map(([pct, label]) => (
                      <TouchableOpacity
                        key={pct}
                        onPress={() => setPercent(pct)}
                        style={styles.percentChip}
                      >
                        <Text style={styles.percentText}>{label}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                <Button
                  busy={saving}
                  disabled={!bankId || !validAmount || saving}
                  icon="arrow-down-circle-outline"
                  onPress={submit}
                  style={{ marginTop: 6 }}
                >
                  Request withdrawal
                </Button>
              </View>
            </Section>
          )}

          {/* Process Timeline Note */}
          <View style={styles.noticeBox}>
            <Icon name="time-outline" size={18} color={colors.primary} />
            <Text style={styles.noticeText}>
              Bank settlements are processed through automated IMPS/NEFT rails and typically credit within 1–2 business days.
            </Text>
          </View>

          {/* Payout History Section Header */}
          <View style={styles.historyHeading}>
            <Text accessibilityRole="header" style={typography.headlineMd}>
              Recent payout requests
            </Text>
            {payoutHistory.length === 0 && (
              <EmptyState
                icon="receipt-outline"
                title="No past withdrawal requests"
                message="Your submitted payout requests will appear here."
              />
            )}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  balanceCard: {
    backgroundColor: colors.primary,
    padding: 22,
    borderRadius: radii.large,
    gap: 10,
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  balanceLabel: {
    ...typography.caption,
    color: '#D4E4D8',
    letterSpacing: 0.8,
  },
  balanceSub: {
    ...typography.bodySm,
    color: '#DCE8DF',
    lineHeight: 18,
  },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  rowSeparator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.separator,
  },
  bankIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E6EFE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankDetails: {
    ...typography.caption,
    color: colors.outline,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  percentChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#E6EFE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.small,
    backgroundColor: '#E6EFE8',
  },
  noticeText: {
    ...typography.bodySm,
    color: colors.primary,
    flex: 1,
    lineHeight: 18,
  },
  historyHeading: {
    gap: 12,
  },
  historyCard: {
    padding: 16,
    gap: 8,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  historyBank: {
    ...typography.caption,
    color: colors.outline,
  },
  historyDate: {
    ...typography.caption,
    color: colors.outline,
  },
});
