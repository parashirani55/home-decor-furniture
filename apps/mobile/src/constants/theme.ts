/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Palette = {
  primary: '#244A3D', // deep forest green
  secondary: '#B58A5A', // warm wood-inspired bronze
  background: '#F7F5F0', // warm off-white
  surface: '#FFFFFF', // white cards and panels
  textPrimary: '#262B28', // charcoal
  textSecondary: '#777C76', // muted grey-green
  borders: '#E5E1D8', // soft neutral borders
  success: '#2E7D5B',
  error: '#C74646',
} as const;

export const Colors = {
  light: {
    text: Palette.textPrimary,
    background: Palette.background,
    backgroundElement: Palette.surface,
    backgroundSelected: '#EAE6DC',
    textSecondary: Palette.textSecondary,
    primary: Palette.primary,
    secondary: Palette.secondary,
    accent: Palette.secondary,
    accentLight: 'rgba(181, 138, 90, 0.12)',
    border: Palette.borders,
    surface: Palette.surface,
    success: Palette.success,
    error: Palette.error,
  },
  dark: {
    text: '#F7F5F0',
    background: '#1A2420',
    backgroundElement: '#22302A',
    backgroundSelected: '#2C3D36',
    textSecondary: '#9BA39D',
    primary: '#326654',
    secondary: Palette.secondary,
    accent: Palette.secondary,
    accentLight: 'rgba(181, 138, 90, 0.25)',
    border: '#2C3D36',
    surface: '#22302A',
    success: Palette.success,
    error: Palette.error,
  },
} as const;

export const HomeDecorBrand = {
  name: 'Home Decor Furniture',
  tagline: 'Designing Timeless Spaces, One Piece at a Time.',
  subTagline: 'Handcrafted Luxury & Bespoke Solid Wood Furniture',
  established: '2020',
  experience: 'Excellence in Home Furniture & Bespoke Craftsmanship',
  address: 'Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002',
  city: 'Rajkot',
  state: 'Gujarat',
  pincode: '360002',
  phone: '+91 76003 20003',
  whatsapp: '+91 76003 20003',
  email: 'contact@homedecorfurniture.in',
  website: 'https://homedecorfurniture.in/',
  logoUrl: 'https://homedecorfurniture.in/wp-content/uploads/2020/10/hom_decor_logo__1_-removebg-preview.png',
  mapsUrl: 'https://maps.google.com/?q=Home+Decor+Furniture+Rajkot+Gujarat',
} as const;

export const VarinaBrand = HomeDecorBrand; // Backwards compatibility alias

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
