'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const updateCart = () => {
      try {
        const stored = localStorage.getItem('varina_cart');
        if (stored) {
          const items = JSON.parse(stored);
          const count = items.reduce((acc: number, it: any) => acc + (it.quantity || 1), 0);
          setCartCount(count);
        } else {
          setCartCount(0);
        }
      } catch (e) {
        setCartCount(0);
      }
    };

    updateCart();
    window.addEventListener('storage', updateCart);
    window.addEventListener('cartUpdated', updateCart);
    return () => {
      window.removeEventListener('storage', updateCart);
      window.removeEventListener('cartUpdated', updateCart);
    };
  }, []);

  // Hide bottom navigation on single product detail page (where floating purchase bar takes bottom)
  // and on checkout page (where checkout actions take full focus)
  const isProductDetail = pathname.startsWith('/products/') && pathname !== '/products';
  const isCheckout = pathname.startsWith('/checkout');
  if (isProductDetail || isCheckout) return null;

  const navItems = [
    {
      label: 'Home',
      href: '/',
      icon: 'fa-solid fa-house',
      active: pathname === '/',
    },
    {
      label: 'Catalog',
      href: '/products',
      icon: 'fa-solid fa-couch',
      active: pathname === '/products',
    },
    {
      label: 'Custom',
      href: '/custom-quote',
      icon: 'fa-solid fa-pen-ruler',
      active: pathname.startsWith('/custom-quote'),
    },
    {
      label: 'Bag',
      href: '/cart',
      icon: 'fa-solid fa-bag-shopping',
      badge: cartCount,
      active: pathname.startsWith('/cart'),
    },
    {
      label: 'WhatsApp',
      href: 'https://wa.me/917600320003',
      icon: 'fa-brands fa-whatsapp',
      isExternal: true,
      active: false,
    },
  ];

  return (
    <nav className="mobile-bottom-nav">
      <div className="mobile-bottom-nav-inner">
        {navItems.map((item, idx) => {
          const content = (
            <div className={`mobile-nav-tab ${item.active ? 'active' : ''}`}>
              <div className="mobile-nav-icon-wrapper">
                <i
                  className={item.icon}
                  style={{
                    color: item.label === 'WhatsApp' ? '#25D366' : item.active ? '#811812' : '#6B7280',
                    fontSize: item.label === 'WhatsApp' ? '20px' : '18px',
                  }}
                ></i>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="mobile-nav-badge">{item.badge}</span>
                )}
              </div>
              <span
                className="mobile-nav-label"
                style={{
                  color: item.active ? '#811812' : '#6B7280',
                  fontWeight: item.active ? 700 : 500,
                }}
              >
                {item.label}
              </span>
            </div>
          );

          if (item.isExternal) {
            return (
              <a
                key={idx}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-nav-link"
              >
                {content}
              </a>
            );
          }

          return (
            <Link key={idx} href={item.href} className="mobile-nav-link">
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
