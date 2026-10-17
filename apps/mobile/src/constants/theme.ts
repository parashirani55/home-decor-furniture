/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#14161B',
    background: '#FFFFFF',
    backgroundElement: '#FAF8F5',
    backgroundSelected: '#FDF2F1',
    textSecondary: '#6B7280',
    primary: '#811812',
    secondary: '#22252C',
    accent: '#811812',
    accentLight: '#FDF2F1',
    border: '#E8E2D9',
  },
  dark: {
    text: '#FFFFFF',
    background: '#121316',
    backgroundElement: '#1C1E24',
    backgroundSelected: '#2A1818',
    textSecondary: '#9B9890',
    primary: '#811812',
    secondary: '#22252C',
    accent: '#811812',
    accentLight: 'rgba(129, 24, 18, 0.2)',
    border: '#2B2F38',
  },
} as const;

export const VarinaBrand = {
  name: 'Varina Furniture',
  tagline: 'We furnish your dream...',
  subTagline: 'Designing Timeless Spaces, One Piece at a Time.',
  established: '1977',
  experience: 'Over 48 Years of Furniture Excellence',
  address: 'Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002',
  city: 'Rajkot',
  state: 'Gujarat',
  pincode: '360002',
  phone: '+91 76003 20003',
  whatsapp: '+91 76003 20003',
  email: 'varinafurniture@gmail.com',
  website: 'https://varinafurniture.in',
  mapsUrl: 'https://maps.google.com/?q=Varina+Furniture+Rajkot+Gujarat',
} as const;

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
