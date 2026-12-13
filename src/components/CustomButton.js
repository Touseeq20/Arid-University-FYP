import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';

const CustomButton = ({ 
  title, 
  onPress, 
  type = 'primary', 
  loading = false, 
  disabled = false,
  style,
  textStyle 
}) => {
  const getBackgroundColor = () => {
    if (disabled) return COLORS.textMuted;
    switch (type) {
      case 'secondary': return COLORS.secondary;
      case 'outline': return 'transparent';
      case 'danger': return COLORS.danger;
      case 'success': return COLORS.success;
      default: return COLORS.primary;
    }
  };

  const getBorderColor = () => {
    if (type === 'outline') return disabled ? COLORS.textMuted : COLORS.primary;
    return 'transparent';
  };

  const getTextColor = () => {
    if (type === 'outline') return disabled ? COLORS.textMuted : COLORS.primary;
    return COLORS.white;
  };

  return (
    <TouchableOpacity 
      style={[
        styles.button, 
        { backgroundColor: getBackgroundColor(), borderColor: getBorderColor(), borderWidth: type === 'outline' ? 1 : 0 },
        style
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    flexDirection: 'row',
  },
  text: {
    ...TYPOGRAPHY.button,
  },
});

export default CustomButton;
