// Configuration for Admin Dashboard API Connection
export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined'
    ? (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.port === '3001'
        ? `${window.location.protocol}//${window.location.hostname}:5000`
        : window.location.origin)
    : (process.env.INTERNAL_API_URL || 'http://127.0.0.1:5000'));

// Live Storefront Production URL requested by user
export const LIVE_STORE_URL =
  process.env.NEXT_PUBLIC_STOREFRONT_URL || 'http://homedecorfurniture.in';
