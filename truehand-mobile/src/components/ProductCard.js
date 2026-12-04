import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Ionicons from './ui/Icon';
import { Text, PressableScale, Button } from './ui';
import { colors, typography } from '../theme/theme';
import { formatValue } from '../../../shared/feature-contract';

export default function ProductCard({
  product,
  navigation,
  onAdd,
  busy,
  compact = false,
  footer,
}) {
  const [imageError, setImageError] = useState(false);
  const unavailable =
    product.stockQuantity <= 0 ||
    product.acceptingOrders === false ||
    product.isAvailable === false;
  const open = () =>
    navigation.navigate('ProductDetail', {
      productId: product.id,
      id: product.id,
    });
  return (
    <View style={styles.card}>
      <PressableScale
        onPress={open}
        accessibilityLabel={`View ${product.name}`}
      >
        <View style={styles.imageWrap}>
          {product.imageUrl && !imageError ? (
            <Image
              source={{ uri: product.imageUrl }}
              accessibilityLabel={product.name}
              onError={() => setImageError(true)}
              style={styles.image}
            />
          ) : (
            <View style={[styles.image, styles.placeholder]}>
              <Ionicons name="leaf-outline" size={36} color={colors.outline} />
            </View>
          )}
          {unavailable && (
            <View style={styles.badge}>
              <Text style={typography.caption}>Currently unavailable</Text>
            </View>
          )}
        </View>
        <View style={styles.copy}>
          {!!product.category && (
            <Text style={[typography.caption, { color: colors.outline }]}>
              {product.category}
            </Text>
          )}
          <Text numberOfLines={2} style={typography.labelMd}>
            {product.name}
          </Text>
          <View style={styles.priceRow}>
            <Text style={{ fontWeight: '600', color: colors.primary }}>
              {formatValue(product.price, 'money')}
            </Text>
            {Number(product.averageRating) > 0 && (
              <View style={styles.rating}>
                <Ionicons name="star" size={12} color={colors.terracotta} />
                <Text style={typography.labelSm}>
                  {Number(product.averageRating).toFixed(1)}
                </Text>
              </View>
            )}
          </View>
        </View>
      </PressableScale>
      {!compact && (
        <Button
          variant="secondary"
          disabled={unavailable || busy}
          accessibilityLabel={
            product.variants?.length
              ? `Choose options for ${product.name}`
              : `Add ${product.name} to bag`
          }
          onPress={product.variants?.length ? open : onAdd}
          style={styles.add}
        >
          {product.variants?.length ? 'Choose options' : 'Add to bag'}
        </Button>
      )}
      {footer && <View style={{ padding: 12, paddingTop: 0 }}>{footer}</View>}
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EDEFEA',
    overflow: 'hidden',
  },
  imageWrap: { position: 'relative' },
  image: {
    width: '100%',
    aspectRatio: 0.93,
    backgroundColor: '#EAECE6',
    resizeMode: 'cover',
  },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  copy: { padding: 12, gap: 5 },
  priceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  add: {
    margin: 10,
    marginTop: 0,
    paddingHorizontal: 8,
    minHeight: 48,
    paddingVertical: 12,
    borderRadius: 12,
  },
  badge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    borderRadius: 8,
    backgroundColor: '#FFFFFFEE',
    padding: 6,
  },
});
