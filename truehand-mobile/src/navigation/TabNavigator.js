import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '../components/ui/Icon';
import { useCartStore } from '../store/useCartStore';
import { colors } from '../theme/theme';
import { createScreen } from './ScreenAccess';
import HomeScreen from '../screens/shop/DiscoverScreen';
import { Material, TouchableOpacity, useAccessibility } from '../components/ui';
import { motion } from '../theme/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const SearchScreen = createScreen({ feature: 'catalog' });
import CartScreen from './../components/CartContents';
import ProfileScreen from './../screens/user/ProfileScreen';
const Tab = createBottomTabNavigator();
function TabIcon({ name, focused, size, color }) {
  const scale = useRef(new Animated.Value(focused ? 1.06 : 1)).current;
  const { reduceMotion } = useAccessibility();
  useEffect(() => { if (reduceMotion) { scale.setValue(1); return; } const animation = Animated.spring(scale, { ...motion, toValue: focused ? 1.06 : 1, useNativeDriver: true }); animation.start(); return () => animation.stop(); }, [focused, reduceMotion, scale]);
  return <Animated.View style={{ transform: [{ scale }] }}><Ionicons name={name} size={size} color={color} /></Animated.View>;
}
const TabNavigator = () => {
  const insets = useSafeAreaInsets();
  const cartItems = useCartStore((state) => state.cartItems);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home')
            iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Search')
            iconName = focused ? 'search' : 'search-outline';
          else if (route.name === 'Cart')
            iconName = focused ? 'bag-handle' : 'bag-handle-outline';
          else if (route.name === 'Profile')
            iconName = focused ? 'person' : 'person-outline';
          return <TabIcon name={iconName} focused={focused} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors['forest-green'],
        tabBarButton: (props) => <TouchableOpacity {...props} pressScale={0.96} />,
        tabBarInactiveTintColor: colors.outline,
        tabBarBackground: () => <Material style={{ flex: 1 }} />,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          height: 62 + Math.max(insets.bottom, 8),
          paddingTop: 7,
          paddingBottom: Math.max(insets.bottom, 8),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.15,
        },
        tabBarBadgeStyle: {
          backgroundColor: colors.primary,
          color: '#fff',
          fontSize: 11,
        },
        tabBarHideOnKeyboard: true,
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Discover' }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{ title: 'Explore' }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: 'Bag',
          tabBarBadge:
            cartCount > 0 ? (cartCount > 99 ? '99+' : cartCount) : undefined,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'You' }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
