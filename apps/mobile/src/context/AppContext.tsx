import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CATEGORIES as INITIAL_CATEGORIES, PRODUCTS as INITIAL_PRODUCTS } from '@/constants/data';
import { storage, STORAGE_KEYS } from '@/services/storage';
import {
  API_BASE_URL,
  API_HOST,
  authApi,
  productsApi,
  categoriesApi,
  bannersApi,
  BannerItem,
  normalizeImageUrl,
} from '@/services/api';

export { API_BASE_URL, API_HOST };

export const INITIAL_BANNERS: BannerItem[] = [
  {
    id: 'de589033-7f37-4194-8ca9-877017bdc109',
    title: 'Heirloom Solid Saagwood Craftsmanship',
    subtitle: 'Hand-carved dining and living masterpieces engineered to endure across generations.',
    ctaText: 'Explore Dining Atelier',
    ctaLink: '/products?category=dining-tables',
    imageUrl: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1600&q=85',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: '17d7cd2c-1d75-4bf7-b620-8f5005f81585',
    title: 'Custom Furniture Atelier',
    subtitle: 'Bring your vision to life. Commission custom dimensions, timbers, and finishes tailored to your home in Rajkot.',
    ctaText: 'Custom Enquiry',
    ctaLink: '/custom-quote',
    imageUrl: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1600&q=85',
    displayOrder: 2,
    isActive: true,
  },
];

export interface ProductItem {
  id: string;
  categoryId: string;
  title: string;
  material?: string;
  woodType?: string;
  price: string;
  numericPrice: number;
  image: string;
  images: string[];
  description?: string;
  rating?: number;
  dimensions?: string;
  size?: string;
  variants?: any[];
  stock?: number;
}

export interface CategoryItem {
  id: string;
  slug: string;
  title: string;
  image?: string;
  productCount?: number;
}

interface AppContextType {
  banners: BannerItem[];
  categories: CategoryItem[];
  products: ProductItem[];
  cart: any[];
  favorites: string[];
  user: any | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  addToCart: (product: any, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  cartCount: number;
  cartSubtotal: number;
  login: (email: string, password: string) => Promise<any>;
  register: (data: any) => Promise<any>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: any) => Promise<any>;
  refreshCatalog: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<any>>;
  setToken: React.Dispatch<React.SetStateAction<string | null>>;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [banners, setBanners] = useState<BannerItem[]>(INITIAL_BANNERS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES as any);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS as any);
  const [cart, setCart] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [user, setUser] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Initial Storage Hydration
  useEffect(() => {
    async function hydrate() {
      try {
        const [savedToken, savedUser, savedCart, savedFavorites] = await Promise.all([
          storage.getItem(STORAGE_KEYS.AUTH_TOKEN),
          storage.getJSON(STORAGE_KEYS.USER_PROFILE),
          storage.getJSON(STORAGE_KEYS.CART),
          storage.getJSON(STORAGE_KEYS.FAVORITES),
        ]);

        if (savedToken) setToken(savedToken);
        if (savedUser) setUser(savedUser);
        if (Array.isArray(savedCart)) setCart(savedCart);
        if (Array.isArray(savedFavorites)) setFavorites(savedFavorites);

        // If token exists, verify & refresh profile from backend
        if (savedToken) {
          try {
            const meRes = await authApi.getMe();
            if (meRes?.user) {
              setUser(meRes.user);
            }
          } catch {
            // Token expired or server unreachable, keep cached profile
          }
        }
      } catch (err) {
        console.warn('Hydration error:', err);
      } finally {
        setIsLoading(false);
      }
    }

    hydrate();
  }, []);

  // 2. Fetch Catalog from Backend
  const refreshCatalog = useCallback(async () => {
    try {
      const [backendProducts, backendCategories, backendBanners] = await Promise.all([
        productsApi.getProducts({ limit: 350 }),
        categoriesApi.getCategories(),
        bannersApi.getBanners(),
      ]);

      if (backendBanners && backendBanners.length > 0) {
        setBanners(
          backendBanners.map((b) => ({
            ...b,
            imageUrl: normalizeImageUrl(b.imageUrl),
          }))
        );
      }

      if (backendProducts && backendProducts.length > 0) {
        const normalized = backendProducts.map((p: any) => {
          const rawImg = p.image || (Array.isArray(p.images) && (p.images[0]?.url || p.images[0])) || null;
          const mainImg = normalizeImageUrl(rawImg);
          const gallery = Array.isArray(p.images) && p.images.length > 0
            ? p.images.map((im: any) => normalizeImageUrl(typeof im === 'string' ? im : im?.url))
            : [mainImg];

          const numPrice = p.salePrice || p.basePrice || 0;

          return {
            id: p.id,
            categoryId: p.category?.id || p.categoryId || '1',
            title: p.title,
            material: p.material || 'Solid Saagwood',
            woodType: p.woodType || 'SAAGWOOD',
            price: `₹${numPrice.toLocaleString('en-IN')}`,
            numericPrice: numPrice,
            image: mainImg,
            images: gallery,
            description: p.description,
            rating: p.rating || 5.0,
            dimensions: p.dimensions,
            size: p.dimensions,
            variants: p.variants || [],
            stock: p.stockQuantity ?? 10,
          };
        });
        setProducts(normalized);
      }

      if (backendCategories && backendCategories.length > 0) {
        const CATEGORY_DEFAULT_IMAGES: Record<string, string> = {
          'dining-tables': '/images/catalog/cat_dining-tables.jpg',
          'dining-chairs': '/images/catalog/cat_dining-chairs.jpg',
          'dining-sets': '/images/catalog/cat_dining-sets.jpg',
          'jhullas': '/images/catalog/cat_jhullas.jpg',
          'center-tables': '/images/catalog/cat_center-tables.jpg',
          'benches': '/images/catalog/cat_benches.jpg',
          'sofas': '/images/catalog/cat_sofas.jpg',
          'beds': '/images/catalog/cat_beds.jpg',
          'wardrobes': '/images/catalog/cat_wardrobes.jpg',
          'custom-furniture': '/images/catalog/cat_custom-furniture.jpg',
        };

        const validCategories = backendCategories
          .filter((c: any) => {
            // Exclude empty parent containers that have 0 products and no assets
            if (c.slug === 'seating' || c.slug === 'living-room') {
              return (c.productCount || 0) > 0;
            }
            return true;
          })
          .map((c: any) => {
            const rawCatImg =
              c.imageUrl && String(c.imageUrl).trim().length > 0
                ? c.imageUrl
                : CATEGORY_DEFAULT_IMAGES[c.slug] || '/images/catalog/cat_dining-tables.jpg';
            return {
              id: c.id,
              slug: c.slug,
              title: c.name,
              image: normalizeImageUrl(rawCatImg),
              productCount: c.productCount || 0,
            };
          });

        setCategories(validCategories);
      }
    } catch (err) {
      console.log('Backend catalog sync notice: Using offline catalog fallback');
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  // 3. Cart persistence
  const saveCart = (newCart: any[]) => {
    setCart(newCart);
    const sanitized = (newCart || []).map((it) => ({
      id: String(it.id || ''),
      productId: String(it.productId || it.id || ''),
      variantId: it.variantId ? String(it.variantId) : undefined,
      title: String(it.title || 'Furniture Piece'),
      price: String(it.price || '₹0'),
      numericPrice: Number(it.numericPrice) || 0,
      image: String(it.image || ''),
      quantity: Number(it.quantity) || 1,
    }));
    storage.setJSON(STORAGE_KEYS.CART, sanitized);
  };

  const addToCart = (product: any, quantity = 1) => {
    const existingIndex = cart.findIndex((item) => item.id === product.id);
    let nextCart: any[];

    if (existingIndex > -1) {
      nextCart = cart.map((item, idx) =>
        idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
      );
    } else {
      nextCart = [
        ...cart,
        {
          ...product,
          quantity,
          numericPrice:
            product.numericPrice ||
            parseFloat(String(product.price).replace(/[^0-9.-]+/g, '')) ||
            10000,
        },
      ];
    }
    saveCart(nextCart);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const next = cart.map((item) =>
      item.id === productId ? { ...item, quantity } : item
    );
    saveCart(next);
  };

  const removeFromCart = (productId: string) => {
    const next = cart.filter((item) => item.id !== productId);
    saveCart(next);
  };

  const clearCart = () => {
    saveCart([]);
  };

  // 4. Favorites persistence
  const toggleFavorite = (productId: string) => {
    let next: string[];
    if (favorites.includes(productId)) {
      next = favorites.filter((id) => id !== productId);
    } else {
      next = [...favorites, productId];
    }
    setFavorites(next);
    storage.setJSON(STORAGE_KEYS.FAVORITES, next);
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  // 5. Auth operations
  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const register = async (data: any) => {
    const res = await authApi.register(data);
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const logout = async () => {
    await authApi.logout();
    setToken(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    if (!token) return;
    try {
      const meRes = await authApi.getMe();
      if (meRes?.user) {
        setUser(meRes.user);
        await storage.setJSON(STORAGE_KEYS.USER_PROFILE, meRes.user);
      }
    } catch (err) {
      console.warn('Failed to refresh profile', err);
    }
  };

  const updateProfile = async (data: any) => {
    const res = await authApi.updateProfile(data);
    if (res?.user) {
      setUser(res.user);
      await storage.setJSON(STORAGE_KEYS.USER_PROFILE, res.user);
    }
    return res;
  };

  // Calculations
  const cartCount = cart.reduce((total, item) => total + (item.quantity || 1), 0);

  const cartSubtotal = cart.reduce((total, item) => {
    const p =
      item.numericPrice || parseFloat(String(item.price).replace(/[^0-9.-]+/g, '')) || 0;
    return total + p * (item.quantity || 1);
  }, 0);

  return (
    <AppContext.Provider
      value={{
        banners,
        categories,
        products,
        cart,
        favorites,
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleFavorite,
        isFavorite,
        cartCount,
        cartSubtotal,
        login,
        register,
        logout,
        refreshProfile,
        updateProfile,
        refreshCatalog,
        setUser,
        setToken,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return ctx;
};
