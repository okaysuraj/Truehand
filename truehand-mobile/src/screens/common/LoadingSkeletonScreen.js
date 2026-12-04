import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, useWindowDimensions } from 'react-native';
import { colors, spacing, radii } from '../../theme/theme';
import { useAccessibility, Screen } from '../../components/ui';

const Skeleton = ({ width, height, style, delay = 0, borderRadius = radii.small }) => {
  const { reduceMotion } = useAccessibility();
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(0.7);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 900,
          useNativeDriver: true,
          delay,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity, delay, reduceMotion]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          opacity,
          borderRadius,
        },
        style,
      ]}
    />
  );
};

export default function LoadingSkeletonScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const colWidth = Math.floor((width - 40 - 14) / 2);

  return (
    <Screen
      navigation={navigation}
      title="Loading"
      largeTitle={false}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading content placeholder"
    >
      <View
        style={{ gap: 20 }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {/* Banner Skeleton */}
        <Skeleton width="100%" height={120} borderRadius={radii.medium} />

        {/* Filter / Category Row */}
        <View style={styles.filterBar}>
          <Skeleton width={88} height={36} borderRadius={radii.pill} />
          <Skeleton width={100} height={36} borderRadius={radii.pill} />
          <Skeleton width={76} height={36} borderRadius={radii.pill} />
          <Skeleton width={92} height={36} borderRadius={radii.pill} />
        </View>

        {/* Product Cards Grid Skeleton */}
        <View style={styles.grid}>
          {[1, 2, 3, 4].map((item, index) => (
            <View key={item} style={[styles.gridItem, { width: colWidth }]}>
              <Skeleton
                width="100%"
                height={colWidth * 1.25}
                borderRadius={radii.medium}
                delay={index * 150}
              />
              <View style={styles.cardInfo}>
                <Skeleton
                  width="85%"
                  height={16}
                  borderRadius={4}
                  delay={index * 150 + 50}
                />
                <Skeleton
                  width="45%"
                  height={14}
                  borderRadius={4}
                  delay={index * 150 + 100}
                />
              </View>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E4EAE1',
  },
  filterBar: {
    flexDirection: 'row',
    gap: 10,
    overflow: 'hidden',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  gridItem: {
    gap: 10,
  },
  cardInfo: {
    gap: 6,
    paddingHorizontal: 2,
  },
});
