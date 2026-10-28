import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { FontAwesome6, FontAwesome } from '@expo/vector-icons';

export type SweetAlertType = 'success' | 'error' | 'warning' | 'info' | 'confirm';

export interface SweetAlertOptions {
  title: string;
  text?: string;
  type?: SweetAlertType;
  confirmButtonText?: string;
  cancelButtonText?: string;
  showCancelButton?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmButtonColor?: string;
}

interface SweetAlertContextType {
  fire: (options: SweetAlertOptions) => Promise<boolean>;
  success: (title: string, text?: string, onConfirm?: () => void) => Promise<boolean>;
  error: (title: string, text?: string, onConfirm?: () => void) => Promise<boolean>;
  warning: (title: string, text?: string, onConfirm?: () => void) => Promise<boolean>;
  info: (title: string, text?: string, onConfirm?: () => void) => Promise<boolean>;
  confirm: (title: string, text?: string, onConfirm?: () => void, onCancel?: () => void) => Promise<boolean>;
}

const SweetAlertContext = createContext<SweetAlertContextType | null>(null);

// Global bridge for invoking sweet alerts outside React components (e.g., API callbacks, services)
type GlobalAlertHandler = (options: SweetAlertOptions, resolve: (val: boolean) => void) => void;
let globalAlertHandler: GlobalAlertHandler | null = null;

export const sweetAlert = {
  fire(options: SweetAlertOptions): Promise<boolean> {
    return new Promise((resolve) => {
      if (globalAlertHandler) {
        globalAlertHandler(options, resolve);
      } else {
        // Fallback if provider not mounted
        console.log(`[SweetAlert fallback] ${options.title}: ${options.text || ''}`);
        resolve(true);
      }
    });
  },
  success(title: string, text?: string, onConfirm?: () => void): Promise<boolean> {
    return this.fire({ title, text, type: 'success', onConfirm });
  },
  error(title: string, text?: string, onConfirm?: () => void): Promise<boolean> {
    return this.fire({ title, text, type: 'error', onConfirm });
  },
  warning(title: string, text?: string, onConfirm?: () => void): Promise<boolean> {
    return this.fire({ title, text, type: 'warning', onConfirm });
  },
  info(title: string, text?: string, onConfirm?: () => void): Promise<boolean> {
    return this.fire({ title, text, type: 'info', onConfirm });
  },
  confirm(title: string, text?: string, onConfirm?: () => void, onCancel?: () => void): Promise<boolean> {
    return this.fire({
      title,
      text,
      type: 'confirm',
      showCancelButton: true,
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      onConfirm,
      onCancel,
    });
  },
};

export const useSweetAlert = () => {
  const context = useContext(SweetAlertContext);
  if (!context) {
    return sweetAlert;
  }
  return context;
};

export const SweetAlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [visible, setVisible] = useState(false);
  const [currentOptions, setCurrentOptions] = useState<SweetAlertOptions | null>(null);
  const resolverRef = useRef<((val: boolean) => void) | null>(null);

  // Animations
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const iconScaleAnim = useRef(new Animated.Value(0.5)).current;

  const showModal = useCallback((options: SweetAlertOptions, resolve: (val: boolean) => void) => {
    resolverRef.current = resolve;
    setCurrentOptions(options);
    setVisible(true);

    scaleAnim.setValue(0.85);
    opacityAnim.setValue(0);
    iconScaleAnim.setValue(0.5);

    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(60),
        Animated.spring(iconScaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 100,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const hideModal = useCallback((result: boolean) => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 140,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setVisible(false);
      setCurrentOptions(null);
      if (resolverRef.current) {
        resolverRef.current(result);
        resolverRef.current = null;
      }
    });
  }, []);

  useEffect(() => {
    globalAlertHandler = (options, resolve) => {
      showModal(options, resolve);
    };
    return () => {
      globalAlertHandler = null;
    };
  }, [showModal]);

  const handleConfirm = () => {
    if (currentOptions?.onConfirm) {
      currentOptions.onConfirm();
    }
    hideModal(true);
  };

  const handleCancel = () => {
    if (currentOptions?.onCancel) {
      currentOptions.onCancel();
    }
    hideModal(false);
  };

  const contextValue: SweetAlertContextType = {
    fire: (options) => sweetAlert.fire(options),
    success: (title, text, onConfirm) => sweetAlert.success(title, text, onConfirm),
    error: (title, text, onConfirm) => sweetAlert.error(title, text, onConfirm),
    warning: (title, text, onConfirm) => sweetAlert.warning(title, text, onConfirm),
    info: (title, text, onConfirm) => sweetAlert.info(title, text, onConfirm),
    confirm: (title, text, onConfirm, onCancel) => sweetAlert.confirm(title, text, onConfirm, onCancel),
  };

  const type = currentOptions?.type || 'info';
  const isConfirm = type === 'confirm' || currentOptions?.showCancelButton;

  // Icon config
  const getIconConfig = () => {
    switch (type) {
      case 'success':
        return {
          icon: 'check',
          color: '#327653',
          borderColor: '#327653',
          bgColor: '#EFF7F2',
        };
      case 'error':
        return {
          icon: 'xmark',
          color: '#B84040',
          borderColor: '#B84040',
          bgColor: '#FDF2F2',
        };
      case 'warning':
        return {
          icon: 'triangle-exclamation',
          color: '#C49A57',
          borderColor: '#C49A57',
          bgColor: '#FDF9F2',
        };
      case 'confirm':
        return {
          icon: 'circle-question',
          color: '#173F35',
          borderColor: '#173F35',
          bgColor: 'rgba(23, 63, 53, 0.08)',
        };
      case 'info':
      default:
        return {
          icon: 'circle-info',
          color: '#175CD3',
          borderColor: '#175CD3',
          bgColor: '#EFF8FF',
        };
    }
  };

  const iconCfg = getIconConfig();

  return (
    <SweetAlertContext.Provider value={contextValue}>
      {children}

      <Modal
        visible={visible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={isConfirm ? handleCancel : handleConfirm}
      >
        <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={isConfirm ? undefined : handleConfirm}
          />

          <Animated.View
            style={[
              styles.dialogCard,
              {
                opacity: opacityAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            {/* Animated Icon Circle */}
            <Animated.View
              style={[
                styles.iconRing,
                {
                  borderColor: iconCfg.borderColor,
                  backgroundColor: iconCfg.bgColor,
                  transform: [{ scale: iconScaleAnim }],
                },
              ]}
            >
              <FontAwesome6 name={iconCfg.icon as any} size={30} color={iconCfg.color} />
            </Animated.View>

            {/* Title */}
            <Text style={styles.dialogTitle} numberOfLines={2}>
              {currentOptions?.title}
            </Text>

            {/* Description Text */}
            {currentOptions?.text ? (
              <Text style={styles.dialogText}>
                {currentOptions.text}
              </Text>
            ) : null}

            {/* Buttons Row */}
            <View style={styles.buttonRow}>
              {isConfirm ? (
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={handleCancel}
                  activeOpacity={0.8}
                >
                  <Text style={styles.cancelBtnText}>
                    {currentOptions?.cancelButtonText || 'Cancel'}
                  </Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={[
                  styles.confirmBtn,
                  currentOptions?.confirmButtonColor
                    ? { backgroundColor: currentOptions.confirmButtonColor, borderColor: currentOptions.confirmButtonColor }
                    : null,
                  !isConfirm && { flex: 1 },
                ]}
                onPress={handleConfirm}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmBtnText}>
                  {currentOptions?.confirmButtonText || (isConfirm ? 'Confirm' : 'OK')}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </SweetAlertContext.Provider>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 20, 24, 0.68)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 9999,
  },
  dialogCard: {
    width: Math.min(width - 48, 360),
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    paddingVertical: 26,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 12,
  },
  iconRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#252923',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 24,
  },
  dialogText: {
    fontSize: 13,
    color: '#74776F',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E7E0D5',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#74776F',
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: '#173F35',
    borderWidth: 1.5,
    borderColor: '#173F35',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#173F35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  confirmBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
});
