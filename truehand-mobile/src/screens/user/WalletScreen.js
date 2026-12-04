import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Screen,
  Text,
  Button,
  Group,
  Row,
  Section,
  EmptyState,
  Notice,
  TouchableOpacity,
  useAccessibility,
} from '../../components/ui';
import { LoadingState, StatusPill } from '../../components/ui/Feedback';
import Icon from '../../components/ui/Icon';
import useAccountRecords from '../../hooks/useAccountRecords';
import { colors, typography, radii } from '../../theme/theme';
import { formatValue } from '../../../../shared/feature-contract';
import { useAuthStore } from '../../store/useAuthStore';

export default function WalletScreen({ navigation, historyOnly = false }) {
  const user = useAuthStore((state) => state.user);
  const { data, error, reload } = useAccountRecords([
    '/wallet/' + user?.id,
    '/wallet/' + user?.id + '/transactions',
  ]);
  const { highContrast } = useAccessibility();
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'CREDIT' | 'DEBIT'

  const wallet = data?.[0];
  const allTransactions = data?.[1] || [];

  const filteredTransactions = allTransactions.filter((tx) => {
    if (filter === 'CREDIT') return tx.type === 'CREDIT';
    if (filter === 'DEBIT') return tx.type === 'DEBIT';
    return true;
  });

  return (
    <Screen
      navigation={navigation}
      title={historyOnly ? 'Transaction history' : 'TrueHand Wallet'}
      subtitle={historyOnly ? 'Detailed ledger of credits & debits' : 'Available balance & craft payouts'}
      onRefresh={user ? reload : undefined}
      refreshing={!!user && !data && !error}
      listData={filteredTransactions}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => {
        const isCredit = item.type === 'CREDIT';
        return (
          <Group style={styles.transactionCard}>
            <View style={styles.transactionRow}>
              <View
                style={[
                  styles.txIconContainer,
                  { backgroundColor: isCredit ? '#E6EFE8' : '#FCEAE7' },
                ]}
              >
                <Icon
                  name={isCredit ? 'arrow-down-left' : 'arrow-up-right'}
                  size={18}
                  color={isCredit ? colors.primary : colors.error}
                />
              </View>

              <View style={{ flex: 1, gap: 2 }}>
                <Text style={typography.labelMd}>{item.description}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.txDate}>
                    {formatValue(item.createdAt, 'date')}
                  </Text>
                  <StatusPill value={item.type} />
                </View>
              </View>

              <Text
                style={[
                  styles.txAmount,
                  { color: isCredit ? colors.primary : colors.error },
                ]}
              >
                {isCredit ? '+' : '−'}
                {formatValue(item.amount, 'money')}
              </Text>
            </View>
          </Group>
        );
      }}
    >
      <Notice error onRetry={reload}>
        {error}
      </Notice>

      {!user ? (
        <EmptyState
          icon="wallet-outline"
          title="Sign in to view your wallet"
          message="Keep track of sales earnings, order refunds, and instant store credit."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : !data && !error ? (
        <LoadingState label="Refreshing your wallet balance…" />
      ) : (
        <View style={{ gap: 20 }}>
          {/* Main Balance Hero Card (only when not history-only) */}
          {!historyOnly && wallet && (
            <View
              style={[
                styles.balanceHero,
                highContrast && styles.contrastBorder,
              ]}
            >
              <View style={styles.balanceHeader}>
                <View style={{ gap: 4 }}>
                  <Text style={styles.balanceLabel}>Available balance</Text>
                  <Text style={[typography.headlineLg, { color: '#fff', fontSize: 36 }]}>
                    {formatValue(wallet.balance, 'money')}
                  </Text>
                </View>
                <View style={styles.walletIconBadge}>
                  <Icon name="wallet" size={26} color="#fff" />
                </View>
              </View>

              <Text style={styles.balanceSub}>
                Funds can be used for instant 1-tap checkout or withdrawn to a verified bank account.
              </Text>

              <View style={styles.balanceActions}>
                {['SELLER', 'DELIVERY'].includes(user.role) && (
                  <Button
                    style={styles.heroButton}
                    variant="secondary"
                    icon="arrow-down-circle-outline"
                    onPress={() => navigation.navigate('RequestPayout')}
                  >
                    Withdraw
                  </Button>
                )}
                <Button
                  style={styles.heroButton}
                  variant="secondary"
                  icon="business-outline"
                  onPress={() => navigation.navigate('BankAccounts')}
                >
                  Bank accounts
                </Button>
              </View>
            </View>
          )}

          {/* Quick Hub Navigation */}
          {!historyOnly && (
            <Group>
              <Row
                icon="business-outline"
                title="Linked bank accounts"
                subtitle="Manage payout destinations"
                onPress={() => navigation.navigate('BankAccounts')}
              />
              {['SELLER', 'DELIVERY'].includes(user.role) && (
                <Row
                  icon="arrow-down-circle-outline"
                  title="Request a payout"
                  subtitle="Transfer earnings to your bank"
                  onPress={() => navigation.navigate('RequestPayout')}
                />
              )}
              <Row
                icon="receipt-outline"
                title="View full transaction history"
                subtitle="Complete accounting ledger"
                last
                onPress={() => navigation.navigate('TransactionHistoryScreen')}
              />
            </Group>
          )}

          {/* Activity Section Header & Filter Chips */}
          <View style={{ gap: 12 }}>
            <View style={styles.activityHeadingRow}>
              <Text accessibilityRole="header" style={typography.headlineMd}>
                {historyOnly ? 'All transactions' : 'Recent activity'}
              </Text>
              <Text style={styles.activityCount}>
                {filteredTransactions.length} items
              </Text>
            </View>

            {/* Filter Segmented Control */}
            <View style={styles.filterRow}>
              {[
                ['ALL', 'All'],
                ['CREDIT', 'Credits (+)'],
                ['DEBIT', 'Debits (–)'],
              ].map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: filter === key }}
                  onPress={() => setFilter(key)}
                  style={[
                    styles.filterChip,
                    filter === key && styles.filterChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filter === key && styles.filterChipTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {filteredTransactions.length === 0 && (
            <EmptyState
              icon="receipt-outline"
              title="No transactions found"
              message={
                filter === 'ALL'
                  ? 'Your wallet activity will appear here as you make purchases or receive payouts.'
                  : `No ${filter.toLowerCase()} transactions recorded.`
              }
            />
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  balanceHero: {
    backgroundColor: colors.primary,
    padding: 24,
    borderRadius: radii.large,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  balanceLabel: {
    ...typography.caption,
    color: '#D4E4D8',
    letterSpacing: 0.8,
  },
  walletIconBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceSub: {
    ...typography.bodySm,
    color: '#E0EDE3',
    lineHeight: 18,
  },
  balanceActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 4,
  },
  heroButton: {
    flex: 1,
    minHeight: 46,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  activityHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  activityCount: {
    ...typography.caption,
    color: colors.outline,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.separator,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    ...typography.labelSm,
    color: colors.charcoal,
  },
  filterChipTextActive: {
    color: '#fff',
  },
  transactionCard: {
    padding: 16,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  txIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txDate: {
    ...typography.caption,
    color: colors.outline,
  },
  txAmount: {
    ...typography.labelMd,
    fontWeight: '700',
  },
});
