import { StyleSheet } from 'react-native';

export const TYPOGRAPHY = StyleSheet.create({
  h1: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: '#1E293B',
  },
  h2: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: '#1E293B',
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 22,
  },
  bodySmall: {
    fontSize: 13,
    fontWeight: '400',
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
  },
});
