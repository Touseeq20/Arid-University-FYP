import React from 'react';
import { Image } from 'react-native';

// Official PMAS Arid Agriculture University logo.
// Uses the high-resolution PNG (894x894, transparent) so it stays crisp at
// any size and works in Expo Go without an SVG transformer.
const BrandLogo = ({ width = 64, height = 64, style }) => (
  <Image
    source={require('../../logo.png')}
    style={[{ width, height, backgroundColor: 'transparent' }, style]}
    resizeMode="contain"
  />
);

export default BrandLogo;
