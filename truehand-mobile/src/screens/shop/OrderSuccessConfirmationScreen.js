import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Screen, Text, Button, Group, Notice, EmptyState } from '../../components/ui';
import { LoadingState, StatusPill } from '../../components/ui/Feedback';
import { formatValue } from '../../../../shared/feature-contract';
import { colors, typography } from '../../theme/theme';
import api from '../../services/api';

export default function OrderSuccessConfirmationScreen({ navigation, route }) {
  const id = route?.params?.id || route?.params?.orderId;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setOrder(null);
    setError('');
    if (!id) {
      setError('Select an order to view its confirmation.');
      return;
    }
    api
      .get('/orders/' + encodeURIComponent(id))
      .then(({ data }) => {
        if (active) setOrder(data);
      })
      .catch((failure) => {
        if (active)
          setError(failure.response?.data?.error || 'Unable to load your order.');
      });
    return () => {
      active = false;
    };
  }, [id, revision]);

  const isPaid = order?.paymentStatus === 'PAID';

  return (
    <Screen
      navigation={navigation}
      title={isPaid ? 'On its way to you.' : 'Order status'}
      subtitle={isPaid ? 'Thank you for supporting independent makers.' : undefined}
      contentStyle={{ gap: 20 }}
    >
      <Notice error onRetry={() => setRevision((value) => value + 1)}>
        {error}
      </Notice>
      {!order && !error && <LoadingState label="Loading your order…" />}
      {order && (
        <>
          <EmptyState
            icon={isPaid ? 'checkmark-circle-outline' : 'receipt-outline'}
            title={isPaid ? 'Thank you for choosing handmade.' : order.orderNumber}
            message={`Order #${order.orderNumber}`}
          />
          <Group style={{ padding: 20, gap: 12 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <StatusPill value={order.paymentStatus} />
              <StatusPill value={order.status} />
            </View>
            <View style={{ gap: 4 }}>
              <Text style={[typography.labelSm, { color: colors.outline }]}>Total amount</Text>
              <Text style={typography.headlineMd}>{formatValue(order.totalAmount, 'money')}</Text>
            </View>
            <View style={{ gap: 4 }}>
              <Text style={[typography.labelSm, { color: colors.outline }]}>Delivery address</Text>
              <Text>{order.deliveryAddress}</Text>
            </View>
            <View style={{ gap: 4 }}>
              <Text style={[typography.labelSm, { color: colors.outline }]}>Estimated delivery</Text>
              <Text style={{ color: colors.primary, fontWeight: '500' }}>
                {order.delivery?.estimatedDeliveryTime
                  ? formatValue(order.delivery.estimatedDeliveryTime, 'date')
                  : 'Awaiting an estimate'}
              </Text>
            </View>
          </Group>
          <View style={{ gap: 12, marginTop: 4 }}>
            <Button
              onPress={() =>
                navigation.navigate('OrderDetail', { id: order.id, orderId: order.id })
              }
            >
              View order details
            </Button>
            {isPaid && (
              <Button
                variant="secondary"
                icon="bicycle-outline"
                onPress={() => navigation.navigate('Tracking', { id: order.id })}
              >
                Track delivery
              </Button>
            )}
            <Button
              variant="plain"
              onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              Continue shopping
            </Button>
          </View>
        </>
      )}
    </Screen>
  );
}
