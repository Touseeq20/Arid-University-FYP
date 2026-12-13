import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { initialsOf } from '../utils/dummyData';

const Avatar = ({ uri, name, size = 44, style }) => {
  const dimension = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (uri) {
    return <Image source={{ uri }} style={[dimension, styles.image, style]} />;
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
