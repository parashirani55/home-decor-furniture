import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated, Dimensions, ActivityIndicator, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

export default function LoadingScreen() {
  const router = useRouter();
  const glowOpacity = useRef(new Animated.Value(0.7)).current;
  const glowScale = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const loadingProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animation for background ambient Glow
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(glowScale, {
            toValue: 1.25,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(logoScale, {
            toValue: 1.03,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.35,
            duration: 1200,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(glowScale, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(logoScale, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.7,
            duration: 1200,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // Loading Bar Slide Animation
    Animated.loop(
      Animated.timing(loadingProgress, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: false,
      })
    ).start();

    // Direct preloader transitions smoothly to Home
    const timer = setTimeout(() => {
      router.replace('/home');
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  const progressInterpolate = loadingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-40%', '100%'],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Background ambient luxury glow */}
      <View style={styles.glowWrapper}>
        <Animated.View
          style={[
            styles.glow,
            {
              opacity: glowOpacity,
              transform: [{ scale: glowScale }],
            },
          ]}
        />
      </View>

      {/* Direct Luxury Preloader with Official Home Decor Furniture Logo */}
      <View style={styles.preloaderBox}>
        <Animated.View
          style={[
            styles.logoWrapper,
            {
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <Image
            source={require('../../assets/home-decor-logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </Animated.View>

        <Text style={styles.brandTitle}>HOME DECOR FURNITURE</Text>
        <Text style={styles.brandSubtitle}>FINE LIVING • BESPOKE CREATIONS</Text>

        {/* Luxury Progress Bar */}
        <View style={styles.loaderContainer}>
          <Animated.View
            style={[
              styles.loaderBar,
              { left: progressInterpolate },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#173F35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowWrapper: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -150 }, { translateY: -150 }],
  },
  glow: {
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(196, 154, 87, 0.22)',
  },
  preloaderBox: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  logoWrapper: {
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F5EF',
    padding: 12,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  logoImage: {
    width: 110,
    height: 119,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 2,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  brandSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C49A57',
    letterSpacing: 2.2,
    marginTop: 6,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  loaderContainer: {
    marginTop: 28,
    width: 150,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 3,
    overflow: 'hidden',
    position: 'relative',
  },
  loaderBar: {
    position: 'absolute',
    top: 0,
    height: '100%',
    width: '45%',
    backgroundColor: '#C49A57',
    borderRadius: 3,
  },
});
