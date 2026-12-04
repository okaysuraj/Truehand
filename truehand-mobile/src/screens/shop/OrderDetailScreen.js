import React from 'react';
import { View, Image, Alert } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Screen, Text, Button, Group, Section, Notice, TouchableOpacity } from '../../components/ui';
import { LoadingState, StatusPill } from '../../components/ui/Feedback';
import { useOrderStore } from '../../store/useOrderStore';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';
import { createOrderDetailHook } from '../../../../shared/order-detail';
import { formatValue } from '../../../../shared/feature-contract';
import { colors, typography } from '../../theme/theme';

const useOrderDetail = createOrderDetailHook(React, api);

export default function OrderDetailScreen({ navigation, route }) {
  const id = route?.params?.id || route?.params?.orderId;
  const userId = useAuthStore((state) => state.user?.id);
  const detail = useOrderDetail(id, userId, useIsFocused());
  const order = detail.order;

  const resume = () => {
    const current = detail.resumeOrder();
    if (!current) return;
    useOrderStore.setState({
      currentOrder: current,
      checkoutData: {
        address: { id: current.addressId, streetAddress: current.deliveryAddress },
        resume: true,
      },
    });
    navigation.navigate('OrderSummary');
  };

  const cancel = () =>
    Alert.alert(
      'Cancel this unpaid order?',
      'Reserved stock will be released.',
      [
        { text: 'Keep order', style: 'cancel' },
        { text: 'Cancel order', style: 'destructive', onPress: detail.cancel },
      ],
    );

  return (
    <Screen
      navigation={navigation}
      title="Order details"
      onRefresh={detail.retry}
      refreshing={detail.loading}
      listData={order?.orderItems || []}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <Group style={{ padding: 18, gap: 10 }}>
          <TouchableOpacity
            onPress={() =>
              item.productId &&
              navigation.navigate('ProductDetail', {
                productId: item.productId,
                id: item.productId,
              })
            }
            disabled={!item.productId}
            accessibilityLabel={`View ${item.productName}`}
            style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14 }}
          >
            {item.imageUrl && (
              <Image
                source={{ uri: item.imageUrl }}
                accessibilityLabel={item.productName}
                style={{ width: 76, height: 90, borderRadius: 12, backgroundColor: '#ECEEE8' }}
              />
            )}
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={typography.labelMd}>{item.productName}</Text>
              {!!(item.variantDescription || item.variantSku) && (
                <Text style={{ color: colors.outline }}>
                  {item.variantDescription || item.variantSku}
                </Text>
              )}
              <Text>
                {item.quantity} × {formatValue(item.priceAtPurchase, 'money')}
              </Text>
              {Number(item.discountAmount) > 0 && (
                <Text style={{ color: colors.primary }}>
                  Discount {formatValue(item.discountAmount, 'money')}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        </Group>
      )}
      listFooter={
        order && (
          <>
            <Group style={{ padding: 20, gap: 8 }}>
              <Text style={typography.labelMd}>Delivery address</Text>
              <Text>{order.deliveryAddress}</Text>
              <Text style={{ color: colors.outline }}>
                Estimated arrival:{' '}
                {order.delivery?.estimatedDeliveryTime
                  ? formatValue(order.delivery.estimatedDeliveryTime, 'date')
                  : 'Awaiting an estimate'}
              </Text>
            </Group>
            {order.paymentStatus === 'PAID' && (
              <Button
                icon="bicycle-outline"
                onPress={() => navigation.navigate('Tracking', { id: order.id })}
              >
                Track your delivery
              </Button>
            )}
            <Button
              variant="secondary"
              onPress={() =>
                navigation.navigate('Feature', {
                  feature: 'order-tax-documents',
                  orderId: order.id,
                })
              }
            >
              Issued invoices
            </Button>
            {detail.canResume && (
              <Button
                variant="plain"
                disabled={detail.busy}
                onPress={cancel}
                style={{ minHeight: 44, justifyContent: 'center' }}
              >
                Cancel unpaid order
              </Button>
            )}
          </>
        )
      }
      footer={
        detail.canResume && (
          <Button disabled={detail.busy} onPress={resume}>
            Complete payment
          </Button>
        )
      }
    >
      <Notice error onRetry={detail.retry}>
        {detail.error}
      </Notice>
      {detail.loading && <LoadingState label="Loading order…" />}
      {order && (
        <Group style={{ padding: 20, gap: 12 }}>
          <Text style={typography.headlineMd}>{order.orderNumber}</Text>
          <Text style={{ color: colors.outline }}>
            {formatValue(order.createdAt, 'date')}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <StatusPill value={order.status} />
            <StatusPill value={order.paymentStatus} />
          </View>
          <Text style={typography.headlineLgMobile}>
            {formatValue(order.totalAmount, 'money')}
          </Text>
        </Group>
      )}
    </Screen>
  );
}
