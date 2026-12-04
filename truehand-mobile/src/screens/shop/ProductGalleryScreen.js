import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, PanResponder, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Button, IconButton, Notice, EmptyState, useAccessibility } from '../../components/ui';
import { LoadingState } from '../../components/ui/Feedback';
import api from '../../services/api';

function ZoomPhoto({ image, width, height, onZoom }) {
  const { reduceMotion } = useAccessibility();
  const scale = useRef(new Animated.Value(1)).current;
  const position = useRef(new Animated.ValueXY()).current;
  const live = useRef({ scale: 1, x: 0, y: 0 });
  const start = useRef({});
  const viewport = useRef(null);
  const frame = useRef({ x: 0, y: 0 });
  const [zoomed, setZoomed] = useState(false);
  const [sourceSize, setSourceSize] = useState(null);
  const fit = sourceSize ? Math.min(width / sourceSize.width, height / sourceSize.height) : 1;
  const imageWidth = sourceSize ? sourceSize.width * fit : width;
  const imageHeight = sourceSize ? sourceSize.height * fit : height;
  const bounds = (zoom) => ({ x: Math.max(0, (imageWidth * zoom - width) / 2), y: Math.max(0, (imageHeight * zoom - height) / 2) });
  useEffect(() => {
    const s = scale.addListener(({ value }) => { live.current.scale = value; });
    const p = position.addListener(({ x, y }) => { live.current.x = x; live.current.y = y; });
    return () => { scale.removeListener(s); position.removeListener(p); scale.stopAnimation(); position.stopAnimation(); };
  }, [scale, position]);
  const settle = (zoom, x = 0, y = 0, vx = 0, vy = 0) => {
    const target = Math.max(1, Math.min(3, zoom)); const active = target > 1.02;
    setZoomed(active); onZoom(active);
    const config = { stiffness: 360, damping: 38, mass: 1, useNativeDriver: true };
    const limit = bounds(target);
    const targetX = Math.max(-limit.x, Math.min(limit.x, x));
    const targetY = Math.max(-limit.y, Math.min(limit.y, y));
    if (reduceMotion) { scale.setValue(target); position.setValue({ x: targetX, y: targetY }); return; }
    Animated.spring(scale, { ...config, toValue: target }).start();
    Animated.spring(position.x, { ...config, toValue: targetX, velocity: vx }).start();
    Animated.spring(position.y, { ...config, toValue: targetY, velocity: vy }).start();
  };
  const distance = (touches) => Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY);
  const capture = (touches, gesture = {}) => {
    start.current = { ...live.current, count: touches.length, dx: gesture.dx || 0, dy: gesture.dy || 0,
      distance: touches.length >= 2 ? distance(touches) : 0,
      centerX: touches.length >= 2 ? (touches[0].pageX + touches[1].pageX) / 2 : 0,
      centerY: touches.length >= 2 ? (touches[0].pageY + touches[1].pageY) / 2 : 0 };
  };
  const gestures = PanResponder.create({
    onStartShouldSetPanResponder: (event) => event.nativeEvent.touches.length === 2 || live.current.scale > 1.02,
    onMoveShouldSetPanResponderCapture: (event) => event.nativeEvent.touches.length === 2 || live.current.scale > 1.02,
    onPanResponderGrant: (event) => {
      const touches = event.nativeEvent.touches;
      scale.stopAnimation((value) => { live.current.scale = value; start.current.scale = value; });
      position.stopAnimation((value) => { live.current.x = value.x; live.current.y = value.y; start.current.x = value.x; start.current.y = value.y; });
      viewport.current?.measureInWindow?.((x, y) => { frame.current = { x, y }; });
      capture(touches);
      onZoom(true);
    },
    onPanResponderMove: (event, gesture) => {
      const touches = event.nativeEvent.touches;
      if (start.current.count !== touches.length) capture(touches, gesture);
      if (touches.length >= 2) {
        const next = start.current.scale * distance(touches) / Math.max(1, start.current.distance);
        const bounded = next < 1 ? 1 - (1 - next) * 0.2 : next > 3 ? 3 + (next - 3) * 0.2 : next;
        scale.setValue(bounded);
        const ratio = bounded / start.current.scale;
        position.setValue({ x: start.current.x + (start.current.centerX - frame.current.x - width / 2 - start.current.x) * (1 - ratio) + (touches[0].pageX + touches[1].pageX) / 2 - start.current.centerX,
          y: start.current.y + (start.current.centerY - frame.current.y - height / 2 - start.current.y) * (1 - ratio) + (touches[0].pageY + touches[1].pageY) / 2 - start.current.centerY });
      } else {
        const resist = (value, bound, dimension) => Math.abs(value) <= bound ? value : Math.sign(value) * (bound + ((Math.abs(value) - bound) * dimension * 0.55) / (dimension + 0.55 * (Math.abs(value) - bound)));
        const limit = bounds(live.current.scale);
        position.setValue({ x: resist(start.current.x + gesture.dx - start.current.dx, limit.x, width), y: resist(start.current.y + gesture.dy - start.current.dy, limit.y, height) });
      }
    },
    onPanResponderRelease: (_, gesture) => settle(live.current.scale < 1.08 ? 1 : live.current.scale, live.current.x, live.current.y, gesture.vx * 1000, gesture.vy * 1000),
    onPanResponderTerminate: () => settle(live.current.scale, live.current.x, live.current.y),
    onPanResponderTerminationRequest: () => false,
  });
  return <View style={{ width, height, overflow: 'hidden' }}>
    <View ref={viewport} onLayout={() => viewport.current?.measureInWindow?.((x, y) => { frame.current = { x, y }; })} {...gestures.panHandlers} accessibilityLabel="Product photograph. Pinch to zoom and drag to explore." style={{ flex: 1, overflow: 'hidden' }}>
      <Animated.Image source={{ uri: image.imageUrl }} onLoad={(event) => { const source = event.nativeEvent.source; if (source?.width && source?.height) setSourceSize(source); }} accessibilityLabel={image.caption || 'Product photograph'} resizeMode="contain" style={{ width, height, transform: [{ translateX: position.x }, { translateY: position.y }, { scale }] }} />
    </View>
    <View style={{ position: 'absolute', bottom: 16, alignSelf: 'center', flexDirection: 'row', gap: 8 }}>
      <Button variant="secondary" accessibilityLabel={zoomed ? 'Reset photo zoom' : 'Zoom into photo'} onPress={() => settle(zoomed ? 1 : 2)}>{zoomed ? 'Fit photo' : 'Zoom in'}</Button>
    </View>
  </View>;
}
export default function ProductGalleryScreen({ navigation, route }) {
  const id = route?.params?.productId || route?.params?.id || route?.params?.product?.id;
  const { width, height } = useWindowDimensions();
  const { reduceMotion } = useAccessibility();
  const pager = useRef(null);
  const [images, setImages] = useState([]); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0); const [zoomed, setZoomed] = useState(false); const [revision, setRevision] = useState(0);
  const [photoHeight, setPhotoHeight] = useState(Math.max(160, height - 190));
  useEffect(() => {
    let active = true; const controller = new AbortController(); setLoading(true); setError('');
    if (route?.params?.images?.length) { setImages(route.params.images); setIndex(route.params.initialIndex || 0); setLoading(false); requestAnimationFrame(() => pager.current?.scrollTo({ x: (route.params.initialIndex || 0) * width, animated: false })); return () => controller.abort(); }
    if (!id) { setLoading(false); setError('Choose a product to view its photographs.'); return; }
    api.get('/products/' + id + '/gallery', { signal: controller.signal }).then(({ data }) => { if (active) { setImages(data); setIndex(0); } }).catch(() => { if (active) setError('Unable to load photographs. Please try again.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [id, revision]);
  useEffect(() => { pager.current?.scrollTo({ x: index * width, animated: false }); }, [width]);
  const go = (next) => { setIndex(next); pager.current?.scrollTo({ x: next * width, animated: !reduceMotion }); };
  return <SafeAreaView style={styles.page}>
    <View style={styles.toolbar}><IconButton icon="chevron-back" label="Close gallery" onPress={() => navigation.goBack()} /><Text style={{ flex: 1, textAlign: 'center' }}>Photographs</Text><Text accessibilityLiveRegion="polite" style={{ padding: 12 }}>{images.length ? index + 1 : 0} / {images.length}</Text></View>
    {loading && <LoadingState label="Loading photographs…" />}<Notice error onRetry={() => setRevision((value) => value + 1)}>{error}</Notice>
    {!loading && !error && !images.length && <EmptyState icon="images-outline" title="No photographs yet" />}
    <ScrollView key={id} ref={pager} style={{ flex: 1 }} onLayout={(event) => setPhotoHeight(Math.max(1, event.nativeEvent.layout.height))} horizontal pagingEnabled scrollEnabled={!zoomed} showsHorizontalScrollIndicator={false} directionalLockEnabled
      onMomentumScrollEnd={(event) => setIndex(Math.max(0, Math.min(images.length - 1, Math.round(event.nativeEvent.contentOffset.x / width))))}>
      {images.map((image, photo) => <ZoomPhoto key={image.id || photo} image={image} width={width} height={photoHeight} onZoom={photo === index ? setZoomed : () => {}} />)}
    </ScrollView>
    <View style={styles.toolbar}><Button style={{ flex: 1 }} variant="secondary" disabled={zoomed || index <= 0} onPress={() => go(index - 1)}>Previous photo</Button><Button style={{ flex: 1 }} variant="secondary" disabled={zoomed || index >= images.length - 1} onPress={() => go(index + 1)}>Next photo</Button></View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#F5F5F2' }, toolbar: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 } });
