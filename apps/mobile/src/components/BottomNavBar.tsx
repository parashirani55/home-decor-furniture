import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';
import { useAppContext } from '@/context/AppContext';

interface TabButtonProps {
  tab: {
    name: string;
    icon: string;
    type: string;
    route: string;
    badge?: number;
    activeRoutes: string[];
  };
  isActive: boolean;
  onPress: () => void;
}

function TabButton({ tab, isActive, onPress }: TabButtonProps) {
  const scaleAnim = useRef(new Animated.Value(isActive ? 1.05 : 1)).current;
  const opacityAnim = useRef(new Animated.Value(isActive ? 1 : 0.75)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: isActive ? 1.08 : 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: isActive ? 1 : 0.75,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isActive]);

  return (
    <TouchableOpacity
      style={styles.tabItem}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={tab.name}
    >
      <Animated.View
        style={[
          styles.iconContainer,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        {tab.type === 'fa' ? (
          <FontAwesome
            name={tab.icon as any}
            size={19}
            color={isActive ? '#244A3D' : '#777C76'}
          />
        ) : (
          <FontAwesome6
            name={tab.icon as any}
            size={18}
            color={isActive ? '#244A3D' : '#777C76'}
          />
        )}
        {tab.badge !== undefined && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {tab.badge > 99 ? '99+' : tab.badge}
            </Text>
          </View>
        )}
      </Animated.View>
      <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
        {tab.name}
      </Text>
      {isActive && <View style={styles.activeDot} />}
    </TouchableOpacity>
  );
}

export default function BottomNavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { cartCount, favorites, isAuthenticated } = useAppContext();

  const tabs = [
    {
      name: 'Home',
      icon: 'house',
      type: 'fa6',
      route: '/home',
      activeRoutes: ['/home', '/'],
    },
    {
      name: 'Explore',
      icon: 'compass',
      type: 'fa6',
      route: '/explore',
      activeRoutes: ['/explore'],
    },
    {
      name: 'Favorites',
      icon: 'heart',
      type: 'fa',
      route: '/wishlist',
      badge: favorites.length > 0 ? favorites.length : undefined,
      activeRoutes: ['/wishlist'],
    },
    {
      name: 'Bag',
      icon: 'bag-shopping',
      type: 'fa6',
      route: '/cart',
      badge: cartCount > 0 ? cartCount : undefined,
      activeRoutes: ['/cart'],
    },
    {
      name: 'Account',
      icon: 'user',
      type: 'fa6',
      route: isAuthenticated ? '/account' : '/auth/login',
      activeRoutes: ['/account', '/auth/login', '/auth/register'],
    },
  ];

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {tabs.map((tab) => {
        const isActive = tab.activeRoutes.some((r) => pathname === r || pathname.startsWith(r + '/'));
        return (
          <TabButton
            key={tab.name}
            tab={tab}
            isActive={isActive}
            onPress={() => router.replace(tab.route as any)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E1D8',
    paddingVertical: 8,
    paddingBottom: 10,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  iconContainer: {
    position: 'relative',
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#777C76',
    marginTop: 3,
  },
  tabLabelActive: {
    color: '#244A3D',
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: '#B58A5A',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#244A3D',
    marginTop: 2,
  },
});
