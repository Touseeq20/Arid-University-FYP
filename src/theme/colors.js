// PMAS Arid Agriculture University brand palette
export const COLORS = {
  primary: '#0B6B3A', // University green
  primaryDark: '#07502A',
  primaryLight: '#E7F4EC',

  secondary: '#C08A2E', // University gold
  accent: '#0F766E', // AI / teal accent

  success: '#10B981',
  warning: '#D97706',
  danger: '#DC2626',
  info: '#2563EB',

  background: '#F5F7F5',
  surface: '#FFFFFF',
  text: '#1B2A22',
  textSecondary: '#5B6B62',
  textMuted: '#8A9A90',

  border: '#E1E9E3',
  divider: '#EEF3EF',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Glassmorphism helpers
  glass: 'rgba(255, 255, 255, 0.7)',
  glassBorder: 'rgba(255, 255, 255, 0.4)',
};

export const GRADIENTS = {
  primary: ['#0B6B3A', '#0F8A4A'],
  primaryDark: ['#07502A', '#0B6B3A'],
  gold: ['#C08A2E', '#E0B455'],
};

export const SHADOWS = {
  soft: {
    shadowColor: '#0B6B3A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  medium: {
    shadowColor: '#0B6B3A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 4,
  },
  strong: {
    shadowColor: '#07502A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  },
};
