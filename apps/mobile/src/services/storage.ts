import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// In-memory fallback if storage engine fails or is uninitialized
const memoryStorage: Record<string, string> = {};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'varina_mobile_token',
  REFRESH_TOKEN: 'varina_mobile_refresh_token',
  USER_PROFILE: 'varina_mobile_user',
  CART: 'varina_mobile_cart',
  FAVORITES: 'varina_mobile_favorites',
  COUPON: 'varina_mobile_coupon',
  LOCAL_ORDERS: 'hdf_local_placed_orders',
};

// Check if a key contains sensitive authentication credentials
function isSensitiveKey(key: string): boolean {
  return key === STORAGE_KEYS.AUTH_TOKEN || key === STORAGE_KEYS.REFRESH_TOKEN;
}

export const storage = {
  /**
   * Safely retrieves a stored string value by key.
   * Uses SecureStore for tokens on mobile devices, falling back to AsyncStorage or localStorage.
   */
  async getItem(key: string): Promise<string | null> {
    if (!key || typeof key !== 'string') return null;

    try {
      // 1. Sensitive keys on mobile: Try SecureStore first
      if (Platform.OS !== 'web' && isSensitiveKey(key)) {
        try {
          const secureVal = await SecureStore.getItemAsync(key);
          if (secureVal !== null && secureVal !== undefined) {
            memoryStorage[key] = secureVal;
            return secureVal;
          }
        } catch {
          // Fall through to AsyncStorage if SecureStore encounters an issue
        }
      }

      // 2. Web storage
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        const webVal = window.localStorage.getItem(key);
        if (webVal !== null) {
          memoryStorage[key] = webVal;
          return webVal;
        }
      }

      // 3. AsyncStorage for standard mobile persistence
      const val = await AsyncStorage.getItem(key);
      if (val !== null && val !== undefined) {
        memoryStorage[key] = val;
        return val;
      }

      return memoryStorage[key] || null;
    } catch (err) {
      console.warn(`[Storage] Failed to read key: ${key}`, err);
      return memoryStorage[key] || null;
    }
  },

  /**
   * Safely stores a value by key.
   * Guarantees string serialization, prevents undefined/null crashes,
   * encrypts sensitive tokens via SecureStore, and synchronizes memory cache.
   */
  async setItem(key: string, value: any): Promise<void> {
    if (!key || typeof key !== 'string') {
      console.warn('[Storage] setItem called with invalid key');
      return;
    }

    // If value is null or undefined, delete the key safely
    if (value === null || value === undefined) {
      await this.removeItem(key);
      return;
    }

    // Ensure value is strictly a string to prevent AsyncStorage native argument errors
    let stringVal: string;
    if (typeof value === 'string') {
      stringVal = value;
    } else {
      try {
        stringVal = JSON.stringify(value);
      } catch (serializeErr) {
        console.warn(`[Storage] Could not serialize value for key "${key}":`, serializeErr);
        return;
      }
    }

    // Update in-memory cache immediately
    memoryStorage[key] = stringVal;

    try {
      // 1. Sensitive keys on mobile: SecureStore
      if (Platform.OS !== 'web' && isSensitiveKey(key)) {
        try {
          await SecureStore.setItemAsync(key, stringVal);
          return;
        } catch (secureErr) {
          console.warn('[Storage] SecureStore setItem failed, falling back to AsyncStorage', secureErr);
        }
      }

      // 2. Web storage
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, stringVal);
        return;
      }

      // 3. AsyncStorage
      await AsyncStorage.setItem(key, stringVal);
    } catch (err) {
      console.warn(`[Storage] setItem failed for key "${key}", kept in memory fallback:`, err);
    }
  },

  /**
   * Safely removes a stored item from SecureStore, AsyncStorage, and memory cache.
   */
  async removeItem(key: string): Promise<void> {
    if (!key) return;

    delete memoryStorage[key];

    try {
      if (Platform.OS !== 'web' && isSensitiveKey(key)) {
        try {
          await SecureStore.deleteItemAsync(key);
        } catch {
          // Ignore SecureStore delete errors
        }
      }

      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }

      await AsyncStorage.removeItem(key);
    } catch (err) {
      console.warn(`[Storage] removeItem failed for key "${key}":`, err);
    }
  },

  /**
   * Safely retrieves and parses a JSON object. Recovers gracefully if corrupted.
   */
  async getJSON<T = any>(key: string): Promise<T | null> {
    try {
      const raw = await this.getItem(key);
      if (!raw || raw === 'undefined' || raw === 'null') return null;
      return JSON.parse(raw) as T;
    } catch (parseErr) {
      console.warn(`[Storage] Corrupt JSON for key "${key}", resetting entry:`, parseErr);
      await this.removeItem(key);
      return null;
    }
  },

  /**
   * Safely serializes and persists a structured JavaScript object.
   */
  async setJSON(key: string, value: any): Promise<void> {
    if (value === undefined || value === null) {
      await this.removeItem(key);
      return;
    }

    try {
      const serialized = JSON.stringify(value);
      await this.setItem(key, serialized);
    } catch (err) {
      console.warn(`[Storage] setJSON failed to serialize object for key "${key}":`, err);
    }
  },
};
