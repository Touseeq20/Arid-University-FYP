import React, { useEffect, useState } from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { initialsOf } from '../utils/dummyData';

const Avatar = ({ uri, name, size = 44, style }) => {
  const [failed, setFailed] = useState(false);
  const cleanUri = typeof uri === 'string' ? uri.trim() : '';

  useEffect(() => {
    setFailed(false);
  }, [cleanUri]);

  const dimension = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (cleanUri && !failed) {
    return (
      <Image
        source={{ uri: cleanUri }}
        style={[dimension, styles.image, style]}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <View style={[dimension, styles.fallback, style]}>
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>
        {initialsOf(name)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    backgroundColor: COLORS.divider,
  },
  fallback: {
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: COLORS.white,
    fontWeight: '700',
  },
});

export default Avatar;
