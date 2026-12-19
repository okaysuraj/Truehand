import React from 'react';
import { Screen, EmptyState } from '../../components/ui';

export default function NotFoundScreen({ navigation }) {
  return (
    <Screen navigation={navigation} title="Page not found">
      <EmptyState
        icon="compass-outline"
        title="We could not find that view"
        message="It may have moved or is no longer available. Return home to keep browsing handmade pieces."
        action="Explore collection"
        onAction={() => navigation.navigate('MainTabs', { screen: 'Home' })}
      />
    </Screen>
  );
}
