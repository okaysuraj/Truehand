import React, { useState } from 'react';
import { Image, View, StyleSheet } from 'react-native';
import { Screen, Text, Button, Group, Notice, EmptyState, IconButton } from './ui';
import { LoadingState } from './ui/Feedback';
import ProductCard from './ProductCard';
import { useAuthStore } from '../store/useAuthStore';
import { choosePhotograph } from '../services/photographs';
import api from '../services/api';
import { createImageSearchHook } from '../../../shared/image-search';
import { formatValue } from '../../../shared/feature-contract';
import { colors, typography } from '../theme/theme';

const uploadApi = {
  get: (path, options) => api.get(path, options),
  post: (path, body) =>
    api.post(path, body, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

const useImageSearch = createImageSearchHook(React, uploadApi, (file) => file);

export default function ImageSearch({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const state = useImageSearch(user?.id);
  const [error, setError] = useState('');

  async function choose(camera) {
    setError('');
    try {
      const file = await choosePhotograph(camera);
      if (file) state.select(file);
    } catch (failure) {
      setError(failure.message || 'Unable to choose this photograph.');
    }
  }

  const rows = state.result
    ? [
        { heading: 'Similar pieces' },
        ...state.result.matches.map((match) => ({ match })),
        { heading: 'Previous searches' },
        ...state.history.map((history) => ({ history })),
      ]
    : state.history.map((history) => ({ history }));

  return (
    <Screen
      navigation={navigation}
      title="Visual search"
      subtitle="Find handmade pieces with a similar look and material."
      scrollKey={state.file?.uri}
      listData={rows}
      keyExtractor={(_, index) => String(index)}
      renderItem={({ item }) =>
        item.heading ? (
          <Text accessibilityRole="header" style={typography.headlineMd}>
            {item.heading}
          </Text>
        ) : item.match ? (
          <ProductCard
            compact
            product={{ ...item.match.product, id: item.match.productId }}
            navigation={navigation}
          />
        ) : (
          <Group style={{ padding: 16 }}>
            <Text style={{ color: colors.outline }}>
              {formatValue(item.history.createdAt, 'date')} ·{' '}
              {item.history.matchCount} matches
            </Text>
          </Group>
        )
      }
      listFooter={
        state.result &&
        !state.result.matches.length && (
          <EmptyState
            icon="images-outline"
            title="No close matches yet"
            message="Try another photograph with different lighting or search by name."
          />
        )
      }
    >
      <Notice error>{error || state.error}</Notice>
      {!user ? (
        <EmptyState
          icon="camera-outline"
          title="A new way to find your craft"
          message="Sign in to use visual search with your camera or photo library."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <Button
              style={{ flex: 1, minWidth: 140 }}
              variant="secondary"
              icon="image-outline"
              disabled={state.busy}
              onPress={() => choose(false)}
            >
              Choose photo
            </Button>
            <Button
              style={{ flex: 1, minWidth: 140 }}
              variant="secondary"
              icon="camera-outline"
              disabled={state.busy}
              onPress={() => choose(true)}
            >
              Take photo
            </Button>
          </View>

          {state.file && (
            <View style={styles.previewCard}>
              <Image
                source={{ uri: state.file.uri }}
                accessibilityLabel="Selected search photograph"
                style={styles.previewImage}
                resizeMode="cover"
              />
            </View>
          )}

          <Button
            busy={state.busy}
            disabled={!state.file}
            icon="search"
            onPress={state.search}
          >
            Find visually similar products
          </Button>

          <Button
            variant="plain"
            onPress={() => navigation.navigate('Feature', { feature: 'catalog' })}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            Search catalog by name
          </Button>

          {!state.result && (
            <Text accessibilityRole="header" style={typography.headlineMd}>
              Previous searches
            </Text>
          )}
          {state.loading && <LoadingState label="Loading your searches…" />}
          {!state.loading && !state.history.length && !state.result && (
            <EmptyState
              icon="images-outline"
              title="A fresh perspective"
              message="Choose or capture a photograph to start exploring."
            />
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewCard: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#E9EDE5',
    borderWidth: 1,
    borderColor: '#D4DDD2',
  },
  previewImage: {
    width: '100%',
    aspectRatio: 1.3,
  },
});
