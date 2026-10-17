import React, { createContext, useContext, useState, useEffect } from 'react';
import { Platform } from 'react-native';
import { CATEGORIES as INITIAL_CATEGORIES, PRODUCTS as INITIAL_PRODUCTS } from '@/constants/data';

const AppContext = createContext<any>(null);

// Automatically resolves localhost for Web testing and PC LAN IP (192.168.1.32) for Expo Go on physical mobile devices
const LOCAL_LAN_IP = '192.168.1.32';
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'web'
    ? 'http://localhost:5000/api/v1'
    : `http://${LOCAL_LAN_IP}:5000/api/v1`);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [user, setUser] = useState<any>({
    name: 'Vikramaditya Singhania',
    email: 'customer@example.com',
    phone: '+91 98765 43210',
  });
  const [token, setToken] = useState<string | null>(null);

  // Sync with live backend API on startup
  useEffect(() => {
    async function fetchFromBackend() {
      try {
        const apiHost = API_BASE_URL.replace('/api/v1', '');
        const [prodRes, catRes] = await Promise.all([
          fetch(`${API_BASE_URL}/products?limit=350`),
          fetch(`${API_BASE_URL}/categories`),
        ]);

        if (prodRes.ok) {
          const pJson = await prodRes.json();
          if (pJson.data && pJson.data.length > 0) {
            setProducts(
              pJson.data.map((p: any) => {
                const img = p.image?.startsWith('http://localhost:5000')
                  ? p.image.replace('http://localhost:5000', apiHost)
                  : p.image;
                const imgs = Array.isArray(p.images)
                  ? p.images.map((im: string) =>
                      im.startsWith('http://localhost:5000') ? im.replace('http://localhost:5000', apiHost) : im
                    )
                  : [img];

                return {
                  id: p.id,
                  categoryId: p.category?.id || '1',
                  title: p.title,
                  material: p.material,
                  woodType: p.woodType,
                  price: `₹${(p.salePrice || p.basePrice).toLocaleString('en-IN')}`,
                  numericPrice: p.salePrice || p.basePrice,
                  image: img,
                  images: imgs,
                  description: p.description,
                  rating: p.rating || 5.0,
                  dimensions: p.dimensions,
                  variants: p.variants,
                };
              })
            );
          }
        }

        if (catRes.ok) {
          const cJson = await catRes.json();
          if (cJson.data && cJson.data.length > 0) {
            setCategories(
              cJson.data.map((c: any) => ({
                id: c.id,
                slug: c.slug,
                title: c.name,
                image: c.imageUrl,
              }))
            );
          }
        }
      } catch (err) {
        // Safe offline fallback to built-in luxury catalog
        console.log('Backend sync offline fallback active');
      }
    }

    fetchFromBackend();
  }, []);

  const addToCart = (product: any, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          ...product,
          quantity,
          numericPrice:
            product.numericPrice ||
            parseFloat(String(product.price).replace(/[^0-9.-]+/g, '')) ||
            10000,
        },
      ];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      return [...prev, productId];
    });
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartSubtotal = cart.reduce((total, item) => {
    const p =
      item.numericPrice || parseFloat(String(item.price).replace(/[^0-9.-]+/g, '')) || 0;
    return total + p * item.quantity;
  }, 0);

  return (
    <AppContext.Provider
      value={{
        categories,
        products,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        favorites,
        toggleFavorite,
        isFavorite,
        cartCount,
        cartSubtotal,
        user,
        setUser,
        token,
        setToken,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
