import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
  View,
} from 'react-native';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'whatsapp';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps {
  title?: string;
  children?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  iconName?: string;
  iconType?: 'fa6' | 'fa';
  iconPosition?: 'left' | 'right';
  iconSize?: number;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  numberOfLines?: number;
  testID?: string;
}

export function AppButton({
  title,
  children,
  variant = 'primary',
  size = 'md',
  onPress,
  disabled = false,
  loading = false,
  iconName,
  iconType = 'fa6',
  iconPosition = 'left',
  iconSize,
  fullWidth = false,
  style,
  textStyle,
  numberOfLines = 1,
  testID,
}: AppButtonProps) {
  const isInteractive = !disabled && !loading;
  const lastPressRef = React.useRef<number>(0);

  const handlePress = () => {
    if (!isInteractive) return;
    const now = Date.now();
    if (now - lastPressRef.current < 400) {
      return; // throttle rapid duplicate taps
    }
    lastPressRef.current = now;
    onPress?.();
  };

  // Determine colors based on variant
  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          container: styles.secondaryContainer,
          text: styles.secondaryText,
          iconColor: '#FFFFFF',
          spinnerColor: '#FFFFFF',
        };
      case 'outline':
        return {
          container: styles.outlineContainer,
          text: styles.outlineText,
          iconColor: '#244A3D',
          spinnerColor: '#244A3D',
        };
      case 'ghost':
        return {
          container: styles.ghostContainer,
          text: styles.ghostText,
          iconColor: '#244A3D',
          spinnerColor: '#244A3D',
        };
      case 'whatsapp':
        return {
          container: styles.whatsappContainer,
          text: styles.whatsappText,
          iconColor: '#FFFFFF',
          spinnerColor: '#FFFFFF',
        };
      case 'primary':
      default:
        return {
          container: styles.primaryContainer,
          text: styles.primaryText,
          iconColor: '#FFFFFF',
          spinnerColor: '#FFFFFF',
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          container: styles.smContainer,
          text: styles.smText,
          defaultIconSize: 12,
        };
      case 'lg':
        return {
          container: styles.lgContainer,
          text: styles.lgText,
          defaultIconSize: 16,
        };
      case 'md':
      default:
        return {
          container: styles.mdContainer,
          text: styles.mdText,
          defaultIconSize: 14,
        };
    }
  };

  const vStyles = getVariantStyles();
  const sStyles = getSizeStyles();
  const resolvedIconSize = iconSize || sStyles.defaultIconSize;

  const renderIcon = () => {
    if (!iconName) return null;
    const IconComp = iconType === 'fa' ? FontAwesome : FontAwesome6;
    return (
      <IconComp
        name={iconName as any}
        size={resolvedIconSize}
        color={vStyles.iconColor}
        style={iconPosition === 'left' ? styles.iconLeft : styles.iconRight}
      />
    );
  };

  return (
    <TouchableOpacity
      testID={testID}
      onPress={isInteractive ? handlePress : undefined}
      activeOpacity={0.78}
      disabled={!isInteractive}
      style={[
        styles.baseContainer,
        vStyles.container,
        sStyles.container,
        fullWidth && styles.fullWidth,
        disabled && styles.disabledContainer,
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled: !isInteractive, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={vStyles.spinnerColor} />
      ) : (
        <View style={styles.contentRow}>
          {iconPosition === 'left' && renderIcon()}
          {title ? (
            <Text
              numberOfLines={numberOfLines}
              ellipsizeMode="tail"
              style={[
                styles.baseText,
                vStyles.text,
                sStyles.text,
                disabled && styles.disabledText,
                textStyle,
              ]}
            >
              {title}
            </Text>
          ) : (
            children
          )}
          {iconPosition === 'right' && renderIcon()}
        </View>
      )}
    </TouchableOpacity>
  );
}

// Named convenience wrappers for standard application actions
export const PrimaryButton = (props: AppButtonProps) => <AppButton variant="primary" {...props} />;
export const SecondaryButton = (props: AppButtonProps) => <AppButton variant="secondary" {...props} />;
export const OutlineButton = (props: AppButtonProps) => <AppButton variant="outline" {...props} />;
export const GhostButton = (props: AppButtonProps) => <AppButton variant="ghost" {...props} />;
export const WhatsAppButton = (props: AppButtonProps) => (
  <AppButton
    variant="whatsapp"
    iconName="whatsapp"
    iconType="fa"
    title="WhatsApp"
    {...props}
  />
);

const styles = StyleSheet.create({
  baseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    minWidth: 0,
    flexShrink: 1,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
    maxWidth: '100%',
    flexShrink: 1,
  },
  fullWidth: {
    width: '100%',
  },
  baseText: {
    fontWeight: '700',
    letterSpacing: 0.2,
    textAlign: 'center',
    minWidth: 0,
    flexShrink: 1,
    includeFontPadding: false,
  },
  iconLeft: {
    marginRight: 6,
    flexShrink: 0,
  },
  iconRight: {
    marginLeft: 6,
    flexShrink: 0,
  },

  // Variants
  primaryContainer: {
    backgroundColor: '#244A3D',
    borderColor: '#244A3D',
  },
  primaryText: {
    color: '#FFFFFF',
  },

  secondaryContainer: {
    backgroundColor: '#B58A5A',
    borderColor: '#B58A5A',
  },
  secondaryText: {
    color: '#FFFFFF',
  },

  outlineContainer: {
    backgroundColor: '#FFFFFF',
    borderColor: '#244A3D',
    borderWidth: 1.5,
  },
  outlineText: {
    color: '#244A3D',
  },

  ghostContainer: {
    backgroundColor: 'rgba(36, 74, 61, 0.08)',
    borderColor: 'rgba(36, 74, 61, 0.18)',
  },
  ghostText: {
    color: '#244A3D',
  },

  whatsappContainer: {
    backgroundColor: '#25D366',
    borderColor: '#25D366',
  },
  whatsappText: {
    color: '#FFFFFF',
  },

  // Sizes
  smContainer: {
    minHeight: 32,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  smText: {
    fontSize: 12,
  },

  mdContainer: {
    minHeight: 40,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  mdText: {
    fontSize: 13,
  },

  lgContainer: {
    minHeight: 48,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  lgText: {
    fontSize: 14,
  },

  // Disabled State
  disabledContainer: {
    backgroundColor: '#E5E1D8',
    borderColor: '#E5E1D8',
    opacity: 0.7,
  },
  disabledText: {
    color: '#777C76',
  },
});
