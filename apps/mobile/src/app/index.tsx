import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated, Dimensions, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

export default function LoadingScreen() {
  const router = useRouter();
  const glowOpacity = useRef(new Animated.Value(0.7)).current;
  const glowScale = useRef(new Animated.Value(1)).current;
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

      {/* Direct Luxury Preloader without blurry image */}
      <View style={styles.preloaderBox}>
        <View style={styles.spinnerWrapper}>
          <ActivityIndicator size="large" color="#C4A46C" />
        </View>

        <Text style={styles.brandTitle}>VARINA</Text>
        <Text style={styles.brandSubtitle}>LUXURY ATELIER • SINCE 1977</Text>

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
    backgroundColor: '#121316',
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
    backgroundColor: 'rgba(196, 164, 108, 0.15)',
  },
  preloaderBox: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  spinnerWrapper: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: 'rgba(26, 29, 36, 0.65)',
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(196, 164, 108, 0.25)',
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FAF8F5',
    letterSpacing: 6,
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  brandSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C4A46C',
    letterSpacing: 2.5,
    marginLeft: 2.5,
    marginTop: 6,
    textTransform: 'uppercase',
  },
  loaderContainer: {
    marginTop: 32,
    width: 150,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 3,
    overflow: 'hidden',
    position: 'relative',
  },
  loaderBar: {
    position: 'absolute',
    top: 0,
    height: '100%',
    width: '45%',
    backgroundColor: '#C4A46C',
    borderRadius: 3,
  },
});
