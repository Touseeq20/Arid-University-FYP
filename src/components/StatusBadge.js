import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet } from 'react-native';
import { getStatusConfig, normalizeStatus } from '../utils/dummyData';
import { TYPOGRAPHY } from '../theme/typography';

const StatusBadge = ({ status }) => {
  const statusConfig = getStatusConfig(status);
  const isNew = normalizeStatus(status) === 'Submitted';
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isNew) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.25, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isNew, pulse]);

  return (
    <View style={[styles.badge, { backgroundColor: statusConfig.color + '20' }]}>
      <View style={styles.dotWrap}>
        {isNew ? <Animated.View style={[styles.ping, { backgroundColor: statusConfig.color, opacity: pulse, transform: [{ scale: pulse.interpolate({ inputRange: [0.25, 1], outputRange: [1.8, 1] }) }] }]} /> : null}
        <View style={[styles.dot, { backgroundColor: statusConfig.color }]} />
      </View>
      <Text style={[styles.text, { color: statusConfig.color }]}>
        {statusConfig.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  dotWrap: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  ping: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '700',
    fontSize: 11,
    textTransform: 'uppercase',
  },
});

export default StatusBadge;
