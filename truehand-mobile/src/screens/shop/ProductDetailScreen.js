import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Ionicons from '../../components/ui/Icon';
import {
  Screen,
  Text,
  Button,
  Field,
  Section,
  Group,
  Row,
  Notice,
  TouchableOpacity,
  IconButton,
  TextInput,
} from '../../components/ui';
import ProductCard from '../../components/ProductCard';
import api from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { useCartStore } from '../../store/useCartStore';
import { colors, typography } from '../../theme/theme';
import {
  createProductDetailHook,
  selectedProduct,
  variantLabel,
} from '../../../../shared/product-detail';
import { formatValue } from '../../../../shared/feature-contract';
const useProductDetail = createProductDetailHook(React, api);

export default function ProductDetailScreen({ route, navigation }) {
  const id =
    route.params?.productId || route.params?.id || route.params?.product?.id;
  const user = useAuthStore((state) => state.user);
  const addToCart = useCartStore((state) => state.addToCart);
  const {
    product,
    reviews,
    questions,
    gallery,
    recommendations,
    error,
    loading,
    reload,
  } = useProductDetail(id, user?.id);
  const [variantId, setVariantId] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [writeError, setWriteError] = useState('');
  const [question, setQuestion] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [photo, setPhoto] = useState(0);
  const { width, fontScale } = useWindowDimensions();
  const photoWidth = Math.min(width - 40, 680);
  const variant = product?.variants?.find((item) => item.id === variantId);
  const stock = variant
    ? variant.stockQuantity
    : product?.variants?.length
      ? 0
      : product?.stockQuantity;
  const price =
    Number(product?.price || 0) + Number(variant?.additionalPrice || 0);
  const unavailable =
    !product ||
    product.isAvailable === false ||
    product.acceptingOrders === false ||
    !Number.isInteger(Number(quantity)) ||
    Number(quantity) < 1 ||
    Number(quantity) > Math.min(1000, Number(stock) || 0);
  const images = variant?.imageUrl
    ? [{ imageUrl: variant.imageUrl, caption: variantLabel(variant) }]
    : gallery.length
      ? gallery
      : product?.imageUrl
        ? [{ imageUrl: product.imageUrl }]
        : [];
  async function mutate(action, message = 'Saved.') {
    if (busy) return;
    setBusy(true);
    setNotice('');
    setWriteError('');
    try {
      if ((await action()) !== false) {
        setNotice(message);
        reload();
      } else
        setWriteError(
          useCartStore.getState().error ||
            'This piece could not be added. Please check its availability.',
        );
    } catch (failure) {
      setWriteError(
        failure.response?.data?.error ||
          failure.message ||
          'Unable to save. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen
      navigation={navigation}
      title="The details"
      largeTitle={false}
      footer={
        product && (
          <View style={{ gap: 10 }}>
            <View style={styles.priceRow}>
              <View>
                <Text style={[typography.labelSm, { color: colors.outline }]}>
                  Your selection
                </Text>
                <Text style={typography.headlineMd}>
                  {formatValue(
                    price *
                      (Number.isInteger(Number(quantity)) &&
                      Number(quantity) > 0
                        ? Number(quantity)
                        : 1),
                    'money',
                  )}
                </Text>
              </View>
              <Text style={[typography.labelSm, { color: colors.outline }]}>
                {Number(stock) > 0
                  ? stock + ' available'
                  : product.variants?.length && !variant
                    ? 'Choose an option'
                    : 'Out of stock'}
              </Text>
            </View>
            <Button
              icon="bag-handle-outline"
              busy={busy}
              disabled={unavailable}
              onPress={() =>
                mutate(
                  () =>
                    addToCart(
                      selectedProduct(product, variant),
                      Number(quantity),
                    ),
                  'Added to your bag.',
                )
              }
            >
              Add to bag
            </Button>
          </View>
        )
      }
    >
      {loading && (
        <ActivityIndicator
          accessibilityLabel="Loading product"
          color={colors.primary}
        />
      )}
      <Notice error onRetry={reload}>
        {error}
      </Notice>
      <Notice error>{writeError}</Notice>
      <Notice>{notice}</Notice>
      {product && (
        <>
          <View style={{ gap: 12 }}>
        <Button variant="plain" icon="expand-outline" onPress={() => navigation.navigate('ProductImageGallery', { productId: product.id, images, initialIndex: photo })}>View all photographs</Button>
            {images.length ? (
              <ScrollView
                key={variantId || 'gallery'}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(event) =>
                  setPhoto(
                    Math.round(event.nativeEvent.contentOffset.x / photoWidth),
                  )
                }
                style={{ borderRadius: 24 }}
              >
                {images.map((image, index) => (
                  <Image
                    key={image.id ?? index}
                    source={{ uri: image.imageUrl }}
                    accessibilityLabel={
                      (image.caption || product.name) +
                      ', photo ' +
                      (index + 1) +
                      ' of ' +
                      images.length
                    }
                    style={{
                      width: photoWidth,
                      height: photoWidth * 1.05,
                      backgroundColor: '#EAECE6',
                      resizeMode: 'cover',
                    }}
                  />
                ))}
              </ScrollView>
            ) : (
              <View style={styles.noImage}>
                <Ionicons
                  name="leaf-outline"
                  size={48}
                  color={colors.outline}
                />
                <Text>Photographs coming soon</Text>
              </View>
            )}
            {images.length > 1 && (
              <View style={styles.dots}>
                {images.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.dot,
                      index === Math.min(photo, images.length - 1) && {
                        backgroundColor: colors.primary,
                        width: 18,
                      },
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
          <View style={{ gap: 8 }}>
            <Text style={[typography.labelSm, { color: colors.primary }]}>
              {product.category}
            </Text>
            <Text
              accessibilityRole="header"
              style={typography.headlineLgMobile}
            >
              {product.name}
            </Text>
            <Text style={{ color: colors.outline }}>
              By {product.sellerName || 'a TrueHand maker'}
            </Text>
            <View style={styles.priceRow}>
              <Text style={[typography.headlineMd, { color: colors.primary }]}>
                {formatValue(price, 'money')}
              </Text>
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
              >
                <Ionicons name="star" size={15} color={colors.terracotta} />
                <Text style={typography.labelSm}>
                  {Number(product.averageRating || 0).toFixed(1)} ·{' '}
                  {product.reviewCount || 0} reviews
                </Text>
              </View>
            </View>
          </View>
          <Section title="The story behind it">
            <Text
              style={{ color: colors['on-surface-variant'], lineHeight: 26 }}
            >
              {product.description ||
                'Ask the maker for more details about this piece.'}
            </Text>
          </Section>
          {!!product.variants?.length && (
            <Section title="Make it yours">
              <View style={{ gap: 10 }}>
                {product.variants.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: variantId === item.id }}
                    style={[
                      styles.option,
                      variantId === item.id && styles.selected,
                    ]}
                    onPress={() => {
                      setVariantId(item.id);
                      setQuantity('1');
                      setPhoto(0);
                    }}
                  >
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={typography.labelMd}>
                        {variantLabel(item)}
                      </Text>
                      <Text
                        style={[typography.labelSm, { color: colors.outline }]}
                      >
                        {item.stockQuantity} available
                      </Text>
                    </View>
                    <Ionicons
                      name={
                        variantId === item.id
                          ? 'checkmark-circle'
                          : 'ellipse-outline'
                      }
                      size={23}
                      color={colors.primary}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </Section>
          )}
          <View style={{ gap: 7 }}>
            <Text style={typography.labelMd}>Quantity</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#fff',
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: colors['outline-variant'],
                  paddingHorizontal: 4,
                }}
              >
                <IconButton
                  icon="remove"
                  label="Decrease quantity"
                  disabled={Number(quantity) <= 1}
                  onPress={() => setQuantity(String(Math.max(1, Number(quantity) - 1)))}
                />
                <TextInput
                  borderless
                  keyboardType="number-pad"
                  value={quantity}
                  onChangeText={(val) => setQuantity(val.replace(/[^0-9]/g, ''))}
                  style={{ width: 44, textAlign: 'center', fontWeight: '600' }}
                />
                <IconButton
                  icon="add"
                  label="Increase quantity"
                  disabled={Number(quantity) >= Math.min(1000, Number(stock) || 0)}
                  onPress={() =>
                    setQuantity(String(Math.min(Number(stock) || 1, Number(quantity) + 1)))
                  }
                />
              </View>
              <Text style={[typography.labelSm, { color: colors.outline }]}>
                {Number(stock) > 0 ? `${stock} available` : 'Unavailable'}
              </Text>
            </View>
          </View>
          {user ? (
            <Group>
              <Row
                icon="heart-outline"
                title="Save to wishlist"
                onPress={() =>
                  mutate(
                    () =>
                      api.post(
                        '/wishlist/user/' + user.id + '/product/' + product.id,
                      ),
                    'Saved to your wishlist.',
                  )
                }
              />
              <Row
                icon="bookmark-outline"
                title="Save for later"
                onPress={() =>
                  mutate(() => api.post('/account/lists/saved/' + product.id))
                }
              />
              <Row
                icon="git-compare-outline"
                title="Add to comparison"
                last
                onPress={() =>
                  mutate(() => api.post('/account/lists/compare/' + product.id))
                }
              />
            </Group>
          ) : (
            <Button
              variant="secondary"
              onPress={() => navigation.navigate('Login')}
            >
              Sign in to save this piece
            </Button>
          )}
          <Section title="Ask the maker">
            {!questions.length && (
              <Text style={{ color: colors.outline }}>
                Curious about a detail? Start a conversation.
              </Text>
            )}
            {questions.map((item) => (
              <Group key={item.id} style={{ padding: 16, gap: 8 }}>
                <Text style={typography.labelMd}>{item.content}</Text>
                <Text style={{ color: colors.outline }}>
                  {item.answer || 'Waiting for the maker’s reply.'}
                </Text>
              </Group>
            ))}
            {user && (
              <>
                <Field
                  label="Your question"
                  placeholder="What would you like to know?"
                  multiline
                  maxLength={2000}
                  value={question}
                  onChangeText={setQuestion}
                />
                <Button
                  variant="secondary"
                  disabled={busy || !question.trim()}
                  onPress={() =>
                    mutate(async () => {
                      await api.post(
                        '/questions/product/' + product.id + '/user/' + user.id,
                        { content: question },
                      );
                      setQuestion('');
                    }, 'Question sent to the maker.')
                  }
                >
                  Send question
                </Button>
              </>
            )}
          </Section>
          <Section title="From the community">
            {!reviews.length && (
              <Text style={{ color: colors.outline }}>
                The first story could be yours.
              </Text>
            )}
            {reviews.map((item) => (
              <Group key={item.id} style={{ padding: 16, gap: 8 }}>
                <Text style={typography.labelMd}>
                  {item.userName} · {item.rating}/5
                </Text>
                <Text>{item.comment}</Text>
              </Group>
            ))}
            {user && (
              <>
                <Text style={typography.labelMd}>Your rating</Text>
                <View
                  style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <TouchableOpacity
                      key={value}
                      accessibilityRole="radio"
                      accessibilityLabel={value + ' stars'}
                      accessibilityState={{ checked: rating === value }}
                      style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
                      onPress={() => setRating(value)}
                    >
                      <Ionicons
                        name={value <= rating ? 'star' : 'star-outline'}
                        size={28}
                        color={colors.terracotta}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
                <Field
                  label="Your review"
                  hint="Reviews are available after a completed purchase."
                  multiline
                  maxLength={5000}
                  value={comment}
                  onChangeText={setComment}
                />
                <Button
                  variant="secondary"
                  disabled={busy || !comment.trim()}
                  onPress={() =>
                    mutate(async () => {
                      await api.post('/reviews', {
                        productId: product.id,
                        rating,
                        comment,
                      });
                      setComment('');
                    }, 'Thank you for sharing your review.')
                  }
                >
                  Share review
                </Button>
              </>
            )}
          </Section>
          {!!recommendations.length && (
            <Section title="You might also love">
              <View
                style={{
                  flexDirection:
                    fontScale >= 1.5 || width < 360 ? 'column' : 'row',
                  gap: 12,
                }}
              >
                {recommendations.slice(0, 2).map((item) => (
                  <ProductCard
                    compact
                    key={item.id}
                    product={item}
                    navigation={{
                      navigate: (_, params) =>
                        navigation.push('ProductDetail', params),
                    }}
                  />
                ))}
              </View>
            </Section>
          )}
        </>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  priceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noImage: {
    aspectRatio: 1,
    borderRadius: 24,
    backgroundColor: '#EAECE6',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#C7D0C6' },
  option: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selected: { borderColor: colors.primary, backgroundColor: '#EBF2EC' },
});
