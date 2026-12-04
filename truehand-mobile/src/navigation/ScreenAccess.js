import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Screen, EmptyState } from '../components/ui';
import MarketplaceFeature from '../components/MarketplaceFeature';
import { useAuthStore } from '../store/useAuthStore';
import ErrorBoundary from '../components/ErrorBoundary';
import { colors } from '../theme/theme';

// An omitted roles field is public; null requires sign-in; an array restricts roles.
export function createScreen({
  component: Component,
  feature,
  props: defaults,
  roles,
}) {
  function Content(props) {
    return feature ? (
      <MarketplaceFeature {...props} feature={feature} />
    ) : (
      <Component {...props} {...defaults} />
    );
  }

  return function ScreenWrapper(props) {
    const user = useAuthStore((state) => state.user);
    const loading = useAuthStore((state) => state.loading);

    if (roles !== undefined) {
      if (loading) {
        return (
          <View
            style={{
              flex: 1,
              backgroundColor: colors.background,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ActivityIndicator color={colors.primary} size="large" />
          </View>
        );
      }

      if (!user || (roles && !roles.includes(user.role))) {
        return (
          <Screen
            navigation={props.navigation}
            title={user ? 'Account access' : 'Make yourself at home'}
          >
            <EmptyState
              icon="person-circle-outline"
              title={user ? 'A different workspace' : 'A little more personal'}
              message={
                user
                  ? 'This workspace requires a different account role.'
                  : 'Sign in to see your orders, saved pieces and account.'
              }
              action={user ? 'Go back' : 'Sign in'}
              onAction={() => {
                if (user) {
                  if (props.navigation?.canGoBack && props.navigation.canGoBack()) {
                    props.navigation.goBack();
                  } else {
                    props.navigation?.navigate('MainTabs');
                  }
                } else {
                  props.navigation?.navigate('Login');
                }
              }}
            />
          </Screen>
        );
      }
    }

    return (
      <ErrorBoundary scope="Screen" navigation={props.navigation}>
        <Content {...props} />
      </ErrorBoundary>
    );
  };
}
