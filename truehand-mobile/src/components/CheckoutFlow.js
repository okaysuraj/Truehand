import React, { useCallback, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useStripe } from '@stripe/stripe-react-native';
import Ionicons from './ui/Icon';
import {
  Text,
  TouchableOpacity,
  Screen,
  Button,
  Field,
  Notice,
  EmptyState,
} from './ui';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useOrderStore } from '../store/useOrderStore';
import { colors, typography } from '../theme/theme';
import { createPromoQuoteHook } from '../../../shared/promo-quote';
import { cartIdentity } from '../../../shared/cart-contract';

const usePromoQuote = createPromoQuoteHook(React, api);

const money = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(
    Number(value),
  );

const addressText = (address) =>
  [
    address?.streetAddress,
    address?.city,
    address?.state,
    address?.postalCode,
    address?.country,
  ]
    .filter(Boolean)
    .join(', ');

function Frame({ navigation, title, children }) {
  const steps = ['Shipping details', 'Payment', 'Review order'];
  return (
    <Screen
      navigation={navigation}
      title={title}
      subtitle="One step closer to something meaningful."
      keyboard
      contentStyle={{ gap: 20 }}
    >
      <View
        accessibilityRole="summary"
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
      >
        {steps.map((step, index) => {
          const isCurrent = step === title;
          return (
            <View
              key={step}
              accessibilityLabel={`Step ${index + 1} of 3: ${step}${isCurrent ? ', current step' : ''}`}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: isCurrent ? colors.primary : '#E8EDE3',
                minHeight: 34,
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: isCurrent ? '#fff' : colors.primary,
                }}
              >
                {index + 1} ·{' '}
                {step === 'Shipping details'
                  ? 'Delivery'
                  : step === 'Review order'
                    ? 'Review'
                    : step}
              </Text>
            </View>
          );
        })}
      </View>
      {children}
    </Screen>
  );
}

export function ShippingCheckout({ navigation }) {
  const userId = useAuthStore((state) => state.user?.id);
  const address = useOrderStore((state) => state.checkoutData.address);
  const setCheckoutData = useOrderStore((state) => state.setCheckoutData);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (!userId) {
        setLoading(false);
        setError('Please sign in to check out.');
        return;
      }
      setLoading(true);
      setError('');
      api
        .get(`/addresses/user/${userId}`)
        .then(({ data }) => {
          if (!active) return;
          setAddresses(data);
          const selected =
            data.find((item) => item.id === address?.id) ||
            data.find((item) => item.isDefault);
          setCheckoutData({ address: selected || null });
        })
        .catch((err) => {
          if (active)
            setError(err.response?.data?.error || 'Unable to load addresses.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [userId]),
  );

  return (
    <Frame navigation={navigation} title="Shipping details">
      {loading && (
        <ActivityIndicator
          color={colors.primary}
          accessibilityLabel="Loading addresses"
          style={{ marginVertical: 16 }}
        />
      )}
      <Notice error>{error}</Notice>
      {!userId && (
        <EmptyState
          icon="person-circle-outline"
          title="Sign in to continue"
          message="Your saved delivery addresses will be available once you sign in."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      )}
      {userId && !loading && !addresses.length && (
        <EmptyState
          icon="location-outline"
          title="No delivery address yet"
          message="Add a shipping destination to continue with checkout."
          action="Add address"
          onAction={() => navigation.navigate('AddAddress')}
        />
      )}
      {addresses.map((item) => {
        const isSelected = item.id === address?.id;
        return (
          <TouchableOpacity
            accessibilityRole="radio"
            accessibilityLabel={`${item.label || 'Address'}, ${addressText(item)}`}
            accessibilityState={{ checked: isSelected }}
            key={item.id}
            onPress={() => setCheckoutData({ address: item })}
            style={[styles.card, isSelected && styles.selected]}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text style={styles.label}>{item.label || 'Delivery address'}</Text>
              <Ionicons
                name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={isSelected ? colors.primary : colors.outline}
              />
            </View>
            <Text style={styles.body}>{addressText(item)}</Text>
          </TouchableOpacity>
        );
      })}
      {!!userId && addresses.length > 0 && (
        <Button
          variant="secondary"
          icon="add"
          onPress={() => navigation.navigate('AddAddress')}
        >
          Add another address
        </Button>
      )}
      <Button
        disabled={!address || loading || !!error}
        onPress={() => navigation.navigate('PaymentMethodSelection')}
      >
        Continue to payment
      </Button>
    </Frame>
  );
}

export function PaymentSelection({ navigation }) {
  const stripeAvailable = !!process.env.EXPO_PUBLIC_STRIPE_KEY;

  return (
    <Frame navigation={navigation} title="Payment">
      <View style={styles.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: '#E8EDE3',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="card-outline" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.label}>Secure card payment</Text>
            <Text style={[styles.body, { fontSize: 13, color: colors.outline }]}>
              Encrypted end-to-end via Stripe
            </Text>
          </View>
        </View>
        <Text style={[styles.body, { color: colors['on-surface-variant'], lineHeight: 22 }]}>
          Enter your payment details in the official Stripe sheet after reviewing your order total.
        </Text>
      </View>
      {!stripeAvailable && (
        <Notice error>Payments are currently undergoing maintenance. Please check back shortly.</Notice>
      )}
      <Button
        disabled={!stripeAvailable}
        icon="arrow-forward"
        onPress={() => navigation.navigate('OrderSummary')}
      >
        Review order
      </Button>
    </Frame>
  );
}

export function OrderReview({ navigation }) {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const cartItems = useCartStore((state) => state.cartItems);
  const address = useOrderStore((state) => state.checkoutData.address);
  const currentOrder = useOrderStore((state) => state.currentOrder);
  const userId = useAuthStore((state) => state.user?.id);
  const promo = usePromoQuote(userId, cartItems);
  const [isGift, setIsGift] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  const items =
    currentOrder?.paymentStatus === 'PENDING'
      ? currentOrder.orderItems || []
      : cartItems;
  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.priceAtPurchase ?? item.price ?? 0) * (item.quantity || 1),
    0,
  );
  const estimatedTotal = Math.max(0, subtotal - (promo.discount || 0));

  const pay = async () => {
    if (paying) return;
    setPaying(true);
    setError('');
    try {
      if (!currentOrder || currentOrder.paymentStatus !== 'PENDING')
        useOrderStore.getState().setCheckoutData({
          promoCode: promo.quote?.code || null,
          specialInstructions: isGift ? 'Gift order' : '',
        });
      const order = await useOrderStore.getState().createOrder();
      const latest = (await api.get(`/orders/${order.id}`)).data;
      if (latest.paymentStatus !== 'PAID') {
        const intent = (
          await api.post('/payment/create-intent', { orderId: order.id })
        ).data;
        const initialized = await initPaymentSheet({
          merchantDisplayName: 'TrueHand',
          paymentIntentClientSecret: intent.clientSecret,
          allowsDelayedPaymentMethods: false,
        });
        if (initialized.error) throw new Error(initialized.error.message);
        const presented = await presentPaymentSheet();
        if (presented.error) {
          if (presented.error.code === 'Canceled') return;
          throw new Error(presented.error.message);
        }
      }
      const confirmed = (await api.post(`/payment/orders/${order.id}/confirm`))
        .data;
      if (confirmed.paymentStatus !== 'PAID')
        throw new Error('Payment verification is pending. Please retry.');
      await useOrderStore.getState().completeCheckout(confirmed);
      navigation.replace('OrderSuccessConfirmation', { id: confirmed.id });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.message ||
          'Unable to complete checkout.',
      );
    } finally {
      setPaying(false);
    }
  };

  return (
    <Frame navigation={navigation} title="Review order">
      <Notice error>{error}</Notice>

      <View style={{ gap: 10 }}>
        <Text style={[typography.labelMd, { color: colors.outline }]}>Items</Text>
        {items.map((item) => (
          <View style={styles.card} key={cartIdentity(item)}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text style={[styles.label, { flex: 1, marginRight: 12 }]}>
                {item.productName || item.name}
              </Text>
              <Text style={{ fontWeight: '600', color: colors.primary }}>
                {money(
                  (item.priceAtPurchase ?? item.price) * (item.quantity || 1),
                )}
              </Text>
            </View>
            <Text style={[styles.body, { fontSize: 14, color: colors.outline }]}>
              Qty: {item.quantity} × {money(item.priceAtPurchase ?? item.price)}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="location-outline" size={20} color={colors.primary} />
          <Text style={styles.label}>Shipping destination</Text>
        </View>
        <Text style={styles.body}>
          {addressText(address) || 'Select a saved address.'}
        </Text>
      </View>

      {currentOrder ? (
        <View
          style={[
            styles.card,
            { backgroundColor: '#EBF2EC', borderColor: colors.primary },
          ]}
        >
          <Text style={[typography.labelSm, { color: colors.outline }]}>
            Order Total
          </Text>
          <Text style={styles.total}>{money(currentOrder.totalAmount)}</Text>
        </View>
      ) : (
        <View style={styles.card}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text style={[styles.body, { color: colors.outline }]}>Subtotal</Text>
            <Text style={styles.label}>{money(subtotal)}</Text>
          </View>
          {promo.discount > 0 && (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text style={[styles.body, { color: colors.error }]}>
                Promo discount
              </Text>
              <Text style={[styles.label, { color: colors.error }]}>
                -{money(promo.discount)}
              </Text>
            </View>
          )}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 8,
              borderTopWidth: 1,
              borderTopColor: colors.separator,
            }}
          >
            <Text style={styles.label}>Estimated total</Text>
            <Text style={styles.total}>{money(estimatedTotal)}</Text>
          </View>
        </View>
      )}

      {currentOrder?.paymentStatus !== 'PENDING' && (
        <View style={styles.card}>
          <Button
            variant={isGift ? 'primary' : 'secondary'}
            icon="gift-outline"
            disabled={paying}
            onPress={() => setIsGift((value) => !value)}
          >
            {isGift ? 'Gift order enabled (no pricing on invoice)' : 'Mark as a gift order'}
          </Button>
          <Field
            label="Promo code"
            accessibilityLabel="Promo code"
            placeholder="Enter promotional code"
            value={promo.code}
            editable={!promo.busy && !paying}
            maxLength={50}
            autoCapitalize="characters"
            onChangeText={(val) => {
              promo.setCode(val);
            }}
          />
          <Button
            variant="secondary"
            disabled={promo.busy || paying || !promo.code.trim()}
            busy={promo.busy}
            onPress={promo.apply}
          >
            Apply promo code
          </Button>
          <Notice error>{promo.error}</Notice>
          {promo.quote && (
            <Notice>
              Offer applied! Discount: {money(promo.discount)}. Final total will reflect in checkout.
            </Notice>
          )}
        </View>
      )}

      <View style={{ gap: 12, marginTop: 4 }}>
        <Button
          icon="lock-closed-outline"
          busy={paying}
          disabled={
            paying ||
            !address ||
            (!cartItems.length && currentOrder?.paymentStatus !== 'PENDING') ||
            !process.env.EXPO_PUBLIC_STRIPE_KEY
          }
          onPress={pay}
        >
          {paying ? 'Processing payment…' : 'Pay securely with Stripe'}
        </Button>
        {currentOrder?.paymentStatus === 'PENDING' && (
          <Button
            variant="plain"
            disabled={paying}
            onPress={async () => {
              try {
                await useOrderStore.getState().cancelCheckout();
              } catch (err) {
                setError(err.response?.data?.error || err.message);
              }
            }}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            Cancel reserved order
          </Button>
        )}
      </View>
    </Frame>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: '600', fontSize: 16, color: colors.charcoal },
  body: {
    fontWeight: '400',
    fontSize: 15,
    lineHeight: 22,
    color: colors.charcoal,
  },
  card: {
    padding: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#EDEFEA',
    borderRadius: 18,
    gap: 10,
  },
  selected: { borderColor: colors.primary, backgroundColor: '#EBF2EC' },
  total: { color: colors.primary, fontSize: 26, fontWeight: '700' },
});
