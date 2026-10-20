'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface ProductCardProps {
  product: {
    id: string;
    title: string;
    slug: string;
    sku: string;
    basePrice: number;
    salePrice?: number | null;
    material: string;
    finish?: string | null;
    dimensions?: string | null;
    image: string;
    rating?: number;
    reviewCount?: number;
    variants?: any[];
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [added, setAdded] = useState(false);

  const price = product.salePrice && product.salePrice < product.basePrice ? product.salePrice : product.basePrice;
  const originalPrice = product.salePrice && product.salePrice < product.basePrice ? product.basePrice : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const stored = localStorage.getItem('varina_cart');
      const cart = stored ? JSON.parse(stored) : [];
      const existing = cart.find((item: any) => item.productId === product.id);

      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          id: product.id,
          productId: product.id,
          variantId: product.variants?.[0]?.id || null,
          title: product.title,
          sku: product.sku,
          unitPrice: price,
          quantity: 1,
          image: product.image,
          material: product.material,
          finish: product.finish,
        });
      }

      localStorage.setItem('varina_cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('cartUpdated'));

      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E8E2D9',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
      }}
      className="product-card"
    >
      {/* Product Image & Badges */}
      <Link href={`/products/${product.slug || product.id}`} style={{ position: 'relative', display: 'block', overflow: 'hidden', backgroundColor: '#FAF8F5', aspectRatio: '4/3' }}>
        <img
          src={product.image || '/images/furniture-placeholder.jpg'}
          alt={product.title}
          style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '8px', transition: 'transform 0.5s ease', backgroundColor: '#FFFFFF' }}
          className="product-img"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            if (!target.dataset.fallback && product.image && product.image.startsWith('/uploads/')) {
              target.dataset.fallback = 'true';
              target.src = `https://varina-api.onrender.com${product.image}`;
            } else {
              target.src = '/images/furniture-placeholder.jpg';
            }
          }}
        />

        {/* Material Badge */}
        <div className="product-card-badge-wrap" style={{ position: 'absolute', top: '10px', left: '10px' }}>
          <span
            className="product-card-badge"
            style={{
              backgroundColor: '#811812',
              color: '#FFFFFF',
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'capitalize',
              padding: '4px 10px',
              borderRadius: '6px',
              boxShadow: '0 2px 6px rgba(129, 24, 18, 0.3)',
            }}
          >
            {product.material === 'SAAGWOOD' ? 'Solid Saagwood' : product.material?.toLowerCase()}
          </span>
        </div>

        {/* Wishlist Button */}
        <button
          onClick={toggleFavorite}
          className="product-card-wishlist"
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '50%',
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
          aria-label="Wishlist"
        >
          <i
            className={isFavorite ? 'fa-solid fa-heart' : 'fa-regular fa-heart'}
            style={{ color: isFavorite ? '#811812' : '#1D2026', fontSize: '14px' }}
          ></i>
        </button>
      </Link>

      {/* Product Information with Propper Spacing */}
      <div className="product-card-body" style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
        <div>
          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <div style={{ display: 'flex', gap: '2px', color: '#C4A46C' }}>
              {[...Array(5)].map((_, i) => (
                <i key={i} className="fa-solid fa-star" style={{ fontSize: '11px', color: '#C4A46C' }}></i>
              ))}
            </div>
            <span style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600 }}>
              {product.rating ? product.rating.toFixed(1) : '5.0'}
            </span>
          </div>

          {/* Title - Text Capitalize with 2-line clamp */}
          <Link href={`/products/${product.slug || product.id}`}>
            <h3
              className="product-card-title"
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#1D2026',
                marginBottom: '6px',
                lineHeight: 1.35,
                textTransform: 'capitalize',
                transition: 'color 0.2s ease',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                minHeight: '38px',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#811812')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#1D2026')}
            >
              {product.title}
            </h3>
          </Link>

          {/* Material & Specs */}
          <p className="product-card-specs" style={{ fontSize: '11px', color: '#6B7280', marginBottom: '12px', textTransform: 'capitalize', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {product.finish || 'Natural Wax Polish'} {product.dimensions ? `• ${product.dimensions}` : ''}
          </p>
        </div>

        {/* Footer: Price and Add Button */}
        <div className="product-card-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #E8E2D9', paddingTop: '12px', marginTop: 'auto', gap: '6px' }}>
          <div style={{ minWidth: 0, flex: '1 1 auto' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
              <span className="product-card-price" style={{ fontSize: '16px', fontWeight: 800, color: '#811812' }}>
                ₹{price.toLocaleString('en-IN')}
              </span>
              {originalPrice && (
                <span style={{ fontSize: '11px', color: '#9CA3AF', textDecoration: 'line-through' }}>
                  ₹{originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <div className="product-card-pickup" style={{ fontSize: '10px', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <i className="fa-solid fa-store" style={{ color: '#811812', fontSize: '9px' }}></i>
              <span className="pickup-text-desktop" style={{ fontWeight: 600 }}>Store Pickup (Rajkot)</span>
              <span className="pickup-text-mobile" style={{ fontWeight: 600 }}>Rajkot Pickup</span>
            </div>
          </div>

          <div className="product-card-actions" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            {/* WhatsApp Enquiry Button */}
            <a
              href={`https://wa.me/917600320003?text=${encodeURIComponent(`Namaste Varina Furniture (Rajkot), I am interested in inquiring about:\n\n*Product:* ${product.title}\n*Price:* ₹${price.toLocaleString('en-IN')}\n*Material:* ${product.material}\n\nPlease confirm availability for store pickup at your Rajkot workshop.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Enquire on WhatsApp"
              onClick={(e) => e.stopPropagation()}
              className="product-card-wa"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                backgroundColor: '#F0FBF4',
                border: '1px solid #C8E8D5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#25D366',
                transition: 'all 0.2s ease',
                flexShrink: 0,
              }}
            >
              <i className="fa-brands fa-whatsapp" style={{ fontSize: '16px' }}></i>
            </a>

            <button
              onClick={handleAddToCart}
              className="product-card-add-btn"
              style={{
                backgroundColor: added ? '#247A50' : '#811812',
                color: '#FFFFFF',
                borderRadius: '6px',
                padding: '7px 11px',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'capitalize',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                transition: 'all 0.2s ease',
                flexShrink: 0,
                whiteSpace: 'nowrap',
              }}
            >
              {added ? (
                <>
                  <i className="fa-solid fa-check" style={{ fontSize: '11px' }}></i>
                  <span className="product-card-add-text">Added</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-bag-shopping" style={{ fontSize: '11px' }}></i>
                  <span className="product-card-add-text">Add</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
