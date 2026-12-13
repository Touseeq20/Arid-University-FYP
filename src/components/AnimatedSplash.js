import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BrandLogo from './BrandLogo';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';

/**
 * Branded launch animation.
 *
 * The navigator is already mounted behind this overlay, so auth/database work
 * happens while the university logo animates in. The overlay fades away and
 * unmounts itself when done.
 */
const AnimatedSplash = ({ onFinish, duration = 2400 }) => {
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textShift = useRef(new Animated.Value(16)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;
  const overlay = useRef(new Animated.Value(1)).current;
  const shimmer = useRef(new Animated.Value(0)).current;
  const finished = useRef(false);

  useEffect(() => {
    const intro = Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          tension: 55,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(textShift, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(lineWidth, {
          toValue: 74,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
    ]);
    intro.start();

    const pulse = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(ring1, {
            toValue: 1,
            duration: 1500,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(ring1, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.delay(500),
          Animated.timing(ring2, {
            toValue: 1,
            duration: 1500,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(ring2, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ])
    );
    pulse.start();

    const sweep = Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1600,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      })
    );
    sweep.start();

    const timer = setTimeout(() => {
      Animated.timing(overlay, {
        toValue: 0,
        duration: 480,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        pulse.stop();
        sweep.stop();
        if (!finished.current) {
          finished.current = true;
          onFinish?.();
        }
      });
    }, duration);

    return () => {
      clearTimeout(timer);
      intro.stop();
      pulse.stop();
      sweep.stop();
    };
  }, []);

  const ringStyle = (value) => ({
    opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }),
    transform: [
      { scale: value.interpolate({ inputRange: [0, 1], outputRange: [1, 2.1] }) },
    ],
  });

  const shimmerStyle = {
    transform: [
      {
        translateX: shimmer.interpolate({
          inputRange: [0, 1],
          outputRange: [-90, 110],
        }),
      },
      { rotate: '18deg' },
    ],
  };

  return (
    <Animated.View style={[styles.overlay, { opacity: overlay }]} pointerEvents="auto">
      <LinearGradient
        colors={['#04351C', '#0B6B3A', '#0F8A4A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.decorTop} />
      <View style={styles.decorBottom} />
      <View style={styles.decorGold} />

      <View style={styles.center}>
        <View style={styles.logoWrap}>
          <Animated.View style={[styles.ring, ringStyle(ring1)]} />
          <Animated.View style={[styles.ring, ringStyle(ring2)]} />
          <Animated.View
            style={[
              styles.logoCircle,
              { opacity: logoOpacity, transform: [{ scale: logoScale }] },
            ]}
          >
            <BrandLogo width={104} height={104} />
            <Animated.View style={[styles.shimmer, shimmerStyle]} />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.textBlock,
            { opacity: textOpacity, transform: [{ translateY: textShift }] },
          ]}
        >
          <Text style={styles.uni}>PMAS Arid Agriculture University</Text>
          <Animated.View style={[styles.goldLine, { width: lineWidth }]} />
          <Text style={styles.appName}>CampusCare</Text>
          <Text style={styles.tagline}>AI-Powered Complaint Management</Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <ActivityIndicator size="small" color="rgba(255,255,255,0.9)" />
        <Text style={styles.footerText}>Preparing your portal…</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
    elevation: 999,
  },
  decorTop: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: -110,
    right: -80,
  },
  decorBottom: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.04)',
    bottom: -90,
    left: -70,
  },
  decorGold: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(192,138,46,0.10)',
    top: '18%',
    left: -60,
  },
  center: {
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  logoWrap: {
    width: 190,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.55)',
  },
  logoCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.55)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 22,
    elevation: 12,
  },
  shimmer: {
    position: 'absolute',
    top: -40,
    bottom: -40,
    width: 42,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  textBlock: {
    alignItems: 'center',
    marginTop: 26,
  },
  uni: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  goldLine: {
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.secondary,
    marginTop: 12,
    marginBottom: 10,
  },
  appName: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  tagline: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 4,
    letterSpacing: 0.3,
  },
  footer: {
    position: 'absolute',
    bottom: 54,
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.8)',
    marginLeft: 9,
    letterSpacing: 0.2,
  },
});

export default AnimatedSplash;
