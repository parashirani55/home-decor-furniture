import { Platform } from 'react-native';
import { storage, STORAGE_KEYS } from './storage';

// Production Cloud Backend connected directly to https://varina-admin.vercel.app/
// To point back to local backend for offline dev, set EXPO_PUBLIC_API_URL in .env
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://varina-api.onrender.com/api/v1';

export const API_HOST = API_BASE_URL.replace('/api/v1', '');

/**
 * Normalizes backend image paths:
 * Replaces localhost:5000 in image URLs with the active host so that physical
 * mobile devices running Expo Go can load images over the LAN or internet.
 */
export function normalizeImageUrl(url?: string | null): string {
  if (!url || !url.trim()) {
    return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';
  }
  const clean = url.trim();
  if (clean.startsWith('http://localhost:5000')) {
    return clean.replace('http://localhost:5000', API_HOST);
  }
  if (clean.startsWith('http://127.0.0.1:5000')) {
    return clean.replace('http://127.0.0.1:5000', API_HOST);
  }
  if (clean.startsWith('/')) {
    return `${API_HOST}${clean}`;
  }
  if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
    return `${API_HOST}/${clean}`;
  }
  return clean;
}

export function normalizeImageUrls(urls?: (string | null)[]): string[] {
  if (!urls || urls.length === 0) return [];
  return urls.map((u) => normalizeImageUrl(u));
}

interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
  count?: number;
  total?: number;
}

async function request<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = await storage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let json: any;
  try {
    json = await response.json();
  } catch (err) {
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}: ${response.statusText}`);
    }
    return { success: true, data: null as any };
  }

  if (!response.ok || (json && json.success === false)) {
    const errorMsg = json?.message || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return json;
}

// --- AUTH API ---
export const authApi = {
  async login(credentials: { email: string; password: string }) {
    const res = await request<{
      token: string;
      refreshToken: string;
      user: any;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (res.data?.token) {
      await storage.setItem(STORAGE_KEYS.AUTH_TOKEN, res.data.token);
    }
    if (res.data?.refreshToken) {
      await storage.setItem(STORAGE_KEYS.REFRESH_TOKEN, res.data.refreshToken);
    }
    if (res.data?.user) {
      await storage.setJSON(STORAGE_KEYS.USER_PROFILE, res.data.user);
    }

    return res.data;
  },

  async register(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    companyName?: string;
    gstNumber?: string;
    street?: string;
    landmark?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  }) {
    const res = await request<{
      token: string;
      refreshToken: string;
      user: any;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (res.data?.token) {
      await storage.setItem(STORAGE_KEYS.AUTH_TOKEN, res.data.token);
    }
    if (res.data?.refreshToken) {
      await storage.setItem(STORAGE_KEYS.REFRESH_TOKEN, res.data.refreshToken);
    }
    if (res.data?.user) {
      await storage.setJSON(STORAGE_KEYS.USER_PROFILE, res.data.user);
    }

    return res.data;
  },

  async getMe() {
    const res = await request<any>('/auth/me');
    if (res.data?.user) {
      await storage.setJSON(STORAGE_KEYS.USER_PROFILE, res.data.user);
    }
    return res.data;
  },

  async updateProfile(data: {
    name?: string;
    phone?: string;
    companyName?: string;
    gstNumber?: string;
    street?: string;
    landmark?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  }) {
    const res = await request<any>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (res.data?.user) {
      await storage.setJSON(STORAGE_KEYS.USER_PROFILE, res.data.user);
    }
    return res.data;
  },

  async addAddress(data: {
    fullName: string;
    phone: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    postalCode: string;
    type?: string;
    isDefault?: boolean;
  }) {
    return await request<any>('/auth/address', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async logout() {
    await storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    await storage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    await storage.removeItem(STORAGE_KEYS.USER_PROFILE);
  },
};

// --- PRODUCTS API ---
export const productsApi = {
  async getProducts(params?: {
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
    limit?: number | string;
    page?: number;
  }) {
    const query = new URLSearchParams();
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.minPrice) query.append('minPrice', String(params.minPrice));
    if (params?.maxPrice) query.append('maxPrice', String(params.maxPrice));
    if (params?.sort) query.append('sort', params.sort);
    query.append('limit', String(params?.limit || 350));
    if (params?.page) query.append('page', String(params.page));

    const res = await request<any[]>(`/products?${query.toString()}`);
    return res.data || [];
  },

  async getProduct(identifier: string) {
    const res = await request<any>(`/products/${identifier}`);
    return res.data;
  },
};

// --- CATEGORIES API ---
export const categoriesApi = {
  async getCategories() {
    const res = await request<any[]>('/categories');
    return res.data || [];
  },
};

// --- CMS & BANNERS API ---
export interface BannerItem {
  id: string;
  title: string;
  subtitle?: string | null;
  ctaText?: string | null;
  ctaLink?: string | null;
  imageUrl: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const bannersApi = {
  async getBanners(): Promise<BannerItem[]> {
    try {
      const res = await request<BannerItem[]>('/cms/banners');
      return res.data || [];
    } catch (err) {
      console.warn('Failed to fetch CMS banners:', err);
      return [];
    }
  },
};

// --- SHOPPING CART API ---
export const cartApi = {
  async getCart() {
    const res = await request<any>('/cart');
    return res.data;
  },

  async addToCart(productId: string, quantity = 1, variantId?: string) {
    const res = await request<any>('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity, variantId }),
    });
    return res.data;
  },

  async updateCartItem(itemId: string, quantity: number) {
    const res = await request<any>(`/cart/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
    return res.data;
  },

  async removeCartItem(itemId: string) {
    const res = await request<any>(`/cart/${itemId}`, {
      method: 'DELETE',
    });
    return res.data;
  },
};

// --- COUPONS API ---
export const couponsApi = {
  async validateCoupon(code: string, cartTotal: number) {
    const res = await request<{
      code: string;
      discountAmount: number;
      type: string;
      value: number;
    }>('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, cartTotal }),
    });
    return res.data;
  },
};

// --- CHECKOUT API ---
export const checkoutApi = {
  async calculate(items: any[], couponCode?: string, shippingAddress?: any) {
    const res = await request<any>('/checkout/calculate', {
      method: 'POST',
      body: JSON.stringify({ items, couponCode, shippingAddress }),
    });
    return res.data;
  },

  async placeOrder(payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: any;
    billingAddress?: any;
    paymentMethod: string;
    items: Array<{ productId: string; variantId?: string; quantity: number }>;
    couponCode?: string;
    notes?: string;
  }) {
    const res = await request<any>('/checkout/place-order', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};

// --- ORDERS API ---
export const ordersApi = {
  async getOrders(params?: { status?: string; search?: string; page?: number; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);
    if (params?.page) query.append('page', String(params.page));
    if (params?.limit) query.append('limit', String(params.limit));

    const res: any = await request<any>(`/orders?${query.toString()}`);
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.data?.data)) return res.data.data;
    if (Array.isArray(res?.orders)) return res.orders;
    if (Array.isArray(res)) return res;
    return [];
  },

  async saveLocalPlacedOrder(order: any) {
    if (!order) return;
    try {
      const existing = (await storage.getJSON<any[]>(STORAGE_KEYS.LOCAL_ORDERS)) || [];
      const filtered = existing.filter(
        (o) => o.id !== order.id && o.orderNumber !== order.orderNumber
      );
      const updated = [order, ...filtered].slice(0, 50);
      await storage.setJSON(STORAGE_KEYS.LOCAL_ORDERS, updated);
    } catch (e) {
      console.warn('Failed to save local placed order:', e);
    }
  },

  async getLocalPlacedOrders(): Promise<any[]> {
    try {
      const orders = await storage.getJSON<any[]>(STORAGE_KEYS.LOCAL_ORDERS);
      return Array.isArray(orders) ? orders : [];
    } catch {
      return [];
    }
  },

  async getOrderById(id: string) {
    const res = await request<any>(`/orders/${id}`);
    return res.data;
  },

  async getOrderInvoice(id: string) {
    const res = await request<any>(`/orders/${id}/invoice`);
    return res.data;
  },
};

// --- QUOTATIONS API ---
export const quotationsApi = {
  async submitQuotation(payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    roomType: string;
    woodType?: string;
    finish?: string;
    dimensions: string;
    notes?: string;
    estimatedBudget?: number;
  }) {
    const res = await request<any>('/quotations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getQuotations(params?: { status?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);

    const res = await request<any[]>(`/quotations?${query.toString()}`);
    return res.data || [];
  },

  async getQuotationById(id: string) {
    const res = await request<any>(`/quotations/${id}`);
    return res.data;
  },
};

// --- REVIEWS API ---
export const reviewsApi = {
  async getReviews(productId?: string) {
    const query = productId ? `?productId=${encodeURIComponent(productId)}` : '';
    const res = await request<any[]>(`/reviews${query}`);
    return res.data || [];
  },

  async submitReview(payload: {
    productId: string;
    rating: number;
    title?: string;
    comment: string;
  }) {
    const res = await request<any>('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};
