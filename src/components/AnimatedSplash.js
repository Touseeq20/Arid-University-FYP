import React, { useCallback, useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BrandLogo from './BrandLogo';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';

/**
 * Branded launch animation.
 *
 * Rendered in a full-screen modal so it always covers the whole window,
 * including the status and navigation bar areas. The navigator mounts behind
 * it, and the overlay only fades away once the app is ready.
 */
const AnimatedSplash = ({ onFinish, ready = true, duration = 2200 }) => {
  const logoScale = useRef(new Animated.Value(0.88)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textShift = useRef(new Animated.Value(14)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;
  const overlay = useRef(new Animated.Value(1)).current;

  const startedAt = useRef(Date.now());
  const fadeStarted = useRef(false);
  const finished = useRef(false);

  const fadeOut = useCallback(() => {
    if (fadeStarted.current) return;
    fadeStarted.current = true;
    Animated.timing(overlay, {
      toValue: 0,
      duration: 420,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      if (!finished.current) {
        finished.current = true;
        onFinish?.();
      }
    });
  }, [onFinish, overlay]);

  useEffect(() => {
    const intro = Animated.parallel([
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(200),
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
      ]),
    ]);
    intro.start();
    return () => intro.stop();
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    const remaining = Math.max(0, duration - (Date.now() - startedAt.current));
    const timer = setTimeout(fadeOut, remaining);
    return () => clearTimeout(timer);
  }, [ready, duration, fadeOut]);

  useEffect(() => {
    // Safety net so the splash can never get stuck if auth loading hangs.
    const fallback = setTimeout(fadeOut, duration + 6000);
    return () => clearTimeout(fallback);
  }, [duration, fadeOut]);

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {}}
    >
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
            <View style={styles.ringOuter} />
            <View style={styles.ringInner} />
            <Animated.View
              style={[
                styles.logoCircle,
                { opacity: logoOpacity, transform: [{ scale: logoScale }] },
              ]}
            >
              <BrandLogo width={104} height={104} />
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
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#04351C',
    alignItems: 'center',
    justifyContent: 'center',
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
    width: 210,
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringOuter: {
    position: 'absolute',
    width: 204,
    height: 204,
    borderRadius: 102,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  ringInner: {
    position: 'absolute',
    width: 174,
    height: 174,
    borderRadius: 87,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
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
  textBlock: {
    alignItems: 'center',
    marginTop: 22,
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
