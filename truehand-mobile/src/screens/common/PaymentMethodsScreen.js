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
      subtitle="Choose your payment method securely during checkout."
    >
      <View style={[styles.badgeBanner, highContrast && styles.contrastBorder]}>
        <View style={styles.badgeIcon}>
          <Icon name="shield-checkmark" size={24} color={colors.primary} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.labelMd, { color: colors.primary }]}>
            Encrypted Stripe checkout
          </Text>
          <Text style={styles.bannerText}>
            Managing saved payment methods is currently unavailable. Card details
            are entered securely through Stripe when placing an order and are not
            stored by TrueHand.
          </Text>
        </View>
      </View>

      <Section title="Payment options">
        <Group>
          <Row
            icon="card-outline"
            title="Card checkout via Stripe"
            subtitle="Complete payment securely when confirming an order in your bag."
            onPress={() => navigation.navigate('MainTabs', { screen: 'Cart' })}
          />
          <Row
            icon="wallet-outline"
            title="TrueHand Wallet"
            subtitle="View your balance, credits, and transaction history."
            onPress={() => navigation.navigate('Wallet')}
          />
          <Row
            icon="ribbon-outline"
            title="Authenticity guarantee"
            subtitle="Learn how TrueHand verifies handmade pieces and artisans."
            last
            onPress={() => navigation.navigate('AuthenticCraft')}
          />
        </Group>
      </Section>

      <View style={styles.buttonGroup}>
        <Button
          icon="bag-outline"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Cart' })}
        >
          View bag
        </Button>
        <Button
          variant="secondary"
          icon="wallet-outline"
          onPress={() => navigation.navigate('Wallet')}
        >
          Open TrueHand Wallet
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
  buttonGroup: {
    gap: 12,
    paddingTop: 8,
  },
});
