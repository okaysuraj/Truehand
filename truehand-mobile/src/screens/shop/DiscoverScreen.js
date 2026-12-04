import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '../../components/ui/Icon';
import {
  Screen,
  Text,
  PressableScale,
  Section,
  IconButton,
  Notice,
  Button,
} from '../../components/ui';
import ProductCard from '../../components/ProductCard';
import { colors, typography } from '../../theme/theme';
import api from '../../services/api';

const collections = [
  {
    name: 'Pottery',
    image: require('../../../assets/craft-pottery.jpg'),
    caption: 'Earth, shaped by hand',
  },
  {
    name: 'Textiles',
    image: require('../../../assets/craft-textiles.jpg'),
    caption: 'Every thread, a story',
  },
  {
    name: 'Home',
    image: require('../../../assets/craft-home.jpg'),
    caption: 'Objects to live with',
  },
];
export default function DiscoverScreen({ navigation }) {
  const { width, fontScale } = useWindowDimensions();
  const columns = width >= 360 && fontScale < 1.5 ? 2 : 1;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError('');
      api
        .get('/products/trending')
        .then(({ data }) => {
          if (active)
            setProducts(
              (Array.isArray(data) ? data : data.content || []).slice(0, 4),
            );
        })
        .catch(() => {
          if (active)
            setError(
              'We couldn’t load the latest pieces. You can still explore our collections.',
            );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [revision]),
  );
  const browse = (category) =>
    navigation.navigate('Search', { category: category || undefined });
  return (
    <Screen
      navigation={navigation}
      title="Discover"
      back={false}
      right={
        <IconButton
          icon="heart-outline"
          label="Your wishlist"
          onPress={() => navigation.navigate('Wishlist')}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={() => setRevision((value) => value + 1)}
          tintColor={colors.primary}
        />
      }
    >
      <PressableScale
        onPress={() => browse()}
        accessibilityLabel="Search handmade pieces"
        style={styles.search}
      >
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Ionicons name="search" size={20} color={colors.outline} />
          <Text style={{ color: colors.outline }}>
            Find something meaningful
          </Text>
        </View>
      </PressableScale>
      <PressableScale
        accessibilityLabel="Explore the handmade collection"
        onPress={() => browse()}
        style={styles.hero}
      >
        <Image
          source={require('../../../assets/craft-hero.webp')}
          style={styles.heroImage}
          accessibilityLabel="Handcrafted pottery, woven textiles and natural objects"
        />
        <View style={styles.heroCopy}>
          <Text
            style={[
              typography.caption,
              { color: colors.primary, letterSpacing: 1.5 },
            ]}
          >
            THE ART OF EVERYDAY
          </Text>
          <Text
            style={[typography.headlineLgMobile, { color: colors.primary }]}
          >
            Made by hand.{'\n'}Chosen with care.
          </Text>
          <View style={styles.heroLink}>
            <Text style={[typography.labelMd, { color: colors.primary }]}>
              Explore the collection
            </Text>
            <Ionicons name="arrow-forward" size={19} color={colors.primary} />
          </View>
        </View>
      </PressableScale>
      <Section
        title="Find your craft"
        action="View all"
        onAction={() => navigation.navigate('CategoryGrid')}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10 }}
        >
          {['Pottery', 'Textiles', 'Jewellery', 'Home', 'Art'].map(
            (category) => (
              <PressableScale
                key={category}
                onPress={() => browse(category)}
                style={styles.chip}
              >
                <Text style={typography.labelMd}>{category}</Text>
              </PressableScale>
            ),
          )}
        </ScrollView>
      </Section>
      <Section title="A little more personal">
        {collections.map((collection) => (
          <PressableScale
            key={collection.name}
            onPress={() => browse(collection.name)}
            style={styles.collection}
          >
            <View style={styles.collectionRow}>
              <Image source={collection.image} style={styles.collectionImage} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={typography.headlineMd}>{collection.name}</Text>
                <Text style={[typography.labelSm, { color: colors.outline }]}>
                  {collection.caption}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.primary}
              />
            </View>
          </PressableScale>
        ))}
      </Section>
      <Section
        title="Worth a closer look"
        action="Explore"
        onAction={() => browse()}
      >
        {error ? (
          <Notice error onRetry={() => setRevision((value) => value + 1)}>
            {error}
          </Notice>
        ) : products.length > 0 ? (
          <View style={{ gap: 12 }}>
            {products
              .filter((_, index) => index % columns === 0)
              .map((_, index) => {
                const offset = index * columns;
                return (
                  <View key={offset} style={{ flexDirection: 'row', gap: 12 }}>
                    {products.slice(offset, offset + columns).map((product) => (
                      <ProductCard
                        compact
                        key={product.id}
                        product={product}
                        navigation={navigation}
                      />
                    ))}
                  </View>
                );
              })}
          </View>
        ) : loading ? (
          <View style={styles.softCard}>
            <ActivityIndicator color={colors.primary} />
            <Text style={{ color: colors.outline, textAlign: 'center' }}>
              Finding beautiful things…
            </Text>
          </View>
        ) : (
          <View style={styles.softCard}>
            <Text style={{ color: colors.outline, textAlign: 'center' }}>
              New handmade pieces will appear here.
            </Text>
          </View>
        )}
      </Section>
      <View style={styles.story}>
        <Ionicons name="leaf-outline" size={28} color={colors.primary} />
        <Text style={typography.headlineMd}>
          Good things take a human touch.
        </Text>
        <Text style={{ color: colors.outline }}>
          Meet the people, traditions and considered details behind the things
          you bring home.
        </Text>
        <Button
          variant="secondary"
          onPress={() => navigation.navigate('BrandListing')}
        >
          Meet the makers
        </Button>
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  search: {
    backgroundColor: '#E9EDE6',
    padding: 15,
    borderRadius: 14,
    marginTop: -8,
    minHeight: 48,
    justifyContent: 'center',
  },
  hero: { backgroundColor: '#E8EDE3', borderRadius: 26, overflow: 'hidden' },
  heroImage: { width: '100%', aspectRatio: 1.35, resizeMode: 'cover' },
  heroCopy: { padding: 22, gap: 12 },
  heroLink: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginTop: 2,
  },
  chip: {
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  collection: { borderRadius: 18, backgroundColor: '#fff', overflow: 'hidden' },
  collectionRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
    paddingRight: 16,
  },
  collectionImage: { width: 88, height: 100, resizeMode: 'cover' },
  softCard: {
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  story: { padding: 24, gap: 14, backgroundColor: '#E8EDE3', borderRadius: 24 },
});
