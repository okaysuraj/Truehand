import React from 'react';
import { View } from 'react-native';
import { Screen, EmptyState } from '../../components/ui';
import MarketplaceFeature from '../../components/MarketplaceFeature';
import { useAuthStore } from '../../store/useAuthStore';

export default function TaxReportsScreen(props) {
  const user = useAuthStore((s) => s.user);
  const role = user?.role;

  if (!user) {
    return (
      <Screen navigation={props.navigation} title="Tax documents">
        <EmptyState
          icon="document-text-outline"
          title="Sign in for tax reports"
          message="View GST invoices, annual sales summaries, and tax certificates."
          action="Sign in"
          onAction={() => props.navigation.navigate('Login')}
        />
      </Screen>
    );
  }

  const feature =
    role === 'SELLER'
      ? 'seller-tax-documents'
      : role === 'ADMIN'
        ? 'admin-tax-documents'
        : 'order-tax-documents';

  return (
    <View style={{ flex: 1 }}>
      <MarketplaceFeature {...props} feature={feature} />
    </View>
  );
}
