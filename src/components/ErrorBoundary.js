import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, DevSettings } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import BrandLogo from './BrandLogo';

/**
 * Last-resort safety net: if any screen throws while rendering, the user sees
 * a friendly branded screen instead of the red error box / white screen.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('App render error:', error, info?.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false });
    try {
      if (DevSettings && typeof DevSettings.reload === 'function') {
        DevSettings.reload();
      }
    } catch (e) {
      // Ignore – the state reset above is enough in production.
    }
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <View style={styles.container}>
        <View style={styles.logoCircle}>
          <BrandLogo width={84} height={84} />
        </View>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>
          The app hit an unexpected problem. Your complaint data is safe in the local database.
        </Text>
        <TouchableOpacity style={styles.button} onPress={this.handleReset} activeOpacity={0.85}>
          <Text style={styles.buttonText}>Reload app</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  logoCircle: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 22,
  },
  title: {
    ...TYPOGRAPHY.h2,
    fontSize: 21,
    color: COLORS.text,
    marginBottom: 8,
  },
  message: {
    ...TYPOGRAPHY.body,
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },
  button: {
    marginTop: 22,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 26,
    paddingVertical: 13,
  },
  buttonText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
  },
});

export default ErrorBoundary;
