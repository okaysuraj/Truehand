import React from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Screen,
  Text,
  Button,
  Group,
  Row,
  Section,
  useAccessibility,
} from '../../components/ui';
import Icon from '../../components/ui/Icon';
import { colors, typography, radii } from '../../theme/theme';

export default function PaymentMethodsScreen({ navigation }) {
  const { highContrast } = useAccessibility();

  return (
    <Screen
      navigation={navigation}
      title="Payment methods"
      subtitle="Safe, encrypted checkout tailored for authentic craft."
    >
      {/* Security Assurance Banner */}
      <View
        style={[
          styles.badgeBanner,
          highContrast && styles.contrastBorder,
        ]}
      >
        <View style={styles.badgeIcon}>
          <Icon name="shield-checkmark" size={24} color={colors.primary} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.labelMd, { color: colors.primary }]}>
            RBI Compliant & 256-Bit Encrypted
          </Text>
          <Text style={styles.bannerText}>
            Payment credentials are never stored in raw form. All transactions are tokenized for your security.
          </Text>
        </View>
      </View>

      {/* Available Payment Options */}
      <Section title="Accepted at checkout">
        <Group>
          <Row
            icon="flash-outline"
            title="UPI Payments"
            subtitle="Google Pay, PhonePe, Paytm, BHIM & any UPI ID"
            onPress={() => {}}
            trailing={
              <View style={styles.chip}>
                <Text style={styles.chipText}>Fastest</Text>
              </View>
            }
          />
          <Row
            icon="card-outline"
            title="Credit & Debit Cards"
            subtitle="Visa, MasterCard, RuPay & American Express"
            onPress={() => {}}
          />
          <Row
            icon="business-outline"
            title="Net Banking"
            subtitle="Over 50+ supported major Indian banks"
            onPress={() => {}}
          />
          <Row
            icon="wallet-outline"
            title="TrueHand Wallet"
            subtitle="One-tap checkout with your stored store balance"
            onPress={() => navigation.navigate('Wallet')}
          />
          <Row
            icon="cash-outline"
            title="Cash on Delivery"
            subtitle="Available on eligible verified artisan pieces"
            last
            onPress={() => {}}
          />
        </Group>
      </Section>

      {/* Trust & Guarantee */}
      <Section title="Buyer protection">
        <Group>
          <Row
            icon="lock-closed-outline"
            title="End-to-End Encryption"
            subtitle="Industry-standard TLS 1.3 protocol protects every checkout"
            onPress={() => {}}
          />
          <Row
            icon="refresh-circle-outline"
            title="Instant Refunds"
            subtitle="Cancellations or returns refund directly to original method or wallet"
            onPress={() => {}}
          />
          <Row
            icon="ribbon-outline"
            title="Artisan Authenticity Guarantee"
            subtitle="100% money back if your craft item is not authentic"
            last
            onPress={() => navigation.navigate('AuthenticCraft')}
          />
        </Group>
      </Section>

      {/* Action Buttons */}
      <View style={styles.buttonGroup}>
        <Button
          icon="wallet-outline"
          onPress={() => navigation.navigate('Wallet')}
        >
          Manage TrueHand Wallet
        </Button>
        <Button
          variant="secondary"
          icon="cart-outline"
          onPress={() => navigation.navigate('MainTabs')}
        >
          Explore handmade collection
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badgeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#E6EFE8',
    padding: 18,
    borderRadius: radii.medium,
    marginBottom: 8,
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  badgeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerText: {
    ...typography.bodySm,
    color: colors.outline,
    lineHeight: 18,
  },
  chip: {
    backgroundColor: '#D7E5D9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  buttonGroup: {
    gap: 12,
    paddingTop: 8,
  },
});
