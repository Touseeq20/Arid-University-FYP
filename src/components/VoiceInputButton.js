import React from 'react';
import { TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Mic } from 'lucide-react-native';
import { COLORS } from '../theme/colors';

/**
 * Microphone affordance for complaint/reply text fields.
 *
 * Expo Go cannot load custom native modules such as expo-speech-recognition,
 * so this button never imports one. Instead it guides the student/admin to the
 * phone keyboard's built-in dictation microphone, which works everywhere.
 * (A development build could swap this component for a true STT one.)
 */
const VoiceInputButton = ({ onUnavailable, style }) => {
  const handlePress = () => {
    if (onUnavailable) {
      onUnavailable();
      return;
    }
    Alert.alert(
      'Voice input',
      'Use your phone keyboard microphone to dictate text into this field.',
      [{ text: 'OK' }]
    );
  };

  return (
    <TouchableOpacity
      style={[styles.button, style]}
      activeOpacity={0.8}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel="Voice input help"
    >
      <Mic size={17} color={COLORS.primary} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary + '24',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default VoiceInputButton;
