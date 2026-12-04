import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  ActivityIndicator,
  Linking,
  Platform,
  StyleSheet,
} from 'react-native';
import Constants from 'expo-constants';
import MapView, { Marker } from 'react-native-maps';
import {
  Screen,
  Text,
  Button,
  IconButton,
  Field,
  Group,
  Row,
  Section,
  Notice,
  EmptyState,
  useAccessibility,
} from '../../components/ui';
import { LoadingState, StatusPill } from '../../components/ui/Feedback';
import Icon from '../../components/ui/Icon';
import api from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import {
  createDeliveryTrackingHook,
  canManageDelivery,
  canShareDeliveryLocation,
  deliveryActionEndpoint,
  mapLink,
} from '../../../../shared/delivery-tracking';
import { useDeliveryLocation } from '../../services/delivery-location';
import { formatValue } from '../../../../shared/feature-contract';
import MarketplaceFeature from '../../components/MarketplaceFeature';
import { colors, typography, radii } from '../../theme/theme';

const useDeliveryTracking = createDeliveryTrackingHook(React, api);

export default function TrackingScreen({ route, navigation }) {
  const { reduceMotion, highContrast } = useAccessibility();
  const mapRef = useRef(null);
  const [exploreMap, setExploreMap] = useState(false);
  const id = route?.params?.orderId || route?.params?.id;
  const user = useAuthStore((state) => state.user);
  const { delivery, events, error, loading, reload } = useDeliveryTracking(
    id,
    user?.id,
  );
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const manage = canManageDelivery(delivery, user);
  const point = delivery?.currentLocation;

  useEffect(() => {
    if (point && !exploreMap) {
      mapRef.current?.animateCamera(
        {
          center: {
            latitude: Number(point.latitude),
            longitude: Number(point.longitude),
          },
        },
        { duration: reduceMotion ? 0 : 300 },
      );
    }
  }, [point?.latitude, point?.longitude, exploreMap, reduceMotion]);

  const sharing = useDeliveryLocation(id, user, delivery);
  const embeddedMap =
    Platform.OS === 'ios' ||
    Constants.executionEnvironment === 'storeClient' ||
    !!process.env.EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_API_KEY;

  async function act(path, body) {
    setBusy(true);
    setNotice('');
    try {
      await api.post(deliveryActionEndpoint(id, path), body);
      setNotice(
        path === 'handover-code'
          ? 'Handover code sent to the customer via email and SMS.'
          : path === 'verify-otp'
            ? 'Handover code verified successfully.'
            : 'Delivery status updated.',
      );
      if (path === 'verify-otp') {
        setCode('');
      }
      reload();
    } catch (failure) {
      setNotice(
        failure.response?.data?.error ||
          failure.response?.data?.message ||
          'Unable to update delivery. Please retry.',
      );
    } finally {
      setBusy(false);
    }
  }

  if (!id) {
    return (
      <MarketplaceFeature
        feature={user?.role === 'DELIVERY' ? 'delivery-tasks' : 'orders'}
        route={route}
        navigation={navigation}
      />
    );
  }

  const partnerName = delivery?.deliveryBoy
    ? [delivery.deliveryBoy.firstName, delivery.deliveryBoy.lastName]
        .filter(Boolean)
        .join(' ')
    : null;

  return (
    <Screen
      navigation={navigation}
      title="Live delivery"
      subtitle={delivery?.order?.orderNumber ? `Order #${delivery.order.orderNumber}` : undefined}
      keyboard
      onRefresh={user ? reload : undefined}
      refreshing={!!user && loading}
    >
      <Notice error onRetry={reload}>
        {error}
      </Notice>
      <Notice>{notice}</Notice>

      {!user ? (
        <EmptyState
          icon="lock-closed-outline"
          title="Sign in to follow delivery"
          message="View real-time map updates, courier status, and package timeline."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : loading && !delivery ? (
        <LoadingState label="Locating your handcrafted package…" />
      ) : delivery ? (
        <View style={styles.container}>
          {/* Hero Package Status Card */}
          <Group style={styles.heroCard}>
            <View style={styles.heroHeader}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.eyebrow}>
                  {delivery.status === 'DELIVERED'
                    ? 'PACKAGE DELIVERED'
                    : delivery.status === 'IN_TRANSIT'
                      ? 'OUT FOR DELIVERY'
                      : 'ORDER IN PROGRESS'}
                </Text>
                <Text accessibilityRole="header" style={typography.headlineMd}>
                  {delivery.status === 'DELIVERED'
                    ? 'Handed to recipient'
                    : delivery.status === 'IN_TRANSIT'
                      ? 'Arriving today'
                      : 'Preparing for courier'}
                </Text>
              </View>
              <StatusPill value={delivery.status} />
            </View>

            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Estimated arrival</Text>
                <Text style={styles.detailValue}>
                  {delivery.estimatedDeliveryTime
                    ? formatValue(delivery.estimatedDeliveryTime, 'date')
                    : 'Within 2–4 business days'}
                </Text>
              </View>

              {delivery.actualDeliveryTime && (
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Delivered on</Text>
                  <Text style={styles.detailValue}>
                    {formatValue(delivery.actualDeliveryTime, 'date')}
                  </Text>
                </View>
              )}

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Courier partner</Text>
                <Text style={styles.detailValue}>
                  {partnerName || 'Assigning local courier'}
                </Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Delivery address</Text>
                <Text numberOfLines={2} style={styles.detailValue}>
                  {delivery.order.deliveryAddress || 'Address on file'}
                </Text>
              </View>
            </View>

            <View style={styles.heroActions}>
              <Button
                variant="secondary"
                icon="chatbubble-ellipses-outline"
                onPress={() =>
                  navigation.navigate('ContactDeliveryAgent', {
                    orderId: id,
                    id,
                  })
                }
              >
                Message courier
              </Button>
            </View>
          </Group>

          {/* Interactive Map View */}
          {point ? (
            <Section title="Courier location">
              <View
                style={[
                  styles.mapWrapper,
                  highContrast && styles.contrastBorder,
                ]}
              >
                {embeddedMap ? (
                  <MapView
                    ref={mapRef}
                    key={id}
                    accessibilityLabel="Live courier GPS map"
                    scrollEnabled={exploreMap}
                    zoomEnabled={exploreMap}
                    rotateEnabled={false}
                    pitchEnabled={false}
                    style={styles.map}
                    initialRegion={{
                      latitude: Number(point.latitude),
                      longitude: Number(point.longitude),
                      latitudeDelta: 0.02,
                      longitudeDelta: 0.02,
                    }}
                  >
                    <Marker
                      coordinate={{
                        latitude: Number(point.latitude),
                        longitude: Number(point.longitude),
                      }}
                      title={partnerName || 'Courier'}
                      description="Latest reported GPS position"
                    >
                      <View style={styles.markerContainer}>
                        <View style={styles.markerBadge}>
                          <Icon name="bicycle" size={18} color="#fff" />
                        </View>
                        <View style={styles.markerArrow} />
                      </View>
                    </Marker>
                  </MapView>
                ) : (
                  <View style={styles.mapFallback}>
                    <Icon name="map-outline" size={36} color={colors.primary} />
                    <Text style={{ textAlign: 'center', color: colors.outline }}>
                      Map display preview available on device
                    </Text>
                  </View>
                )}

                <View style={styles.mapOverlayControls}>
                  {embeddedMap && (
                    <Button
                      variant="secondary"
                      style={styles.mapControlBtn}
                      icon={exploreMap ? 'locate-outline' : 'map-outline'}
                      onPress={() => setExploreMap((current) => !current)}
                    >
                      {exploreMap ? 'Lock on courier' : 'Explore map'}
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    style={styles.mapControlBtn}
                    icon="open-outline"
                    onPress={() =>
                      Linking.openURL(mapLink(point)).catch(() =>
                        setNotice('Unable to open navigation map application.'),
                      )
                    }
                  >
                    External maps
                  </Button>
                </View>
              </View>
              <Text style={styles.timestampNote}>
                Last location update: {formatValue(point.timestamp, 'date')}
              </Text>
            </Section>
          ) : (
            <Group style={styles.noLocationCard}>
              <Icon name="navigate-circle-outline" size={28} color={colors.outline} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={typography.labelMd}>GPS tracking initializing</Text>
                <Text style={styles.secondaryText}>
                  Location will stream once the courier begins their transit route.
                </Text>
              </View>
            </Group>
          )}

          {/* Courier Management Actions (Role Gated) */}
          {manage && (
            <Section title="Delivery operations">
              <Group style={styles.manageCard}>
                <View style={styles.manageHeader}>
                  <Icon name="shield-checkmark-outline" size={20} color={colors.primary} />
                  <Text style={typography.labelMd}>Courier action center</Text>
                </View>

                {delivery.status === 'ASSIGNED' && (
                  <Button
                    icon="bicycle-outline"
                    busy={busy}
                    disabled={busy}
                    onPress={() => act('start')}
                  >
                    Start delivery transit
                  </Button>
                )}

                {delivery.status === 'IN_TRANSIT' && (
                  <View style={{ gap: 14 }}>
                    <Button
                      variant="secondary"
                      icon="mail-outline"
                      busy={busy}
                      disabled={busy}
                      onPress={() => act('handover-code')}
                    >
                      Resend handover code to customer
                    </Button>

                    <Field
                      label="Customer handover code"
                      hint="6-digit verification code provided by the customer at doorstep."
                      keyboardType="number-pad"
                      maxLength={6}
                      value={code}
                      onChangeText={setCode}
                    />

                    <Button
                      icon="checkmark-circle-outline"
                      busy={busy}
                      disabled={busy || !/^\d{6}$/.test(code.trim())}
                      onPress={() =>
                        act('verify-otp', {
                          otp: code.trim(),
                        })
                      }
                    >
                      Verify handover code
                    </Button>

                    <Button
                      variant="secondary"
                      icon="checkbox-outline"
                      busy={busy}
                      disabled={busy}
                      onPress={() => act('complete')}
                    >
                      Mark delivered
                    </Button>
                  </View>
                )}
              </Group>
            </Section>
          )}

          {/* Live GPS Broadcast Console (Delivery Agent) */}
          {canShareDeliveryLocation(delivery, user) && (
            <Section title="Live GPS broadcasting">
              <Group style={styles.manageCard}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={[
                      styles.statusDot,
                      {
                        backgroundColor: sharing.enabled
                          ? colors.primary
                          : colors.outline,
                      },
                    ]}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={typography.labelMd}>
                      {sharing.enabled ? 'Live GPS broadcasting active' : 'GPS sharing idle'}
                    </Text>
                    <Text style={styles.secondaryText}>
                      Streams real-time coordinates to customer while this screen is active.
                    </Text>
                  </View>
                </View>

                <Button
                  variant={sharing.enabled ? 'secondary' : 'primary'}
                  icon={sharing.enabled ? 'stop-circle-outline' : 'navigate-outline'}
                  onPress={sharing.toggle}
                >
                  {sharing.enabled ? 'Stop GPS broadcasting' : 'Broadcast live GPS'}
                </Button>

                {sharing.lastSent && (
                  <Text style={styles.timestampNote}>
                    Last broadcast ping: {formatValue(sharing.lastSent, 'date')}
                  </Text>
                )}

                {!!sharing.error && (
                  <Notice error>{sharing.error}</Notice>
                )}
              </Group>
            </Section>
          )}

          {/* Vertical Stepper Timeline */}
          <Section title="Order journey">
            {events && events.length > 0 ? (
              <Group style={{ paddingVertical: 14 }}>
                {events.map((event, index) => {
                  const isLatest = index === 0;
                  const isLast = index === events.length - 1;
                  return (
                    <View key={event.id || index} style={styles.timelineRow}>
                      {/* Timeline Icon Column */}
                      <View style={styles.timelineGutter}>
                        <View
                          style={[
                            styles.timelineNode,
                            isLatest && styles.timelineNodeActive,
                          ]}
                        >
                          <Icon
                            name={
                              event.status === 'DELIVERED'
                                ? 'checkmark'
                                : event.status === 'IN_TRANSIT'
                                  ? 'bicycle'
                                  : 'ellipse'
                            }
                            size={isLatest ? 12 : 8}
                            color={isLatest ? '#fff' : colors.primary}
                          />
                        </View>
                        {!isLast && <View style={styles.timelineLine} />}
                      </View>

                      {/* Timeline Content */}
                      <View style={styles.timelineBody}>
                        <View style={styles.timelineHeader}>
                          <Text
                            style={[
                              typography.labelMd,
                              isLatest && { color: colors.primary, fontWeight: '700' },
                            ]}
                          >
                            {event.status?.replace(/_/g, ' ')}
                          </Text>
                          <Text style={styles.timelineDate}>
                            {formatValue(event.createdAt, 'date')}
                          </Text>
                        </View>
                        {!!event.message && (
                          <Text style={styles.timelineMessage}>
                            {event.message}
                          </Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </Group>
            ) : (
              <EmptyState
                icon="time-outline"
                title="No events yet"
                message="Status milestones will appear as the package moves."
              />
            )}
          </Section>

          {/* Package Content Items */}
          <Section title="Items in this package">
            <Group>
              {delivery.order?.orderItems?.map((item, index, all) => (
                <Row
                  key={item.id || index}
                  icon="gift-outline"
                  title={item.productName || 'Handcrafted item'}
                  subtitle={`${item.variantDescription || item.variantSku || 'Standard'} · Qty: ${item.quantity}`}
                  last={index === all.length - 1}
                  trailing={
                    item.price != null ? (
                      <Text style={{ fontWeight: '600' }}>
                        {formatValue(item.price * (item.quantity || 1), 'money')}
                      </Text>
                    ) : null
                  }
                />
              ))}
            </Group>
          </Section>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  heroCard: {
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#E6EFE8',
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.primary,
    letterSpacing: 0.8,
  },
  detailsGrid: {
    gap: 10,
    paddingTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  detailLabel: {
    ...typography.labelSm,
    color: colors.outline,
    flex: 1,
  },
  detailValue: {
    ...typography.bodySm,
    fontWeight: '500',
    color: colors.charcoal,
    flex: 1,
    textAlign: 'right',
  },
  heroActions: {
    paddingTop: 8,
  },
  mapWrapper: {
    height: 320,
    borderRadius: radii.large,
    overflow: 'hidden',
    backgroundColor: '#E7EBE4',
    position: 'relative',
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 24,
  },
  mapOverlayControls: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    gap: 10,
  },
  mapControlBtn: {
    flex: 1,
    minHeight: 44,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingVertical: 10,
  },
  markerContainer: {
    alignItems: 'center',
  },
  markerBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  markerArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.primary,
  },
  timestampNote: {
    ...typography.caption,
    color: colors.outline,
    paddingHorizontal: 4,
  },
  noLocationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
  },
  secondaryText: {
    ...typography.bodySm,
    color: colors.outline,
  },
  manageCard: {
    padding: 18,
    gap: 14,
  },
  manageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timelineRow: {
    flexDirection: 'row',
    minHeight: 56,
  },
  timelineGutter: {
    width: 32,
    alignItems: 'center',
  },
  timelineNode: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#E6EFE8',
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  timelineNodeActive: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    borderColor: '#D4E4D8',
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#DDE4DA',
    marginVertical: 2,
  },
  timelineBody: {
    flex: 1,
    paddingLeft: 8,
    paddingBottom: 18,
    gap: 3,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  timelineDate: {
    ...typography.caption,
    color: colors.outline,
  },
  timelineMessage: {
    ...typography.bodySm,
    color: colors.outline,
  },
});
