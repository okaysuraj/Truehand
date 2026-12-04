import React, { useCallback, useState } from 'react';
import { View, StyleSheet, Alert, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  Screen,
  Text,
  Button,
  Group,
  Row,
  Section,
  Notice,
  TouchableOpacity,
  useAccessibility,
} from '../../components/ui';
import Icon from '../../components/ui/Icon';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';
import { colors, typography, radii } from '../../theme/theme';

export default function ProfileScreen({ navigation, route }) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const { highContrast } = useAccessibility();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setError('');
      if (!user) {
        setProfile(null);
        return;
      }
      api
        .get('/users/me')
        .then(({ data }) => {
          if (active) setProfile(data);
        })
        .catch(() => {
          if (active) {
            setError(
              'Your profile couldn’t be refreshed. Offline options remain available.',
            );
          }
        });
      return () => {
        active = false;
      };
    }, [user?.id, revision]),
  );

  const person = profile || user;
  const name =
    [person?.firstName, person?.lastName].filter(Boolean).join(' ') ||
    'TrueHand Patron';

  const roleInfo = {
    SELLER: {
      screen: 'SellerDashboard',
      title: 'Artisan Studio',
      subtitle: 'Manage products, incoming orders & craft revenue',
      icon: 'storefront-outline',
      badge: 'Artisan Seller',
    },
    DELIVERY: {
      screen: 'DeliveryDashboard',
      title: 'Delivery Run Dashboard',
      subtitle: 'Assigned deliveries, live routes & proof of delivery',
      icon: 'bicycle-outline',
      badge: 'Delivery Partner',
    },
    ADMIN: {
      screen: 'AdminDashboard',
      title: 'Administration',
      subtitle: 'Marketplace moderation, sellers & catalog management',
      icon: 'shield-checkmark-outline',
      badge: 'Administrator',
    },
  }[user?.role];

  const go = (to, params) => () => navigation.navigate(to, params);

  const confirmSignOut = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out of TrueHand?')) {
        logout();
      }
    } else {
      Alert.alert(
        'Sign out',
        'Are you sure you want to sign out of your TrueHand account?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign out', style: 'destructive', onPress: logout },
        ],
      );
    }
  };

  return (
    <Screen
      navigation={navigation}
      title="You"
      subtitle={user ? 'Your orders, artisan pieces & preferences' : undefined}
      back={route?.name !== 'Profile' && navigation?.canGoBack?.()}
      onRefresh={user ? () => setRevision((v) => v + 1) : undefined}
    >
      <Notice error onRetry={() => setRevision((value) => value + 1)}>
        {error}
      </Notice>

      {/* User Header / Hero */}
      {user ? (
        <Group style={styles.userHeroCard}>
          <View style={styles.userHeroRow}>
            <View
              style={[
                styles.avatarCircle,
                highContrast && styles.contrastBorder,
              ]}
            >
              <Text style={styles.avatarText}>
                {(
                  person?.firstName?.[0] ||
                  person?.email?.[0] ||
                  'T'
                ).toUpperCase()}
              </Text>
            </View>

            <View style={{ flex: 1, gap: 4 }}>
              <View style={styles.nameBadgeRow}>
                <Text accessibilityRole="header" style={typography.headlineMd}>
                  {name}
                </Text>
              </View>
              <Text style={styles.userEmail} numberOfLines={1}>
                {person?.email}
              </Text>
              {roleInfo && (
                <View style={styles.roleTag}>
                  <Text style={styles.roleTagText}>{roleInfo.badge}</Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              accessibilityLabel="Edit personal details"
              style={styles.editBtn}
              onPress={go('EditProfile')}
            >
              <Icon name="pencil" size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </Group>
      ) : (
        <View style={styles.guestCard}>
          <View style={styles.guestIconBadge}>
            <Icon name="heart" size={28} color={colors.primary} />
          </View>
          <View style={{ gap: 6, alignItems: 'center' }}>
            <Text style={[typography.headlineMd, { textAlign: 'center' }]}>
              Make yourself at home
            </Text>
            <Text style={styles.guestSubtitle}>
              Save your favourite handcrafted pieces, follow arrivals, and connect with makers.
            </Text>
          </View>
          <View style={styles.guestButtons}>
            <Button style={{ flex: 1 }} onPress={go('Login')}>
              Sign in
            </Button>
            <Button
              variant="secondary"
              style={{ flex: 1 }}
              onPress={go('Register')}
            >
              Create account
            </Button>
          </View>
        </View>
      )}

      {/* Specialized Role Hub (Seller / Courier / Admin) */}
      {roleInfo && (
        <Section title="Your workspace">
          <Group>
            <Row
              icon={roleInfo.icon}
              title={roleInfo.title}
              subtitle={roleInfo.subtitle}
              last
              onPress={go(roleInfo.screen)}
            />
          </Group>
        </Section>
      )}

      {/* Orders & Saved Collections */}
      {user && (
        <Section title="Your collection">
          <Group>
            <Row
              icon="cube-outline"
              title="Orders"
              subtitle="Track orders, shipments & delivery progress"
              onPress={go('Orders')}
            />
            <Row
              icon="heart-outline"
              title="Wishlist"
              subtitle="Saved artisan treasures"
              onPress={go('Wishlist')}
            />
            <Row
              icon="bookmark-outline"
              title="Saved for later"
              subtitle="Items saved from your shopping bag"
              onPress={go('SaveForLater')}
            />
            <Row
              icon="time-outline"
              title="Recently viewed"
              subtitle="Pieces you explored recently"
              last
              onPress={go('RecentlyViewed')}
            />
          </Group>
        </Section>
      )}

      {/* Account Settings & Financial Hub */}
      {user && (
        <Section title="Account & payments">
          <Group>
            <Row
              icon="person-outline"
              title="Personal details"
              subtitle="Name, phone number & biography"
              onPress={go('EditProfile')}
            />
            <Row
              icon="location-outline"
              title="Saved addresses"
              subtitle="Manage shipping locations & defaults"
              onPress={go('ManageAddresses')}
            />
            <Row
              icon="wallet-outline"
              title="Wallet & payouts"
              subtitle="Store balance, transactions & withdrawals"
              onPress={go('Wallet')}
            />
            <Row
              icon="business-outline"
              title="Bank accounts"
              subtitle="Linked bank accounts for payouts & refunds"
              onPress={go('BankAccounts')}
            />
            <Row
              icon="card-outline"
              title="Payment methods"
              subtitle="UPI, cards, and secure checkout options"
              onPress={go('PaymentMethods')}
            />
            <Row
              icon="receipt-outline"
              title="Tax invoices & reports"
              subtitle="GST invoices and annual statements"
              onPress={go('TaxReportsScreen')}
            />
            <Row
              icon="notifications-outline"
              title="Notifications"
              subtitle="Order alerts, price drops & makers"
              onPress={go('NotificationsList')}
            />
            <Row
              icon="settings-outline"
              title="Preferences & security"
              subtitle="Language, password & email verification"
              last
              onPress={go('Settings')}
            />
          </Group>
        </Section>
      )}

      {/* Support & Community */}
      <Section title="A helping hand">
        <Group>
          <Row
            icon="chatbubbles-outline"
            title="My support requests"
            subtitle="View status and message our concierge team"
            onPress={go('MySupportRequestsScreen')}
          />
          <Row
            icon="help-circle-outline"
            title="Help center & FAQs"
            subtitle="Shipping, returns, and buyer protection"
            onPress={go('HelpCenter')}
          />
          <Row
            icon="leaf-outline"
            title="The Artisan Pledge"
            subtitle="Our commitment to handmade craft integrity"
            onPress={go('AuthenticCraft')}
          />
          <Row
            icon="grid-outline"
            title="Feature directory"
            subtitle="Browse all available tools and views"
            last
            onPress={go('FeatureDirectory')}
          />
        </Group>
      </Section>

      {/* Sign Out with Confirmation */}
      {user && (
        <Group>
          <Row
            icon="log-out-outline"
            title="Sign out"
            subtitle="Securely end your session on this device"
            destructive
            last
            onPress={confirmSignOut}
          />
        </Group>
      )}

      {/* Brand Footer */}
      <View style={styles.footerContainer}>
        <Text style={styles.brandTitle}>TrueHand</Text>
        <Text style={styles.brandMotto}>
          Made of human stories · Authentic handcrafted goods
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  userHeroCard: {
    padding: 20,
    gap: 16,
  },
  userHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6EFE8',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  avatarText: {
    ...typography.headlineLg,
    color: colors.primary,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userEmail: {
    ...typography.bodySm,
    color: colors.outline,
  },
  roleTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#E0ECE1',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  roleTagText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F4EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestCard: {
    gap: 16,
    padding: 24,
    borderRadius: radii.large,
    backgroundColor: '#E6EFE8',
    alignItems: 'center',
  },
  guestIconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  guestSubtitle: {
    ...typography.bodySm,
    color: colors.outline,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  guestButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    paddingTop: 8,
  },
  footerContainer: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 20,
  },
  brandTitle: {
    ...typography.labelMd,
    color: colors.primary,
    fontWeight: '700',
  },
  brandMotto: {
    ...typography.caption,
    color: colors.outline,
    textAlign: 'center',
  },
});
