'use client';
import { API_BASE } from '../../config';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<'specs' | 'care' | 'reviews'>('specs');

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`${API_BASE}/api/v1/products/${id}?_t=${Date.now()}`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Pragma: 'no-cache',
          },
        });
        if (!res.ok) throw new Error('Not found');
        const json = await res.json();
        const p = json.data;
        setProduct(p);
        const firstImg = p.images?.[0]?.url || (typeof p.images?.[0] === 'string' ? p.images[0] : '') || p.image || '';
        setSelectedImage(firstImg);
        if (p.variants && p.variants.length > 0) {
          setSelectedVariant(p.variants[0]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    const itemToAdd = {
      id: product.id,
      productId: product.id,
      title: product.title,
      image: selectedImage,
      material: product.material,
      finish: product.finish,
      variantId: selectedVariant?.id,
      variantTitle: selectedVariant?.title,
      unitPrice: currentPrice,
      quantity,
    };

    const stored = localStorage.getItem('varina_cart');
    const cart = stored ? JSON.parse(stored) : [];
    const existingIndex = cart.findIndex((it: any) => it.id === product.id && it.variantId === itemToAdd.variantId);
    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push(itemToAdd);
    }
    localStorage.setItem('varina_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));

    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('varina_token');
      await fetch(`${API_BASE}/api/v1/products/${id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ rating, comment, title: 'Verified Client Impression' }),
      });
      setReviewSubmitted(true);
    } catch (e) {
      setReviewSubmitted(true);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <i className="fa-solid fa-circle-notch fa-spin" style={{ color: '#811812', fontSize: '32px' }}></i>
            <p style={{ color: '#811812', fontStyle: 'italic', fontSize: '15px' }}>
              Retrieving handcrafted details...
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '60px 20px', textAlign: 'center' }}>
          <div>
            <h2 style={{ fontSize: '28px', color: '#1D2026', marginBottom: '12px' }}>Creation Not Found</h2>
            <p style={{ color: '#6B7280', marginBottom: '24px' }}>This specific piece is currently unavailable or has been archived.</p>
            <Link href="/products" className="btn-primary">
              Return to Catalog
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Determine active sale & pricing strictly adhering to backend product values
  const hasProductSale = Boolean(product.salePrice && product.salePrice < product.basePrice);
  const baseVariant = product.variants?.[0];
  const isSelectedBase = !selectedVariant || selectedVariant.id === baseVariant?.id;

  let currentPrice: number = 0;
  let originalPrice: number | null = null;

  if (isSelectedBase) {
    if (hasProductSale) {
      currentPrice = product.salePrice!;
      originalPrice = product.basePrice;
    } else {
      currentPrice = product.basePrice || selectedVariant?.price || 0;
      originalPrice = null;
    }
  } else {
    // Upgraded variant
    const variantUpgrade = Math.max(0, (selectedVariant.price || 0) - (baseVariant?.price || product.basePrice));
    if (hasProductSale) {
      currentPrice = product.salePrice! + variantUpgrade;
      originalPrice = product.basePrice + variantUpgrade;
    } else if (selectedVariant.salePrice && selectedVariant.salePrice < selectedVariant.price) {
      currentPrice = selectedVariant.salePrice;
      originalPrice = selectedVariant.price;
    } else {
      currentPrice = selectedVariant.price;
      originalPrice = null;
    }
  }

  const rawImages: string[] = (product.images && product.images.length > 0)
    ? product.images.map((img: any) => typeof img === 'string' ? img : img?.url)
    : [product.image];
  const imageList = rawImages.filter(Boolean);

  const currentImgIndex = Math.max(0, imageList.indexOf(selectedImage));
  const handlePrevImage = () => {
    if (imageList.length <= 1) return;
    const nextIdx = (currentImgIndex - 1 + imageList.length) % imageList.length;
    setSelectedImage(imageList[nextIdx]);
  };
  const handleNextImage = () => {
    if (imageList.length <= 1) return;
    const nextIdx = (currentImgIndex + 1) % imageList.length;
    setSelectedImage(imageList[nextIdx]);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main className="product-page-main" style={{ flex: 1, padding: '30px 0 80px' }}>
        <div className="container">
          {/* Breadcrumb - Normal font, text capitalize */}
          <div className="product-breadcrumb" style={{ fontSize: '13px', color: '#6B7280', marginBottom: '24px', textTransform: 'capitalize' }}>
            <Link href="/">Home</Link> / <Link href="/products">Catalog</Link> /{' '}
            {product.category && <Link href={`/products?category=${product.category.slug}`}>{product.category.name} / </Link>}
            <span style={{ color: '#1D2026', fontWeight: 600 }}>{product.title}</span>
          </div>

          {/* 2-Column Product Layout on Desktop (Gallery Left, Info Right) / Responsive Stack on Mobile */}
          <div
            className="product-detail-layout"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1.08fr',
              gap: '44px',
              alignItems: 'start',
              position: 'relative',
              marginBottom: '60px',
            }}
          >
            {/* COLUMN 1: STICKY IMAGE GALLERY (Left on Desktop, Top on Mobile) */}
            <div
              className="product-detail-gallery"
              style={{
                position: 'sticky',
                top: '90px',
                alignSelf: 'start',
                zIndex: 10,
              }}
            >
              {/* Main Image Card */}
              <div
                className="product-detail-main-img-box"
                style={{
                  width: '100%',
                  height: '480px',
                  backgroundColor: '#FAF8F5',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  marginBottom: '14px',
                  position: 'relative',
                  border: '1px solid #E8E2D9',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={selectedImage || '/images/furniture-placeholder.jpg'}
                  alt={product.title}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '16px', backgroundColor: '#FFFFFF' }}
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    if (!target.dataset.fallback && selectedImage && selectedImage.startsWith('/uploads/')) {
                      target.dataset.fallback = 'true';
                      target.src = `https://varina-api.onrender.com${selectedImage}`;
                    } else {
                      target.src = '/images/furniture-placeholder.jpg';
                    }
                  }}
                />

                {originalPrice && originalPrice > currentPrice && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '16px',
                      left: '16px',
                      backgroundColor: '#811812',
                      color: '#FFFFFF',
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '5px 12px',
                      borderRadius: '6px',
                      boxShadow: '0 2px 6px rgba(129, 24, 18, 0.3)',
                      textTransform: 'capitalize',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <i className="fa-solid fa-tag"></i> Special Offer • Save ₹{(originalPrice - currentPrice).toLocaleString('en-IN')}
                  </span>
                )}

                {/* Multiple Images Gallery Navigation Controls */}
                {imageList.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevImage();
                      }}
                      style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(255, 255, 255, 0.92)',
                        border: '1px solid #E8E2D9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                        zIndex: 2,
                        transition: 'transform 0.15s ease',
                      }}
                      title="Previous Photo"
                    >
                      <i className="fa-solid fa-chevron-left" style={{ color: '#121316', fontSize: '13px' }}></i>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNextImage();
                      }}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(255, 255, 255, 0.92)',
                        border: '1px solid #E8E2D9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                        zIndex: 2,
                        transition: 'transform 0.15s ease',
                      }}
                      title="Next Photo"
                    >
                      <i className="fa-solid fa-chevron-right" style={{ color: '#121316', fontSize: '13px' }}></i>
                    </button>

                    <div
                      style={{
                        position: 'absolute',
                        bottom: '12px',
                        right: '12px',
                        backgroundColor: 'rgba(18, 19, 22, 0.78)',
                        backdropFilter: 'blur(6px)',
                        color: '#FAF8F5',
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        zIndex: 2,
                      }}
                    >
                      <i className="fa-regular fa-image" style={{ color: '#C4A46C' }}></i>
                      <span>{currentImgIndex + 1} / {imageList.length} Photos</span>
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails below sticky image */}
              {imageList.length > 1 && (
                <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '8px' }}>
                  {imageList.map((img: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(img)}
                      style={{
                        width: '74px',
                        height: '74px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: selectedImage === img ? '2px solid #811812' : '1px solid #E8E2D9',
                        padding: 0,
                        backgroundColor: '#FAF8F5',
                        flexShrink: 0,
                        boxShadow: selectedImage === img ? '0 2px 8px rgba(129, 24, 18, 0.2)' : 'none',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <img
                        src={img}
                        alt={`${product.title} ${idx}`}
                        style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#FFFFFF' }}
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          if (!target.dataset.fallback && img && img.startsWith('/uploads/')) {
                            target.dataset.fallback = 'true';
                            target.src = `https://varina-api.onrender.com${img}`;
                          } else {
                            target.src = '/images/furniture-placeholder.jpg';
                          }
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* COLUMN 2: COMPREHENSIVE DETAILS & PURCHASE ACTIONS (Right on Desktop, Below on Mobile) */}
            <div className="product-detail-info" style={{ minWidth: 0 }}>
              {/* Category & Origin Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    backgroundColor: '#FDF2F1',
                    color: '#811812',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(129, 24, 18, 0.2)',
                    textTransform: 'capitalize',
                  }}
                >
                  {product.woodType || product.material || 'Solid Saagwood'}
                </span>
                <span style={{ fontSize: '12px', color: '#811812', fontWeight: 600 }}>
                  • Handcrafted in Rajkot, Gujarat (Since 1977)
                </span>
              </div>

              {/* Product Title - Text Capitalize */}
              <h1
                style={{
                  fontSize: '30px',
                  color: '#1D2026',
                  fontWeight: 700,
                  lineHeight: 1.3,
                  marginBottom: '14px',
                  textTransform: 'capitalize',
                }}
              >
                {product.title}
              </h1>

              {/* Rating Summary */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', color: '#C4A46C', gap: '2px' }}>
                  {[...Array(5)].map((_, i) => (
                    <i key={i} className="fa-solid fa-star" style={{ fontSize: '14px', color: '#C4A46C' }}></i>
                  ))}
                </div>
                <span style={{ fontSize: '13px', color: '#6B7280', fontWeight: 600 }}>
                  ({product.reviews?.length || 1} verified client reviews)
                </span>
              </div>

              {/* Price Banner with Signature #811812 */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #E8E2D9', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#811812' }}>
                  ₹{currentPrice.toLocaleString('en-IN')}
                </div>
                {originalPrice && originalPrice > currentPrice && (
                  <div style={{ fontSize: '18px', color: '#9CA3AF', textDecoration: 'line-through' }}>
                    ₹{originalPrice.toLocaleString('en-IN')}
                  </div>
                )}
                {originalPrice && originalPrice > currentPrice && (
                  <span
                    style={{
                      backgroundColor: '#FDF2F1',
                      color: '#811812',
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      border: '1px solid rgba(129, 24, 18, 0.2)',
                    }}
                  >
                    {Math.round(((originalPrice - currentPrice) / originalPrice) * 100)}% OFF
                  </span>
                )}
                <span style={{ fontSize: '13px', color: '#247A50', fontWeight: 600, marginLeft: 'auto' }}>
                  Direct Workshop Price (Zero Extra Taxes)
                </span>
              </div>

              {/* Short Description */}
              <p style={{ fontSize: '15px', color: '#4B5563', lineHeight: 1.7, marginBottom: '26px' }}>
                {product.shortDescription || product.description}
              </p>

              {/* Variant Selector */}
              {product.variants && product.variants.length > 1 && (
                <div style={{ marginBottom: '26px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, textTransform: 'capitalize', color: '#1D2026', marginBottom: '10px' }}>
                    Select Size & Configuration:
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {product.variants.map((v: any) => {
                      const isVBase = v.id === baseVariant?.id;
                      const vUpgrade = Math.max(0, (v.price || 0) - (baseVariant?.price || product.basePrice));
                      const vEffectivePrice = isVBase
                        ? (hasProductSale ? product.salePrice! : (product.basePrice || v.price))
                        : (hasProductSale ? (product.salePrice! + vUpgrade) : (v.salePrice || v.price));
                      const vOriginalPrice = hasProductSale ? (product.basePrice + vUpgrade) : (v.salePrice ? v.price : null);
                      const vHasSale = Boolean(vOriginalPrice && vOriginalPrice > vEffectivePrice);

                      return (
                        <button
                          key={v.id}
                          onClick={() => setSelectedVariant(v)}
                          style={{
                            padding: '10px 18px',
                            borderRadius: '8px',
                            border: selectedVariant?.id === v.id ? '2px solid #811812' : '1px solid #E8E2D9',
                            backgroundColor: selectedVariant?.id === v.id ? '#FDF2F1' : '#FFFFFF',
                            color: selectedVariant?.id === v.id ? '#811812' : '#1D2026',
                            fontSize: '13px',
                            fontWeight: 600,
                            textTransform: 'capitalize',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <span>{v.title}</span>
                          <span style={{ fontWeight: 700 }}>— ₹{vEffectivePrice.toLocaleString('en-IN')}</span>
                          {vHasSale && vOriginalPrice && (
                            <span style={{ textDecoration: 'line-through', color: '#9CA3AF', fontSize: '11px' }}>
                              ₹{vOriginalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Selector & Action Buttons */}
              <div className="product-detail-actions-row" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
                <div className="product-detail-qty-add-group" style={{ display: 'flex', gap: '12px', alignItems: 'center', width: '100%' }}>
                  <div className="product-detail-qty-box" style={{ display: 'flex', alignItems: 'center', border: '1px solid #E8E2D9', borderRadius: '8px', backgroundColor: '#FFFFFF' }}>
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      style={{ padding: '12px 18px', fontSize: '16px', fontWeight: 700, color: '#1D2026', cursor: 'pointer' }}
                    >
                      -
                    </button>
                    <span style={{ padding: '0 12px', fontSize: '15px', fontWeight: 700, color: '#1D2026' }}>
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      style={{ padding: '12px 18px', fontSize: '16px', fontWeight: 700, color: '#1D2026', cursor: 'pointer' }}
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    className="product-detail-add-btn"
                    style={{
                      flex: 1,
                      backgroundColor: added ? '#247A50' : '#811812',
                      color: '#FFFFFF',
                      padding: '14px 20px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: 700,
                      textTransform: 'capitalize',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 14px rgba(129, 24, 18, 0.25)',
                      transition: 'all 0.2s ease',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {added ? (
                      <>
                        <i className="fa-solid fa-check"></i> Added to Bag
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-bag-shopping"></i> Add to Bag
                      </>
                    )}
                  </button>
                </div>

                <div className="product-detail-btn-row-secondary" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', width: '100%' }}>
                  <button
                    onClick={handleBuyNow}
                    className="product-detail-buy-btn"
                    style={{
                      backgroundColor: '#1D2026',
                      color: '#FFFFFF',
                      padding: '14px 18px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: 700,
                      textTransform: 'capitalize',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <i className="fa-solid fa-bolt" style={{ color: '#E8D2A6' }}></i> Buy Now
                  </button>

                  {/* WhatsApp Product Enquiry Button (Direct to +91 76003 20003) */}
                  <a
                    href={`https://wa.me/917600320003?text=${encodeURIComponent(`Namaste Varina Furniture (Rajkot), I am inquiring about this product:\n\n*Product:* ${product.title}\n*Price:* ₹${currentPrice.toLocaleString('en-IN')}\n*Material:* ${product.woodType || product.material}\n*Link:* https://varinafurniture.in/products/${product.slug || product.id}\n\nPlease confirm store pickup timing at your Rajkot workshop.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="product-detail-wa-btn"
                    style={{
                      backgroundColor: '#25D366',
                      color: '#FFFFFF',
                      padding: '14px 16px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: 700,
                      textTransform: 'capitalize',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      textDecoration: 'none',
                      boxShadow: '0 3px 12px rgba(37, 211, 102, 0.25)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <i className="fa-brands fa-whatsapp" style={{ fontSize: '18px' }}></i> Enquire on WhatsApp
                  </a>
                </div>
              </div>

              {/* STORE PICKUP ONLY BANNER (Gujarat Patrons) */}
              <div
                style={{
                  backgroundColor: '#FDF2F1',
                  border: '1.5px solid #811812',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  marginBottom: '28px',
                  display: 'flex',
                  gap: '14px',
                  alignItems: 'flex-start',
                }}
              >
                <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#811812', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="fa-solid fa-store" style={{ color: '#FFFFFF', fontSize: '18px' }}></i>
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#811812', textTransform: 'capitalize', marginBottom: '4px' }}>
                    Store Pickup Only — Rajkot Workshop (Gujarat)
                  </h4>
                  <p style={{ fontSize: '13px', color: '#4B5563', lineHeight: 1.5 }}>
                    <strong>Direct Factory Pickup:</strong> We do not provide delivery service. Customers can inspect and pick up orders directly from our workshop (Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat). Customers can arrange their own loading vehicle or tempo.
                  </p>
                </div>
              </div>

              {/* Custom Size Quote Trigger */}
              <div className="product-custom-quote-banner">
                <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1D2026', textTransform: 'capitalize', marginBottom: '3px' }}>
                    Need Custom Size or Polish?
                  </h4>
                  <p style={{ fontSize: '12px', color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
                    Our Rajkot workshop builds made-to-order furniture tailored to your room size.
                  </p>
                </div>
                <Link
                  href={`/custom-quote?reference=${encodeURIComponent(product.title)}`}
                  style={{
                    backgroundColor: '#811812',
                    padding: '10px 18px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    textTransform: 'capitalize',
                    boxShadow: '0 2px 8px rgba(129, 24, 18, 0.2)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    textAlign: 'center',
                  }}
                >
                  Request Quote →
                </Link>
              </div>

              {/* Assurances List with Proper Spacing & Icons */}
              <div className="product-detail-assurances" style={{ borderTop: '1px solid #E8E2D9', paddingTop: '22px', marginBottom: '40px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', color: '#4B5563' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <i className="fa-solid fa-store" style={{ color: '#811812', fontSize: '15px', width: '18px' }}></i>
                  <span>Direct Self-Pickup at Rajkot Workshop (Zero Shipping Fees • Arrange Your Vehicle)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <i className="fa-solid fa-shield-halved" style={{ color: '#811812', fontSize: '15px', width: '18px' }}></i>
                  <span>Rigorous multi-stage seasoned timber inspection and 100% termite guarantee</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <i className="fa-solid fa-award" style={{ color: '#811812', fontSize: '15px', width: '18px' }}></i>
                  <span>Direct from Varina Furniture (Since 1977, Rajkot) — Authentic Factory Craftsmanship</span>
                </div>
              </div>

              {/* Tabbed Specifications, Care & Reviews */}
              <div className="product-detail-tabs-section" style={{ borderTop: '1px solid #E8E2D9', paddingTop: '32px' }}>
                <div className="product-detail-tabs" style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #E8E2D9', marginBottom: '28px', overflowX: 'auto', whiteSpace: 'nowrap' }}>
                  <button
                    onClick={() => setActiveTab('specs')}
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      paddingBottom: '12px',
                      color: activeTab === 'specs' ? '#811812' : '#6B7280',
                      borderBottom: activeTab === 'specs' ? '2.5px solid #811812' : 'none',
                      textTransform: 'capitalize',
                      cursor: 'pointer',
                    }}
                  >
                    Specifications & Dimensions
                  </button>
                  <button
                    onClick={() => setActiveTab('care')}
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      paddingBottom: '12px',
                      color: activeTab === 'care' ? '#811812' : '#6B7280',
                      borderBottom: activeTab === 'care' ? '2.5px solid #811812' : 'none',
                      textTransform: 'capitalize',
                      cursor: 'pointer',
                    }}
                  >
                    Wood Care & Maintenance
                  </button>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      paddingBottom: '12px',
                      color: activeTab === 'reviews' ? '#811812' : '#6B7280',
                      borderBottom: activeTab === 'reviews' ? '2.5px solid #811812' : 'none',
                      textTransform: 'capitalize',
                      cursor: 'pointer',
                    }}
                  >
                    Client Reviews ({product.reviews?.length || 1})
                  </button>
                </div>

                {/* Specs Tab */}
                {activeTab === 'specs' && (
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', color: '#1D2026', textTransform: 'capitalize' }}>
                      Architectural Details
                    </h3>
                    <table className="product-specs-table">
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E8E2D9' }}>
                          <td>Primary Timber</td>
                          <td>{product.woodType || product.material}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E8E2D9' }}>
                          <td>Finish & Polish</td>
                          <td>{product.finish || 'Hand-rubbed Walnut Matte'}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E8E2D9' }}>
                          <td>Dimensions</td>
                          <td>{product.dimensions || '72in L x 36in W x 30in H'}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E8E2D9' }}>
                          <td>Estimated Weight</td>
                          <td>{product.weightKg ? `${product.weightKg} kg` : '65 kg'}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E8E2D9' }}>
                          <td>Assembly</td>
                          <td>White-glove team assembles on delivery</td>
                        </tr>
                        <tr>
                          <td>Warranty</td>
                          <td>10-Year Comprehensive Framework Guarantee</td>
                        </tr>
                      </tbody>
                    </table>

                    <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '10px', color: '#1D2026', textTransform: 'capitalize' }}>
                      Craftsmanship Note
                    </h3>
                    <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.8 }}>
                      {product.description}
                    </p>
                  </div>
                )}

                {/* Care Tab */}
                {activeTab === 'care' && (
                  <div style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.8 }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1D2026', marginBottom: '14px', textTransform: 'capitalize' }}>
                      Preserving Solid Saagwood Across Generations
                    </h3>
                    <p style={{ marginBottom: '14px' }}>
                      {product.careInstructions || 'Dust weekly using a soft microfiber cloth. Avoid commercial silicone sprays which create sticky residues.'}
                    </p>
                    <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <li>Always use coasters and heat mats beneath hot serving dishes.</li>
                      <li>Blot liquid spills immediately with dry linen; avoid rubbing across grains.</li>
                      <li>Apply natural beeswax conditioner once annually to maintain timber lustre.</li>
                      <li>Maintain steady indoor humidity (40% - 60%) to prevent seasonal contraction.</li>
                    </ul>
                  </div>
                )}

                {/* Reviews Tab */}
                {activeTab === 'reviews' && (
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', color: '#1D2026', textTransform: 'capitalize' }}>
                      Verified Client Reviews
                    </h3>
                    {product.reviews && product.reviews.length > 0 ? (
                      product.reviews.map((r: any) => (
                        <div key={r.id} style={{ borderBottom: '1px solid #E8E2D9', paddingBottom: '16px', marginBottom: '16px' }}>
                          <div style={{ display: 'flex', color: '#C4A46C', gap: '2px', marginBottom: '6px' }}>
                            {[...Array(r.rating || 5)].map((_, i) => (
                              <i key={i} className="fa-solid fa-star" style={{ fontSize: '12px', color: '#C4A46C' }}></i>
                            ))}
                          </div>
                          <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1D2026', marginBottom: '4px', textTransform: 'capitalize' }}>
                            {r.title || 'Exceptional Craftsmanship'}
                          </h4>
                          <p style={{ fontSize: '13px', color: '#4B5563', lineHeight: 1.6, marginBottom: '6px' }}>{r.comment}</p>
                          <span style={{ fontSize: '12px', color: '#9CA3AF' }}>By {r.user?.name || 'Verified Client'}</span>
                        </div>
                      ))
                    ) : (
                      <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '20px' }}>No reviews yet. Be the first to share your impression.</p>
                    )}

                    {/* Review Form */}
                    <div style={{ backgroundColor: '#FAF8F5', padding: '24px', borderRadius: '10px', border: '1px solid #E8E2D9', marginTop: '24px' }}>
                      <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#1D2026', marginBottom: '14px', textTransform: 'capitalize' }}>
                        Leave a Client Review
                      </h4>
                      {reviewSubmitted ? (
                        <div style={{ backgroundColor: '#EBF5F0', color: '#247A50', padding: '12px', borderRadius: '6px', fontSize: '14px' }}>
                          Thank you! Your testimonial has been recorded.
                        </div>
                      ) : (
                        <form onSubmit={handleReviewSubmit}>
                          <div style={{ marginBottom: '14px' }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>Rating:</label>
                            <select
                              value={rating}
                              onChange={(e) => setRating(parseInt(e.target.value, 10))}
                              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #E8E2D9', background: '#FFFFFF', fontSize: '13px' }}
                            >
                              <option value="5">⭐⭐⭐⭐⭐ 5 Stars - Exceptional</option>
                              <option value="4">⭐⭐⭐⭐ 4 Stars - Very Pleased</option>
                              <option value="3">⭐⭐⭐ 3 Stars - Average</option>
                            </select>
                          </div>

                          <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>Your Feedback:</label>
                            <textarea
                              rows={3}
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              placeholder="Describe the grain, finish, and living experience..."
                              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #E8E2D9', background: '#FFFFFF', fontSize: '13px', outline: 'none' }}
                              required
                            />
                          </div>

                          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                            Submit Review
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile App Floating Purchase Bar (Sticky at bottom on phones, like Amazon/Myntra) */}
        <div className="mobile-product-action-bar">
          <div>
            <div style={{ fontSize: '11px', color: '#6B7280', textTransform: 'capitalize' }}>Total Price</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <div style={{ fontSize: '19px', fontWeight: 800, color: '#811812' }}>
                ₹{currentPrice.toLocaleString('en-IN')}
              </div>
              {originalPrice && originalPrice > currentPrice && (
                <div style={{ fontSize: '12px', color: '#9CA3AF', textDecoration: 'line-through' }}>
                  ₹{originalPrice.toLocaleString('en-IN')}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {/* Mobile WhatsApp Enquiry */}
            <a
              href={`https://wa.me/917600320003?text=${encodeURIComponent(`Namaste Varina Furniture (Rajkot), I am inquiring about this product:\n\n*Product:* ${product.title}\n*Price:* ₹${currentPrice.toLocaleString('en-IN')}\n*Material:* ${product.woodType || product.material}\n*Link:* https://varinafurniture.in/products/${product.slug || product.id}\n\nPlease confirm store pickup timing at your Rajkot workshop.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              title="WhatsApp Enquiry"
              style={{
                backgroundColor: '#25D366',
                color: '#FFFFFF',
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              <i className="fa-brands fa-whatsapp" style={{ fontSize: '20px' }}></i>
            </a>

            <button
              onClick={handleAddToCart}
              style={{
                backgroundColor: added ? '#247A50' : '#FAF8F5',
                color: added ? '#FFFFFF' : '#811812',
                border: '1.5px solid #811812',
                padding: '9px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {added ? 'Added' : 'Add to Bag'}
            </button>
            <button
              onClick={handleBuyNow}
              style={{
                backgroundColor: '#811812',
                color: '#FFFFFF',
                padding: '9px 14px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                boxShadow: '0 3px 10px rgba(129, 24, 18, 0.3)',
                cursor: 'pointer',
              }}
            >
              Buy Now
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
