import { Button as NativeAction, Field as NativeField } from './ui';
import { Screen, Text, TouchableOpacity } from './ui';
import React, { useState } from 'react';
import * as Location from 'expo-location';

export default function LocationAccess({ navigation }) {
  const [state, setState] = useState({
    busy: false,
    position: null,
    error: '',
  });
  async function request() {
    setState({ busy: true, position: null, error: '' });
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted')
        throw new Error(
          'Location permission was denied. You can change it in your device settings.',
        );
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setState({ busy: false, position: position.coords, error: '' });
    } catch (error) {
      setState({
        busy: false,
        position: null,
        error: error.message || 'Unable to get your location.',
      });
    }
  }
  return (
    <Screen navigation={navigation} title="Location access" keyboard>
      <Text>
        Location access supports address coordinates and delivery tracking.
        Couriers can share their location from an assigned delivery while that
        screen is open.
      </Text>
      <NativeAction disabled={state.busy} accessibilityRole="button" onPress={request}>{state.busy ? 'Getting location…' : 'Allow location access'}</NativeAction>
      {!!state.error && <Text accessibilityRole="alert">{state.error}</Text>}
      {state.position && (
        <Text>
          Reported location: {state.position.latitude.toFixed(6)},{' '}
          {state.position.longitude.toFixed(6)}. Accuracy:{' '}
          {Math.round(state.position.accuracy)} m.
        </Text>
      )}
      <NativeAction onPress={() => navigation.goBack()} variant="secondary">Return to marketplace</NativeAction>
    </Screen>
  );
}
