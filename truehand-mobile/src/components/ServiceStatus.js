import { Button as NativeAction, Field as NativeField } from './ui';
import { Screen, Text, TouchableOpacity } from './ui';
import React from 'react';
import api from '../services/api';
import { createServiceStatusHook } from '../../../shared/service-status';
const useServiceStatus = createServiceStatusHook(React, api);
export default function ServiceStatus({ navigation }) {
  const state = useServiceStatus();
  return (
    <Screen navigation={navigation} title="Service status" keyboard>
      {state.loading ? (
        <Text>Checking connection…</Text>
      ) : state.error ? (
        <Text accessibilityRole="alert">{state.error}</Text>
      ) : (
        <>
          <Text>
            {state.data.maintenanceMode
              ? 'Maintenance is enabled.'
              : 'Connected to TrueHand.'}
          </Text>
          {state.data.message && <Text>{state.data.message}</Text>}
        </>
      )}
      <NativeAction accessibilityRole="button" disabled={state.loading} onPress={state.retry} variant="secondary">Retry connection</NativeAction>
      <NativeAction onPress={() => navigation.goBack()} variant="secondary">Return to marketplace</NativeAction>
      <NativeAction onPress={() => navigation.navigate('Feature', {
  feature: 'help'
})}>Help</NativeAction>
    </Screen>
  );
}
