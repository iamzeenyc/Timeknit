/**
 * Heritagelink App Theme
 * Victorian Library aesthetic - warm, elegant, and timeless
 */

export const Colors = {
  // Victorian Library palette
  background: '#F5E6D3', // Soft Parchment Tan
  richWalnut: '#3E2723', // Deep Rich Walnut Brown
  textPrimary: '#2C3539', // Faded Ink (dark charcoal-blue)
  antiqueGold: '#C9A961', // Antique Gold

  // Supporting colors
  cardBackground: '#FAF3E8', // Lighter parchment for cards
  cardShadow: 'rgba(62, 39, 35, 0.12)',
  border: '#D4C4B0',
  textSecondary: '#5C5C5C',
  disabled: '#B8B8B8',

  // Legacy aliases for backward compatibility
  primaryGreen: '#3E2723', // Maps to richWalnut
  accentGold: '#C9A961', // Maps to antiqueGold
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
    shadowColor: Colors.richWalnut,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;
