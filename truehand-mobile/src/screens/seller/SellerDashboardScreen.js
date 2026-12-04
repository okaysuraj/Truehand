import React from 'react';
import { View, StyleSheet } from 'react-native';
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
} from '../../components/ui';
import { LoadingState } from '../../components/ui/Feedback';
import Icon from '../../components/ui/Icon';
import useAccountRecords from '../../hooks/useAccountRecords';
import { useAuthStore } from '../../store/useAuthStore';
import { colors, typography, radii } from '../../theme/theme';
import { formatValue } from '../../../../shared/feature-contract';

export default function SellerDashboardScreen({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const { data, error, reload } = useAccountRecords([
    '/seller/' + user?.id + '/stats',
  ]);
  const { highContrast } = useAccessibility();
  const stats = data?.[0];

  return (
    <Screen
      navigation={navigation}
      title="Artisan Studio"
      subtitle="Your workshop hub for orders, catalog & craft revenue."
      onRefresh={user ? reload : undefined}
      refreshing={!!user && !data && !error}
      footer={
        <Button
          icon="add-circle-outline"
          onPress={() => navigation.navigate('NewListing')}
        >
          Add new handcrafted listing
        </Button>
      }
    >
      <Notice error onRetry={reload}>
        {error}
      </Notice>

      {!user ? (
        <EmptyState
          icon="storefront-outline"
          title="Sign in to your studio"
          message="Sign in with your artisan account to manage orders, inventory, and earnings."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : !data && !error ? (
        <LoadingState label="Preparing your studio dashboard…" />
      ) : (
        <View style={styles.container}>
          {stats && (
            <View style={{ gap: 14 }}>
              {/* Revenue Card */}
              <View
                style={[
                  styles.revenueCard,
                  highContrast && styles.contrastBorder,
                ]}
              >
                <View style={styles.revenueHeader}>
                  <Text style={styles.revenueLabel}>Net paid order revenue</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>All-time</Text>
                  </View>
                </View>
                <Text
                  accessibilityRole="header"
                  style={[typography.headlineLg, { color: '#fff', fontSize: 36 }]}
                >
                  {formatValue(stats.totalRevenue || 0, 'money')}
                </Text>
                <Text style={styles.revenueSub}>
                  Disbursements are deposited to your verified bank account.
                </Text>
              </View>

              {/* Quick Metrics Columns */}
              <View style={styles.metricsRow}>
                <Group style={[styles.metricCard, { flex: 1 }]}>
                  <View style={styles.metricHeader}>
                    <Icon name="cube-outline" size={20} color={colors.primary} />
                    <Text style={styles.metricLabel}>Active orders</Text>
                  </View>
                  <Text style={typography.headlineLgMobile}>
                    {stats.activeOrders ?? 0}
                  </Text>
                  <Text style={styles.metricSub}>Awaiting fulfillment</Text>
                </Group>

                <Group style={[styles.metricCard, { flex: 1 }]}>
                  <View style={styles.metricHeader}>
                    <Icon name="albums-outline" size={20} color={colors.primary} />
                    <Text style={styles.metricLabel}>Listings</Text>
                  </View>
                  <Text style={typography.headlineLgMobile}>
                    {stats.totalProducts ?? 0}
                  </Text>
                  <Text style={styles.metricSub}>Published in store</Text>
                </Group>
              </View>
            </View>
          )}

          {/* Orders & Fulfillment */}
          <Section title="Fulfillment & dispatch">
            <Group>
              <Row
                icon="cube-outline"
                title="Incoming orders"
                subtitle="Accept, pack and dispatch orders"
                onPress={() => navigation.navigate('IncomingOrders')}
              />
              <Row
                icon="barcode-outline"
                title="Shipping labels"
                subtitle="Generate and download courier labels"
                onPress={() => navigation.navigate('ShippingLabelPreviewScreen')}
              />
              <Row
                icon="checkmark-done-circle-outline"
                title="Packaging quality check"
                subtitle="Verify authentic packaging standards"
                last
                onPress={() => navigation.navigate('PackagingQCScreen')}
              />
            </Group>
          </Section>

          {/* Catalog & Storefront */}
          <Section title="Catalog & storefront">
            <Group>
              <Row
                icon="albums-outline"
                title="Inventory & stock levels"
                subtitle="Update variant quantities and availability"
                onPress={() => navigation.navigate('InventoryManagement')}
              />
              <Row
                icon="pricetags-outline"
                title="Promotional discounts"
                subtitle="Create seasonal coupons and sale codes"
                onPress={() => navigation.navigate('ManageCoupons')}
              />
              <Row
                icon="color-palette-outline"
                title="Storefront customizer"
                subtitle="Personalize your artisan banner and story"
                onPress={() => navigation.navigate('StorefrontCustomizer')}
              />
              <Row
                icon="sparkles-outline"
                title="Artisan Concierge AI"
                subtitle="Assistance with descriptions and listing copy"
                last
                onPress={() => navigation.navigate('ArtisanConciergeAi')}
              />
            </Group>
          </Section>

          {/* Finances & Compliance */}
          <Section title="Finances & reports">
            <Group>
              <Row
                icon="wallet-outline"
                title="Wallet & balances"
                subtitle="Inspect pending sales and available credit"
                onPress={() => navigation.navigate('Wallet')}
              />
              <Row
                icon="arrow-down-circle-outline"
                title="Request payout"
                subtitle="Withdraw earnings to your verified bank"
                onPress={() => navigation.navigate('RequestPayout')}
              />
              <Row
                icon="receipt-outline"
                title="GST tax invoices & TDS"
                subtitle="Compliant sales statements for accounting"
                last
                onPress={() => navigation.navigate('TaxReportsScreen')}
              />
            </Group>
          </Section>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  revenueCard: {
    backgroundColor: colors.primary,
    padding: 22,
    borderRadius: radii.large,
    gap: 12,
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  revenueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  revenueLabel: {
    ...typography.caption,
    color: '#D4E4D8',
    letterSpacing: 0.8,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    ...typography.caption,
    color: '#fff',
    fontWeight: '700',
  },
  revenueSub: {
    ...typography.bodySm,
    color: '#DCE8DF',
    lineHeight: 18,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    padding: 16,
    gap: 6,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricLabel: {
    ...typography.labelSm,
    color: colors.outline,
  },
  metricSub: {
    ...typography.caption,
    color: colors.outline,
  },
});
