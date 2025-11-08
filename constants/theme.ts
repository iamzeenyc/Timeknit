/**
 * Heritagelink App Theme
 * A warm, timeless, and high-end visual theme
 */

export const Colors = {
  // Primary palette
  background: '#FFF8F0', // Warm off-white cream
  primaryGreen: '#2C5F4F', // Deep heritage green
  textPrimary: '#3A3A3A', // Soft dark charcoal
  accentGold: '#D4AF37', // Gentle warm gold

  // Supporting colors
  cardBackground: '#FFFFFF',
  cardShadow: 'rgba(44, 95, 79, 0.08)',
  border: '#E8DED2',
  textSecondary: '#6B6B6B',
  disabled: '#B8B8B8',
} as const;

export const Typography = {
  // Font families
  serif: 'System', // Will use system serif font, can be customized with expo-font
  sans: 'System', // Will use system sans-serif font

  // Font sizes
  heading1: 32,
  heading2: 24,
  heading3: 20,
  body: 16,
  caption: 14,
  small: 12,

  // Font weights
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const Shadows = {
  card: {
    shadowColor: Colors.cardShadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  button: {
    shadowColor: Colors.primaryGreen,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;
