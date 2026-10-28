/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

import { BRAND, HomeDecorBrand } from './brand';
export { BRAND, HomeDecorBrand };

export const Palette = {
  primary: '#173F35',        // Primary forest green
  deepGreen: '#102D27',      // Deep green
  brandEmerald: '#2F6654',   // Brand emerald
  warmBrass: '#C49A57',      // Warm brass
  lightBrass: '#E0C28B',     // Light brass
  background: '#F8F5EF',     // Ivory background
  surface: '#FFFFFF',        // Warm white surface
  textPrimary: '#252923',    // Dark text
  textSecondary: '#74776F',  // Secondary text
  borders: '#E7E0D5',        // Border
  success: '#327653',        // Success
  error: '#B84040',          // Error

  // Secondary & Accent aliases for backward-compatible screen styling
  secondary: '#C49A57',
  accent: '#C49A57',
} as const;

export const Colors = {
  light: {
    text: Palette.textPrimary,
    background: Palette.background,
    backgroundElement: Palette.surface,
    backgroundSelected: '#EAE4D8',
    textSecondary: Palette.textSecondary,
    primary: Palette.primary,
    deepGreen: Palette.deepGreen,
    brandEmerald: Palette.brandEmerald,
    warmBrass: Palette.warmBrass,
    lightBrass: Palette.lightBrass,
    secondary: Palette.warmBrass,
    accent: Palette.warmBrass,
    accentLight: 'rgba(196, 154, 87, 0.14)',
    border: Palette.borders,
    surface: Palette.surface,
    success: Palette.success,
    error: Palette.error,
  },
  dark: {
    text: '#F8F5EF',
    background: '#102D27',
    backgroundElement: '#173F35',
    backgroundSelected: '#204E42',
    textSecondary: '#A2A89F',
    primary: '#2F6654',
    deepGreen: '#102D27',
    brandEmerald: '#2F6654',
    warmBrass: '#C49A57',
    lightBrass: '#E0C28B',
    secondary: '#C49A57',
    accent: '#C49A57',
    accentLight: 'rgba(196, 154, 87, 0.22)',
    border: '#244D41',
    surface: '#173F35',
    success: Palette.success,
    error: Palette.error,
  },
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
