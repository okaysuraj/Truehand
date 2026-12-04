import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Ionicons from './ui/Icon';
import {
  Screen,
  Text,
  Button,
  IconButton,
  Notice,
  EmptyState,
  TouchableOpacity,
} from './ui';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { colors, typography } from '../theme/theme';
import api from '../services/api';
import { formatValue } from '../../../shared/feature-contract';

export default function CartContents({ navigation }) {
  const { cartItems, updateQuantity, removeFromCart, getTotal, error } =
    useCartStore();
  const user = useAuthStore((state) => state.user);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [writeError, setWriteError] = useState('');
  const count = cartItems.reduce((total, item) => total + item.quantity, 0);
  const browse = () => navigation.navigate('MainTabs', { screen: 'Search' });
  async function change(action, message) {
    setBusy(true);
    setNotice('');
    setWriteError('');
    try {
      if ((await action()) !== false && message) setNotice(message);
    } catch (failure) {
      setWriteError(
        failure.response?.data?.error ||
          failure.message ||
          'Unable to update your bag.',
      );
    } finally {
      setBusy(false);
    }
  }
  const save = (item) => {
    if (!user) return navigation.navigate('Login');
    return change(async () => {
      await api.post('/account/lists/saved/' + (item.productId ?? item.id));
      const removed = await removeFromCart(item.id);
      if (removed === false)
        throw new Error(
          'Saved for later. Please retry removing this item from your bag.',
        );
    }, 'Saved for later.');
  };
  return (
    <Screen
      navigation={navigation}
      title="Your bag"
      back={false}
      subtitle={
        count
          ? count +
            (count === 1 ? ' considered choice.' : ' considered choices.')
          : undefined
      }
      footer={
        cartItems.length > 0 && (
          <View style={{ gap: 12 }}>
            <View style={styles.totalRow}>
              <Text>Subtotal</Text>
              <Text style={typography.headlineMd}>
                {formatValue(getTotal(), 'money')}
              </Text>
            </View>
            <Text style={[typography.labelSm, { color: colors.outline }]}>
              Delivery and final pricing confirmed at checkout.
            </Text>
            <Button
              icon="lock-closed-outline"
              disabled={busy}
              onPress={() => navigation.navigate(user ? 'Checkout' : 'Login')}
            >
              Continue to checkout
            </Button>
          </View>
        )
      }
    >
      <Notice error>{error || writeError}</Notice>
      <Notice>{notice}</Notice>
      {!cartItems.length ? (
        <EmptyState
          title="Room for something special"
          message="Discover handmade pieces you’ll love living with. Your favourites can wait here."
          action="Explore handmade"
          onAction={browse}
        />
      ) : (
        cartItems.map((item) => (
          <View key={item.id} style={styles.item}>
            <View style={styles.itemRow}>
              <TouchableOpacity
                accessibilityLabel={'View ' + item.name}
                onPress={() =>
                  navigation.navigate('ProductDetail', {
                    productId: item.productId ?? item.id,
                  })
                }
              >
                {item.imageUrl ? (
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.image}
                    accessibilityLabel={item.name}
                  />
                ) : (
                  <View
                    style={[
                      styles.image,
                      { alignItems: 'center', justifyContent: 'center' },
                    ]}
                  >
                    <Ionicons
                      name="leaf-outline"
                      size={28}
                      color={colors.outline}
                    />
                  </View>
                )}
              </TouchableOpacity>
              <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('ProductDetail', {
                      productId: item.productId ?? item.id,
                    })
                  }
                >
                  <Text style={typography.labelMd}>{item.name}</Text>
                </TouchableOpacity>
                {!!item.sellerName && (
                  <Text style={[typography.labelSm, { color: colors.outline }]}>
                    {item.sellerName}
                  </Text>
                )}
                {item.variantId && (
                  <Text style={[typography.labelSm, { color: colors.outline }]}>
                    {[item.size, item.color, item.variantSku || item.sku]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                )}
                <Text style={{ fontWeight: '600', color: colors.primary }}>
                  {formatValue(item.price, 'money')}
                </Text>
                {item.stockQuantity != null &&
                  item.stockQuantity <= 3 &&
                  item.stockQuantity > 0 && (
                    <Text style={[typography.caption, { color: colors.terracotta }]}>
                      Only {item.stockQuantity} remaining
                    </Text>
                  )}
              </View>
            </View>
            <View style={styles.controls}>
              <View style={styles.stepper}>
                <IconButton
                  icon="remove"
                  label={'Decrease quantity of ' + item.name}
                  disabled={busy || item.quantity <= 1}
                  onPress={() =>
                    change(() => updateQuantity(item.id, item.quantity - 1))
                  }
                />
                <Text
                  accessibilityLabel={'Quantity ' + item.quantity}
                  style={styles.quantity}
                >
                  {item.quantity}
                </Text>
                <IconButton
                  icon="add"
                  label={'Increase quantity of ' + item.name}
                  disabled={
                    busy ||
                    item.quantity >= Math.min(1000, item.stockQuantity ?? 1000)
                  }
                  onPress={() =>
                    change(() => updateQuantity(item.id, item.quantity + 1))
                  }
                />
              </View>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <IconButton
                  icon="bookmark-outline"
                  label={'Save ' + item.name + ' for later'}
                  disabled={busy}
                  onPress={() => save(item)}
                />
                <IconButton
                  icon="trash-outline"
                  label={'Remove ' + item.name + ' from bag'}
                  disabled={busy}
                  onPress={() =>
                    change(
                      () => removeFromCart(item.id),
                      'Removed from your bag.',
                    )
                  }
                />
              </View>
            </View>
          </View>
        ))
      )}
      {cartItems.length > 0 && (
        <Button variant="plain" onPress={browse} style={{ minHeight: 44, justifyContent: 'center' }}>
          Keep exploring
        </Button>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  item: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#EDEFEA',
  },
  itemRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  image: {
    width: 90,
    height: 112,
    borderRadius: 12,
    backgroundColor: '#ECEEE8',
    resizeMode: 'cover',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F3EE',
    borderRadius: 12,
    marginRight: 'auto',
  },
  quantity: {
    minWidth: 28,
    textAlign: 'center',
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  totalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
});
