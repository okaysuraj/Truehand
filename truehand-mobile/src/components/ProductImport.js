import React, { useState } from 'react';
import { View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as Crypto from 'expo-crypto';
import { Screen, Text, Button, Group, EmptyState, Notice } from './ui';
import { StatusPill } from './ui/Feedback';
import { useAuthStore } from '../store/useAuthStore';
import api from '../services/api';
import {
  createProductImportHook,
  importInstructions,
} from '../../../shared/product-import';
import { formatValue } from '../../../shared/feature-contract';
import { colors, typography } from '../theme/theme';

const uploadApi = {
  post: (path, body, options) =>
    api.post(path, body, {
      ...options,
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

const useImport = createProductImportHook(
  React,
  uploadApi,
  (file) => ({
    uri: file.uri,
    name: file.name,
    type: file.mimeType || 'text/csv',
  }),
  () => Crypto.randomUUID(),
);

export default function ProductImport({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const state = useImport(user);
  const [error, setError] = useState('');

  async function choose() {
    setError('');
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: [
          'text/csv',
          'text/comma-separated-values',
          'application/csv',
          'text/plain',
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (!picked.canceled) state.select(picked.assets[0]);
    } catch (failure) {
      setError(failure.message || 'Unable to select this CSV.');
    }
  }

  const rows = [
    ...(state.result?.errors || []).map((row) => ({ ...row, failed: true })),
    ...(state.result?.rows || []),
  ];

  return (
    <Screen
      navigation={navigation}
      title="Import products"
      subtitle="Upload catalog items in bulk via CSV."
      scrollKey={state.result}
      listData={rows}
      keyExtractor={(row, index) => String(index)}
      renderItem={({ item }) =>
        item.failed ? (
          <Notice error>{`Row ${item.row}: ${item.error}`}</Notice>
        ) : (
          <Group style={{ padding: 18, gap: 6 }}>
            <Text style={typography.labelMd}>{item.name}</Text>
            <Text style={{ color: colors.outline }}>{item.category}</Text>
            <Text style={{ fontWeight: '500' }}>
              {formatValue(item.price, 'money')} · {item.stockQuantity} in stock
            </Text>
          </Group>
        )
      }
      footer={
        state.result?.valid &&
        state.result.rows && (
          <Button busy={state.busy} onPress={() => state.submit(false)}>
            Import validated products
          </Button>
        )
      }
    >
      <Notice error>{error || state.error}</Notice>
      {!user ? (
        <EmptyState
          icon="cloud-upload-outline"
          title="Bring your collection to TrueHand"
          message="Sign in with your artisan account to upload products in bulk."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : !state.permitted ? (
        <EmptyState
          icon="lock-closed-outline"
          title="Artisan account required"
          message="Product bulk import is reserved for registered sellers and artisans."
        />
      ) : (
        <>
          <Group style={{ padding: 18, gap: 10 }}>
            <Text style={[typography.labelMd, { color: colors.primary }]}>
              CSV Format Guidelines
            </Text>
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.charcoal }}>
              {importInstructions}
            </Text>
          </Group>

          <View style={{ gap: 12 }}>
            <Button
              variant="secondary"
              onPress={() =>
                navigation.navigate('Feature', { feature: 'categories' })
              }
            >
              View existing categories
            </Button>
            <Button
              icon="document-outline"
              disabled={state.busy}
              onPress={choose}
            >
              Choose CSV file
            </Button>
          </View>

          {state.file && (
            <Group style={{ padding: 18, gap: 12 }}>
              <View style={{ gap: 4 }}>
                <Text style={[typography.labelSm, { color: colors.outline }]}>
                  Selected file
                </Text>
                <Text style={typography.labelMd}>{state.file.name}</Text>
              </View>
              <Button busy={state.busy} onPress={() => state.submit(true)}>
                Validate and preview
              </Button>
            </Group>
          )}

          {state.result?.rows && (
            <Text accessibilityRole="header" style={typography.headlineMd}>
              {state.result.rows.length} products validated
            </Text>
          )}

          {state.result?.createdCount > 0 && (
            <Notice>
              {`Successfully imported ${state.result.createdCount} products.`}
            </Notice>
          )}
        </>
      )}
    </Screen>
  );
}
