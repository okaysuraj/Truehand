import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import definitions from '../../../../shared/marketplace-features.json';
import {
  Screen,
  Text,
  Group,
  Row,
  SearchField,
  EmptyState,
} from '../../components/ui';
import { StatusPill } from '../../components/ui/Feedback';
import { useAuthStore } from '../../store/useAuthStore';
import MarketplaceFeature from '../../components/MarketplaceFeature';
import { colors, typography } from '../../theme/theme';

export function FeatureScreen({ route, navigation }) {
  const feature = route.params?.feature;
  return definitions[feature] ? (
    <MarketplaceFeature
      feature={feature}
      route={route}
      navigation={navigation}
    />
  ) : (
    <Screen navigation={navigation} title="Not found">
      <EmptyState
        icon="compass-outline"
        title="Let’s find your way back"
        action="Explore TrueHand"
        onAction={() => navigation.navigate('MainTabs')}
      />
    </Screen>
  );
}

export default function FeatureDirectoryScreen({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const [search, setSearch] = useState('');

  const features = Object.entries(definitions).filter(
    ([, definition]) =>
      (!definition.roles || definition.roles.includes(user?.role)) &&
      (definition.title.toLowerCase().includes(search.toLowerCase()) ||
        (definition.description &&
          definition.description.toLowerCase().includes(search.toLowerCase()))),
  );

  return (
    <Screen
      navigation={navigation}
      title="Explore TrueHand"
      subtitle="Complete index of artisan features, tools & utilities."
      scrollKey={search}
      listData={features}
      keyExtractor={([feature]) => feature}
      renderItem={({ item: [feature, definition] }) => (
        <Group>
          <Row
            title={definition.title}
            subtitle={definition.description || (definition.kind ? `Type: ${definition.kind}` : undefined)}
            last
            onPress={() => navigation.navigate('Feature', { feature })}
            trailing={
              definition.kind ? (
                <View style={styles.kindTag}>
                  <Text style={styles.kindTagText}>
                    {definition.kind.toUpperCase()}
                  </Text>
                </View>
              ) : null
            }
          />
        </Group>
      )}
    >
      <SearchField
        placeholder="Find an account, seller or shop feature"
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.countRow}>
        <Text style={styles.countText}>
          {features.length} {features.length === 1 ? 'feature' : 'features'} available
        </Text>
      </View>

      {!features.length && (
        <EmptyState
          icon="search-outline"
          title="No features matched"
          message="Try searching with a different keyword like orders, wallet, or seller."
          action="Clear search"
          onAction={() => setSearch('')}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  countRow: {
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  countText: {
    ...typography.caption,
    color: colors.outline,
  },
  kindTag: {
    backgroundColor: '#EEF3EC',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  kindTagText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    fontSize: 10,
  },
});
