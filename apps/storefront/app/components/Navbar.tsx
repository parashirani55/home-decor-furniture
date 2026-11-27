'use client';
import { API_BASE } from '../config';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  enquireOnWhatsAppWeb,
  buildProductEnquiryMessage,
  ADMIN_WHATSAPP_NUMBER,
} from '../utils/whatsappEnquiry';

export default function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [userName, setUserName] = useState<string | null>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);

  // Live Search with Suggestions
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateStats = () => {
      try {
        const storedCart = localStorage.getItem('hdf_cart');
        if (storedCart) {
          const items = JSON.parse(storedCart);
          const count = items.reduce((acc: number, it: any) => acc + (it.quantity || 1), 0);
          setCartCount(count);
        } else {
          setCartCount(0);
        }

        const userStr = localStorage.getItem('hdf_user');
        if (userStr) {
          const user = JSON.parse(userStr);
          setUserName(user.name);
          setUserAvatar(user.avatar || null);
        } else {
          setUserName(null);
          setUserAvatar(null);
        }
      } catch (e) {
        // ignore
      }
    };

    updateStats();
    window.addEventListener('storage', updateStats);
    window.addEventListener('cartUpdated', updateStats);
    window.addEventListener('authChanged', updateStats);
    return () => {
      window.removeEventListener('storage', updateStats);
      window.removeEventListener('cartUpdated', updateStats);
      window.removeEventListener('authChanged', updateStats);
    };
  }, []);

  // Debounced live search with suggestions
  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/products?search=${encodeURIComponent(query)}&limit=5`);
        if (res.ok) {
          const json = await res.json();
          setSuggestions(json.data || []);
          setShowDropdown(true);
        }
      } catch (err) {
        // ignore network error
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside to close suggestion dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node) &&
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowDropdown(false);
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navCategories = [
    { label: 'All Collections', href: '/products' },
    { label: 'Dining Tables', href: '/products?category=dining-tables' },
    { label: 'Dining Chairs', href: '/products?category=dining-chairs' },
    { label: 'Dining Sets', href: '/products?category=dining-sets' },
    { label: 'Beds & Bedroom', href: '/products?category=beds' },
    { label: 'Wardrobes & Storage', href: '/products?category=wardrobes' },
    { label: 'Jhullas & Swings', href: '/products?category=jhullas' },
    { label: 'Center & Coffee Tables', href: '/products?category=center-tables' },
    { label: 'Sofas & Sectionals', href: '/products?category=sofas' },
    { label: 'Benches', href: '/products?category=benches' },
  ];

  const quickPopularTerms = [
    'Dining Chair',
    'Saagwood Table',
    'Maharaja Jhulla',
    'Center Table',
    'King Bed',
    'Teak Dining Set',
  ];

  const renderSuggestionsDropdown = () => {
    if (!showDropdown) return null;

    return (
      <div
        style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: '6px',
          backgroundColor: '#FFFFFF',
          borderRadius: '10px',
          border: '1px solid #E8E2D9',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
          zIndex: 1000,
          overflow: 'hidden',
          maxHeight: '440px',
          overflowY: 'auto',
        }}
      >
        {isSearching && (
          <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '10px', color: '#173F35', fontSize: '13px' }}>
            <i className="fa-solid fa-circle-notch fa-spin"></i>
            <span>Searching Gujarat master collection...</span>
          </div>
        )}

        {suggestions.length > 0 ? (
          <div>
            <div style={{ padding: '10px 16px', backgroundColor: '#FAF8F5', borderBottom: '1px solid #E8E2D9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#173F35', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Instant Product Matches ({suggestions.length})
              </span>
              <span style={{ fontSize: '11px', color: '#6B7280' }}>Store Pickup in Rajkot</span>
            </div>

            {suggestions.map((p) => {
              const price = p.salePrice || p.basePrice || 0;
              const productUrl = typeof window !== 'undefined' ? `${window.location.origin}/products/${p.slug || p.id}` : undefined;
              const whatsappMsg = buildProductEnquiryMessage({
                title: p.title,
                id: p.id,
                sku: p.sku,
                price,
                category: p.category?.name || p.category,
                url: productUrl,
              });
              return (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    borderBottom: '1px solid #F3EFEA',
                    transition: 'background 0.2s',
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAF8F5')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  <Link
                    href={`/products/${p.slug || p.id}`}
                    onClick={() => setShowDropdown(false)}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0, textDecoration: 'none', color: 'inherit' }}
                  >
                    <img
                      src={p.image || (p.images && p.images[0]?.url) || '/images/furniture-placeholder.jpg'}
                      alt={p.title}
                      style={{ width: '44px', height: '44px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0, border: '1px solid #E8E2D9' }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h4 style={{ fontSize: '13px', fontWeight: 600, color: '#1D2026', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textTransform: 'capitalize' }}>
                        {p.title}
                      </h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 800, color: '#173F35' }}>
                          ₹{price.toLocaleString('en-IN')}
                        </span>
                        <span style={{ fontSize: '11px', color: '#6B7280', textTransform: 'capitalize' }}>
                          • {p.material || 'Solid Saagwood'}
                        </span>
                      </div>
                    </div>
                  </Link>

                  {/* WhatsApp Quick Enquire Button */}
                  <a
                    href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMsg)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      enquireOnWhatsAppWeb({ product: p, currentPrice: price });
                    }}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Enquire on WhatsApp"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      backgroundColor: '#25D366',
                      color: '#FFFFFF',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 700,
                      marginLeft: '10px',
                      flexShrink: 0,
                    }}
                  >
                    <i className="fa-brands fa-whatsapp" style={{ fontSize: '13px' }}></i>
                    <span>Enquire</span>
                  </a>
                </div>
              );
            })}

            <div style={{ padding: '10px 16px', backgroundColor: '#FAF8F5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                onClick={(e) => handleSearch(e)}
                style={{ fontSize: '12px', fontWeight: 700, color: '#173F35', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>View all results for "{searchQuery}"</span>
                <i className="fa-solid fa-arrow-right" style={{ fontSize: '10px' }}></i>
              </button>
              <span style={{ fontSize: '11px', color: '#6B7280' }}>Press Enter to search</span>
            </div>
          </div>
        ) : !isSearching && searchQuery.trim().length >= 2 ? (
          <div style={{ padding: '24px 18px', textAlign: 'center' }}>
            <i className="fa-solid fa-magnifying-glass" style={{ color: '#173F35', fontSize: '22px', marginBottom: '8px' }}></i>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#1D2026', marginBottom: '4px' }}>
              No exact pieces found for "{searchQuery}"
            </p>
            <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '14px' }}>
              Try searching for popular Gujarat furniture terms below:
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center' }}>
              {quickPopularTerms.map((term, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setSearchQuery(term);
                    router.push(`/products?search=${encodeURIComponent(term)}`);
                    setShowDropdown(false);
                  }}
                  style={{
                    backgroundColor: '#FAF8F5',
                    border: '1px solid #E8E2D9',
                    padding: '5px 10px',
                    borderRadius: '16px',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#173F35',
                    cursor: 'pointer',
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100, backgroundColor: '#FFFFFF', boxShadow: '0 2px 14px rgba(0,0,0,0.05)' }}>
      {/* Top Announcement Bar - Gujarat Patrons Notice & Store Pickup Only */}
      <div className="nav-announcement-bar" style={{ backgroundColor: '#173F35', color: '#FFFFFF', fontSize: '12px', padding: '9px 20px', letterSpacing: '0.02em' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <i className="fa-solid fa-store" style={{ color: '#E8D2A6', fontSize: '13px' }}></i>
              <span><strong>Gujarat Notice:</strong> Direct Store Pickup Only from our Rajkot Workshop (No Delivery)</span>
            </span>
          </div>
          <div className="nav-announcement-right" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <a href="tel:+917600320003" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#FFFFFF', fontWeight: 500 }}>
              <i className="fa-solid fa-phone" style={{ color: '#E8D2A6', fontSize: '11px' }}></i>
              <span>+91 76003 20003</span>
            </a>
            <a href="https://wa.me/917600320003" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#FFFFFF', fontWeight: 600 }}>
              <i className="fa-brands fa-whatsapp" style={{ fontSize: '14px', color: '#25D366' }}></i>
              <span>WhatsApp Us</span>
            </a>
            <Link href="/custom-quote" style={{ color: '#E8D2A6', fontWeight: 600 }}>
              Custom Furniture Inquiry →
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="nav-main-header" style={{ borderBottom: '1px solid #E8E2D9', padding: '14px 20px' }}>
        <div className="container nav-main-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
          {/* Brand Logo & Heading */}
          <Link href="/" className="nav-brand-link" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0, textDecoration: 'none' }}>
            <img
              src="/images/home-decor-logo.png"
              alt="Home Decor Furniture Logo"
              className="nav-brand-logo"
              style={{
                height: '46px',
                width: 'auto',
                maxWidth: '180px',
                objectFit: 'contain',
                display: 'block',
              }}
            />
            <div className="nav-brand-heading" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span
                style={{
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#173F35',
                  letterSpacing: '0.01em',
                  lineHeight: 1.15,
                  textTransform: 'uppercase',
                  fontFamily: 'inherit',
                }}
              >
                Home Decor Furniture
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#C49A57',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  marginTop: '2px',
                }}
              >
                We Furnish Your Dream • Since 1977
              </span>
            </div>
          </Link>

          {/* Search Bar with Live Suggestions (Desktop) */}
          <div ref={searchContainerRef} style={{ position: 'relative', flex: 1, maxWidth: '460px' }} className="nav-search-form">
            <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#FAF8F5', borderRadius: '8px', padding: '10px 16px', border: '1px solid #E8E2D9', width: '100%' }}>
              <i className="fa-solid fa-magnifying-glass" style={{ color: '#173F35', marginRight: '10px', fontSize: '14px' }}></i>
              <input
                type="text"
                placeholder="Search dining, beds, swings, center tables... (Live)"
                value={searchQuery}
                onFocus={() => { if (suggestions.length > 0) setShowDropdown(true); }}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px', color: '#1D2026', fontFamily: 'inherit' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setSuggestions([]); setShowDropdown(false); }}
                  style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', padding: '0 4px', fontSize: '13px' }}
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </form>
            {renderSuggestionsDropdown()}
          </div>

          {/* Navigation Actions (Desktop) */}
          <div className="nav-desktop-actions" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <Link href="/products" style={{ fontSize: '14px', fontWeight: 600, color: '#1D2026', textTransform: 'capitalize' }}>
              Catalog
            </Link>
            <Link href="/custom-quote" style={{ fontSize: '14px', fontWeight: 600, color: '#173F35', textTransform: 'capitalize' }}>
              Custom Orders
            </Link>

            <Link href="/account" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#1D2026', textTransform: 'capitalize' }}>
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName || 'Account'}
                  style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #173F35' }}
                />
              ) : (
                <i className="fa-regular fa-user" style={{ fontSize: '16px', color: '#173F35' }}></i>
              )}
              <span style={{ fontWeight: 600 }}>{userName ? userName.split(' ')[0] : 'Sign In'}</span>
            </Link>

            {/* Direct WhatsApp Chat Button */}
            <a
              href="https://wa.me/917600320003?text=Namaste%20Home%20Decor%20Furniture%2C%20I%20have%20an%20enquiry%20regarding%20furniture%20store%20pickup%20in%20Rajkot."
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#F0FBF4',
                color: '#25D366',
                border: '1px solid #C8E8D5',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
              }}
            >
              <i className="fa-brands fa-whatsapp" style={{ fontSize: '15px' }}></i>
              <span>WhatsApp</span>
            </a>

            <Link href="/cart" style={{ display: 'flex', alignItems: 'center', position: 'relative', backgroundColor: '#EAF2EE', padding: '9px 15px', borderRadius: '8px', border: '1px solid #E8E2D9' }}>
              <i className="fa-solid fa-bag-shopping" style={{ fontSize: '16px', color: '#173F35' }}></i>
              {cartCount > 0 && (
                <span style={{ position: 'absolute', top: '-6px', right: '-6px', backgroundColor: '#173F35', color: '#FFFFFF', borderRadius: '50%', width: '19px', height: '19px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold' }}>
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile Right Quick Icons (Visible only on mobile) */}
          <div className="nav-mobile-right" style={{ display: 'none', alignItems: 'center', gap: '8px' }}>
            <Link href="/account" style={{ position: 'relative', width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#FAF8F5', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #E8E2D9' }}>
              {userAvatar ? (
                <img src={userAvatar} alt="Profile" style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <i className="fa-regular fa-user" style={{ fontSize: '15px', color: '#173F35' }}></i>
              )}
            </Link>
            <a href="https://wa.me/917600320003?text=Namaste%20Home%20Decor%20Furniture%2C%20I%20have%20an%20enquiry%20regarding%20furniture%20store%20pickup%20in%20Rajkot." target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#F0FBF4', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #C8E8D5' }}>
              <i className="fa-brands fa-whatsapp" style={{ color: '#25D366', fontSize: '18px' }}></i>
            </a>
            <Link href="/cart" style={{ position: 'relative', width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#EAF2EE', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #E8E2D9' }}>
              <i className="fa-solid fa-bag-shopping" style={{ fontSize: '16px', color: '#173F35' }}></i>
              {cartCount > 0 && (
                <span style={{ position: 'absolute', top: '-4px', right: '-4px', backgroundColor: '#173F35', color: '#FFFFFF', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold' }}>
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar Row with Live Suggestions */}
        <div className="container">
          <div ref={mobileSearchRef} className="nav-mobile-search-row" style={{ display: 'none', position: 'relative', marginTop: '10px' }}>
            <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#FAF8F5', borderRadius: '8px', padding: '9px 14px', border: '1px solid #E8E2D9', width: '100%' }}>
              <i className="fa-solid fa-magnifying-glass" style={{ color: '#173F35', marginRight: '8px', fontSize: '13px' }}></i>
              <input
                type="text"
                placeholder="Live search dining, beds, swings, tables..."
                value={searchQuery}
                onFocus={() => { if (suggestions.length > 0) setShowDropdown(true); }}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px', color: '#1D2026', fontFamily: 'inherit' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setSuggestions([]); setShowDropdown(false); }}
                  style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', padding: '0 4px', fontSize: '13px' }}
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </form>
            {renderSuggestionsDropdown()}
          </div>
        </div>
      </div>

      {/* Available Categories Navigation Bar (App Category Stories/Chips on Mobile) */}
      <nav className="nav-categories-bar" style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E8E2D9', padding: '11px 20px', overflowX: 'auto' }}>
        <div className="container" style={{ display: 'flex', gap: '26px', whiteSpace: 'nowrap' }}>
          {navCategories.map((cat, idx) => (
            <Link
              key={idx}
              href={cat.href}
              className={`nav-category-chip ${idx === 0 ? 'active' : ''}`}
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: idx === 0 ? '#173F35' : '#555A64',
                textTransform: 'capitalize',
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#173F35')}
              onMouseLeave={(e) => (e.currentTarget.style.color = idx === 0 ? '#173F35' : '#555A64')}
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
