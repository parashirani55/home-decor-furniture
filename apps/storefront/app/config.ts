// Configuration for Storefront API Connection
export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined'
    ? (window.location.port === '3000' ? 'http://localhost:5000' : window.location.origin)
    : 'https://varina-api.onrender.com');

