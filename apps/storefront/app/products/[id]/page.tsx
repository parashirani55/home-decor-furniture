'use client';
import { API_BASE } from '../../config';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import {
  enquireOnWhatsAppWeb,
  buildProductEnquiryMessage,
  ADMIN_WHATSAPP_NUMBER,
} from '../../utils/whatsappEnquiry';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const id = rawId ? decodeURIComponent(rawId).trim() : '';

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [isEnquiring, setIsEnquiring] = useState(false);
  const [activeTab, setActiveTab] = useState<'specs' | 'care' | 'reviews'>('specs');

  // Interactive Zoom In / Zoom Out and Pan State
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [isHoveringImage, setIsHoveringImage] = useState<boolean>(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Scroll to top on navigation to product
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [id]);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    let isCancelled = false;

    async function fetchProduct() {
      try {
        setLoading(true);
        // Try local rewritten API endpoint first
        let res = await fetch(`/api/v1/products/${encodeURIComponent(id)}?_t=${Date.now()}`);
        if (!res.ok) {
          // Fallback to explicit API_BASE
          res = await fetch(`${API_BASE}/api/v1/products/${encodeURIComponent(id)}?_t=${Date.now()}`);
        }
        if (!res.ok && id.startsWith('home-decor-')) {
          const legacyId = id.replace(/^home-decor-/, 'varina-');
          res = await fetch(`/api/v1/products/${encodeURIComponent(legacyId)}?_t=${Date.now()}`);
        }
        if (!res.ok && id.startsWith('varina-')) {
          const modernId = id.replace(/^varina-/, 'home-decor-');
          res = await fetch(`/api/v1/products/${encodeURIComponent(modernId)}?_t=${Date.now()}`);
        }

        if (!res.ok) throw new Error('Not found');
        const json = await res.json();
        const p = json.data;
        if (!isCancelled && p) {
          setProduct(p);
          const firstImg = p.images?.[0]?.url || (typeof p.images?.[0] === 'string' ? p.images[0] : '') || p.image || '';
          setSelectedImage(firstImg);
          if (p.variants && p.variants.length > 0) {
            setSelectedVariant(p.variants[0]);
          }
        }
      } catch (e) {
        console.error('Error fetching product:', e);
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchProduct();
    return () => { isCancelled = true; };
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

    const stored = localStorage.getItem('hdf_cart');
    const cart = stored ? JSON.parse(stored) : [];
    const existingIndex = cart.findIndex((it: any) => it.id === product.id && it.variantId === itemToAdd.variantId);
    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push(itemToAdd);
    }
    localStorage.setItem('hdf_cart', JSON.stringify(cart));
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
      const token = localStorage.getItem('hdf_token');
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
            <i className="fa-solid fa-circle-notch fa-spin" style={{ color: '#173F35', fontSize: '32px' }}></i>
            <p style={{ color: '#173F35', fontStyle: 'italic', fontSize: '15px' }}>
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

  const handleWhatsAppEnquiry = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product || isEnquiring) return;
    setIsEnquiring(true);
    try {
      await enquireOnWhatsAppWeb({
        product,
        selectedVariant,
        currentPrice,
        selectedImage,
      });
    } catch (err) {
      console.error('[Product Detail] WhatsApp enquiry error:', err);
    } finally {
      setIsEnquiring(false);
    }
  };

  const enquiryFallbackMessage = product
    ? buildProductEnquiryMessage({
      title: product.title,
      id: product.id,
      sku: product.sku,
      price: currentPrice,
      category: product.category?.name || product.category,
      variant: selectedVariant?.title,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
    })
    : '';

  const rawImages: string[] = (product.images && product.images.length > 0)
    ? product.images.map((img: any) => typeof img === 'string' ? img : img?.url)
    : [product.image];
  const imageList = rawImages.filter(Boolean);

  const currentImgIndex = Math.max(0, imageList.indexOf(selectedImage));
  const handlePrevImage = () => {
    if (imageList.length <= 1) return;
    const nextIdx = (currentImgIndex - 1 + imageList.length) % imageList.length;
    setSelectedImage(imageList[nextIdx]);
    setZoomLevel(1);
    setZoomOrigin({ x: 50, y: 50 });
  };
  const handleNextImage = () => {
    if (imageList.length <= 1) return;
    const nextIdx = (currentImgIndex + 1) % imageList.length;
    setSelectedImage(imageList[nextIdx]);
    setZoomLevel(1);
    setZoomOrigin({ x: 50, y: 50 });
  };

  const handleZoomIn = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setZoomLevel((prev) => Math.min(3, +(prev + 0.5).toFixed(1)));
  };

  const handleZoomOut = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setZoomLevel((prev) => {
      const next = Math.max(1, +(prev - 0.5).toFixed(1));
      if (next === 1) setZoomOrigin({ x: 50, y: 50 });
      return next;
    });
  };

  const handleResetZoom = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setZoomLevel(1);
    setZoomOrigin({ x: 50, y: 50 });
  };

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current || zoomLevel <= 1) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
    setZoomLevel((prev) => (prev > 1 ? 1 : 2));
  };

  const renderTabsSection = () => (
    <div className="product-detail-tabs-section" style={{ borderTop: '1px solid #E8E2D9', paddingTop: '20px' }}>
      <div className="product-detail-tabs" style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #E8E2D9', marginBottom: '16px', overflowX: 'auto', whiteSpace: 'nowrap' }}>
        <button
          type="button"
          onClick={() => setActiveTab('specs')}
          style={{
            fontSize: '15px',
            fontWeight: 700,
            paddingBottom: '12px',
            color: activeTab === 'specs' ? '#173F35' : '#6B7280',
            borderBottom: activeTab === 'specs' ? '2.5px solid #173F35' : 'none',
            textTransform: 'capitalize',
            cursor: 'pointer',
            background: 'none',
            borderTop: 'none',
            borderLeft: 'none',
            borderRight: 'none',
          }}
        >
          Specifications & Dimensions
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('care')}
          style={{
            fontSize: '15px',
            fontWeight: 700,
            paddingBottom: '12px',
            color: activeTab === 'care' ? '#173F35' : '#6B7280',
            borderBottom: activeTab === 'care' ? '2.5px solid #173F35' : 'none',
            textTransform: 'capitalize',
            cursor: 'pointer',
            background: 'none',
            borderTop: 'none',
            borderLeft: 'none',
            borderRight: 'none',
          }}
        >
          Wood Care & Maintenance
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          style={{
            fontSize: '15px',
            fontWeight: 700,
            paddingBottom: '12px',
            color: activeTab === 'reviews' ? '#173F35' : '#6B7280',
            borderBottom: activeTab === 'reviews' ? '2.5px solid #173F35' : 'none',
            textTransform: 'capitalize',
            cursor: 'pointer',
            background: 'none',
            borderTop: 'none',
            borderLeft: 'none',
            borderRight: 'none',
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
                <td>Store Pickup & Loading</td>
                <td>{product.assemblyNotes || 'Assisted vehicle loading & inspection at Rajkot workshop (No Delivery)'}</td>
              </tr>
              <tr>
                <td>Warranty</td>
                <td>{product.warrantyYears ? `${product.warrantyYears}-Year Comprehensive Framework Guarantee` : '10-Year Comprehensive Framework Guarantee'}</td>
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
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main className="product-page-main" style={{ flex: 1, padding: '18px 0 20px' }}>
        <div className="container">
          {/* Breadcrumb - Normal font, text capitalize */}
          <div className="product-breadcrumb" style={{ fontSize: '13px', color: '#6B7280', marginBottom: '16px', textTransform: 'capitalize' }}>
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
              marginBottom: '20px',
            }}
          >
            {/* COLUMN 1: PRODUCT GALLERY (Left on Desktop, Top on Mobile) */}
            <div
              className="product-detail-gallery"
              style={{
                position: 'relative',
                width: '100%',
              }}
            >
              {/* Main Image Box with Interactive Zoom Controls */}
              <div
                ref={imageContainerRef}
                className="product-detail-main-img-box"
                onClick={handleImageClick}
                onMouseMove={handleImageMouseMove}
                onMouseEnter={() => setIsHoveringImage(true)}
                onMouseLeave={() => {
                  setIsHoveringImage(false);
                  if (zoomLevel === 1) setZoomOrigin({ x: 50, y: 50 });
                }}
                style={{
                  width: '100%',
                  height: '500px',
                  backgroundColor: '#FAF8F5',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  marginBottom: '16px',
                  position: 'relative',
                  border: '1px solid #E8E2D9',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: zoomLevel > 1 ? 'zoom-out' : 'zoom-in',
                }}
              >
                <img
                  src={selectedImage || '/images/furniture-placeholder.jpg'}
                  alt={product.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    padding: zoomLevel > 1 ? '0px' : '16px',
                    backgroundColor: '#FFFFFF',
                    transform: `scale(${zoomLevel})`,
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    transition: isHoveringImage && zoomLevel > 1 ? 'transform 0.15s ease' : 'transform 0.25s ease, transform-origin 0.2s ease',
                    willChange: 'transform',
                    userSelect: 'none',
                    pointerEvents: 'none',
                  }}
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    if (!target.dataset.fallback && selectedImage && selectedImage.startsWith('/uploads/')) {
                      target.dataset.fallback = 'true';
                      target.src = `http://localhost:5000${selectedImage}`;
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
                      backgroundColor: '#173F35',
                      color: '#FFFFFF',
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '5px 12px',
                      borderRadius: '6px',
                      boxShadow: '0 2px 6px rgba(23, 63, 53, 0.3)',
                      textTransform: 'capitalize',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      zIndex: 3,
                      pointerEvents: 'none',
                    }}
                  >
                    <i className="fa-solid fa-tag" style={{ color: '#E8D2A6' }}></i> Special Offer • Save ₹{(originalPrice - currentPrice).toLocaleString('en-IN')}
                  </span>
                )}

                {/* Floating Zoom Hint Badge (Top Right) */}
                <div
                  style={{
                    position: 'absolute',
                    top: '14px',
                    right: '14px',
                    backgroundColor: 'rgba(16, 45, 39, 0.88)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid rgba(196, 154, 87, 0.35)',
                    color: '#FAF8F5',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 10px',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    zIndex: 3,
                    pointerEvents: 'none',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                  }}
                >
                  <i className="fa-solid fa-magnifying-glass-plus" style={{ color: '#E8D2A6' }}></i>
                  <span>{zoomLevel > 1 ? `Zoomed ${Math.round(zoomLevel * 100)}% • Pan to inspect` : 'Click image to Zoom'}</span>
                </div>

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
                        zIndex: 4,
                        transition: 'transform 0.15s ease',
                      }}
                      title="Previous Photo"
                    >
                      <i className="fa-solid fa-chevron-left" style={{ color: '#173F35', fontSize: '13px' }}></i>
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
                        zIndex: 4,
                        transition: 'transform 0.15s ease',
                      }}
                      title="Next Photo"
                    >
                      <i className="fa-solid fa-chevron-right" style={{ color: '#173F35', fontSize: '13px' }}></i>
                    </button>

                    <div
                      style={{
                        position: 'absolute',
                        bottom: '14px',
                        right: '14px',
                        backgroundColor: 'rgba(16, 45, 39, 0.85)',
                        backdropFilter: 'blur(6px)',
                        color: '#FAF8F5',
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        zIndex: 3,
                        border: '1px solid rgba(196, 154, 87, 0.3)',
                      }}
                    >
                      <i className="fa-regular fa-image" style={{ color: '#E8D2A6' }}></i>
                      <span>{currentImgIndex + 1} / {imageList.length}</span>
                    </div>
                  </>
                )}

                {/* Floating Glass Zoom Controls Bar */}
                <div
                  className="zoom-controls-bar"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={handleZoomOut}
                    disabled={zoomLevel <= 1}
                    className="zoom-btn"
                    title="Zoom Out (-)"
                  >
                    <i className="fa-solid fa-minus"></i>
                  </button>
                  <span className="zoom-level-badge">
                    {Math.round(zoomLevel * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={handleZoomIn}
                    disabled={zoomLevel >= 3}
                    className="zoom-btn"
                    title="Zoom In (+)"
                  >
                    <i className="fa-solid fa-plus"></i>
                  </button>
                  {zoomLevel > 1 && (
                    <button
                      type="button"
                      onClick={handleResetZoom}
                      className="zoom-reset-btn"
                      title="Reset Zoom"
                    >
                      <i className="fa-solid fa-arrows-rotate"></i> Reset
                    </button>
                  )}
                </div>
              </div>

              {/* Thumbnails below image */}
              {imageList.length > 1 && (
                <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '8px' }}>
                  {imageList.map((img: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedImage(img);
                        setZoomLevel(1);
                        setZoomOrigin({ x: 50, y: 50 });
                      }}
                      style={{
                        width: '74px',
                        height: '74px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: selectedImage === img ? '2px solid #173F35' : '1px solid #E8E2D9',
                        padding: 0,
                        backgroundColor: '#FAF8F5',
                        flexShrink: 0,
                        boxShadow: selectedImage === img ? '0 2px 8px rgba(23, 63, 53, 0.2)' : 'none',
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
                            target.src = `http://localhost:5000${img}`;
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
              <div className="product-detail-badges-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    backgroundColor: '#EAF2EE',
                    color: '#173F35',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(23, 63, 53, 0.2)',
                    textTransform: 'capitalize',
                  }}
                >
                  {product.woodType || product.material || 'Solid Saagwood'}
                </span>
                <span style={{ fontSize: '12px', color: '#173F35', fontWeight: 600 }}>
                  • Handcrafted in Rajkot, Gujarat (Since 1977)
                </span>
              </div>

              {/* Product Title - Text Capitalize */}
              <h1
                className="product-detail-title"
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
              <div className="product-detail-rating-row" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', color: '#C4A46C', gap: '2px' }}>
                  {[...Array(5)].map((_, i) => (
                    <i key={i} className="fa-solid fa-star" style={{ fontSize: '14px', color: '#C4A46C' }}></i>
                  ))}
                </div>
                <span style={{ fontSize: '13px', color: '#6B7280', fontWeight: 600 }}>
                  ({product.reviews?.length || 1} verified client reviews)
                </span>
              </div>

              {/* Price Banner with Signature #173F35 */}
              <div className="product-detail-price-banner" style={{ display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #E8E2D9', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#173F35' }}>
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
                      backgroundColor: '#EAF2EE',
                      color: '#173F35',
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      border: '1px solid rgba(23, 63, 53, 0.2)',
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
                <div style={{ marginBottom: '24px' }} className="product-variants-container">
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, textTransform: 'capitalize', color: '#1D2026', marginBottom: '10px' }}>
                    Select Size & Configuration:
                  </label>
                  <div className="product-variants-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                    {product.variants.map((v: any) => {
                      const isVBase = v.id === baseVariant?.id;
                      const vUpgrade = Math.max(0, (v.price || 0) - (baseVariant?.price || product.basePrice));
                      const vEffectivePrice = isVBase
                        ? (hasProductSale ? product.salePrice! : (product.basePrice || v.price))
                        : (hasProductSale ? (product.salePrice! + vUpgrade) : (v.salePrice || v.price));
                      const vOriginalPrice = hasProductSale ? (product.basePrice + vUpgrade) : (v.salePrice ? v.price : null);
                      const vHasSale = Boolean(vOriginalPrice && vOriginalPrice > vEffectivePrice);
                      const isSelected = selectedVariant?.id === v.id;

                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariant(v)}
                          className={`product-variant-btn ${isSelected ? 'active' : ''}`}
                          style={{
                            width: '100%',
                            padding: '11px 16px',
                            borderRadius: '8px',
                            border: isSelected ? '2px solid #173F35' : '1px solid #E8E2D9',
                            backgroundColor: isSelected ? '#EAF2EE' : '#FFFFFF',
                            color: isSelected ? '#173F35' : '#1D2026',
                            fontSize: '13px',
                            fontWeight: 600,
                            textTransform: 'capitalize',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            textAlign: 'left',
                          }}
                        >
                          <span
                            className="variant-title"
                            style={{
                              flex: 1,
                              minWidth: 0,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              fontWeight: isSelected ? 700 : 600,
                            }}
                          >
                            {v.title}
                          </span>
                          <span
                            className="variant-price-group"
                            style={{
                              display: 'flex',
                              alignItems: 'baseline',
                              gap: '6px',
                              flexShrink: 0,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <span style={{ fontWeight: 800, color: '#173F35', fontSize: '13.5px' }}>
                              ₹{vEffectivePrice.toLocaleString('en-IN')}
                            </span>
                            {vHasSale && vOriginalPrice && (
                              <span style={{ textDecoration: 'line-through', color: '#9CA3AF', fontSize: '11px' }}>
                                ₹{vOriginalPrice.toLocaleString('en-IN')}
                              </span>
                            )}
                          </span>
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
                      backgroundColor: added ? '#247A50' : '#173F35',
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
                      boxShadow: '0 4px 14px rgba(23, 63, 53, 0.25)',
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
                    href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(enquiryFallbackMessage)}`}
                    onClick={handleWhatsAppEnquiry}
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
                      cursor: isEnquiring ? 'wait' : 'pointer',
                      opacity: isEnquiring ? 0.8 : 1,
                    }}
                  >
                    {isEnquiring ? (
                      <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '18px' }}></i>
                    ) : (
                      <i className="fa-brands fa-whatsapp" style={{ fontSize: '18px' }}></i>
                    )}
                    <span>Enquire on WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* STORE PICKUP & WORKSHOP INSPECTION BANNER (Humanized) */}
              <div
                className="product-workshop-box"
                style={{
                  backgroundColor: '#EAF2EE',
                  border: '1.5px solid #173F35',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  marginBottom: '22px',
                  display: 'flex',
                  gap: '14px',
                  alignItems: 'flex-start',
                }}
              >
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#173F35', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 3px 10px rgba(23, 63, 53, 0.25)' }}>
                  <i className="fa-solid fa-handshake" style={{ color: '#E8D2A6', fontSize: '17px' }}></i>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#173F35', textTransform: 'capitalize', marginBottom: '5px' }}>
                    Inspect in Person & Direct Workshop Handover (Rajkot)
                  </h4>
                  <p style={{ fontSize: '12.5px', color: '#374151', lineHeight: 1.55, margin: 0, wordBreak: 'normal', overflowWrap: 'break-word' }}>
                    <strong>Touch, test & verify before you take it home:</strong> We welcome you to visit our Rajkot workshop (Opp. Shiv Krupa Weigh Bridge, Bapu Nagar) to inspect the solid timber, polish, and comfort with your own hands. You can bring your own vehicle or tempo, and our team will be delighted to help you load it safely.
                  </p>
                </div>
              </div>

              {/* Custom Size Quote Trigger */}
              <div className="product-custom-quote-banner">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#1D2026', textTransform: 'capitalize', marginBottom: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Need Custom Size or Polish?
                  </h4>
                  <p style={{ fontSize: '11.5px', color: '#6B7280', margin: 0, lineHeight: 1.4 }}>
                    Our Rajkot workshop builds made-to-order furniture tailored to your room size.
                  </p>
                </div>
                <Link
                  href={`/custom-quote?reference=${encodeURIComponent(product.title)}`}
                  style={{
                    backgroundColor: '#173F35',
                    padding: '8px 14px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    textTransform: 'capitalize',
                    boxShadow: '0 2px 8px rgba(23, 63, 53, 0.2)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    textAlign: 'center',
                  }}
                >
                  Request Quote →
                </Link>
              </div>

              {/* Humanized Security, Quality & Trust Checks - Single-Line Clean App View */}
              <div className="product-detail-assurances" style={{ borderTop: '1px solid #E8E2D9', paddingTop: '16px', marginBottom: '28px', display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '12.5px', color: '#374151' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <i className="fa-solid fa-shield-halved" style={{ color: '#173F35', fontSize: '15px', width: '18px', flexShrink: 0 }}></i>
                  <span style={{ fontSize: '12px' }}><strong>Quality Checked:</strong> 100% Solid Seasoned Saagwood</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <i className="fa-solid fa-award" style={{ color: '#173F35', fontSize: '15px', width: '18px', flexShrink: 0 }}></i>
                  <span style={{ fontSize: '12px' }}><strong>10-Year Guarantee:</strong> Lifetime Termite & Framework Warranty</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <i className="fa-solid fa-lock" style={{ color: '#173F35', fontSize: '15px', width: '18px', flexShrink: 0 }}></i>
                  <span style={{ fontSize: '12px' }}><strong>Safe Checkout:</strong> Direct Workshop Pricing • Zero Extra Tax</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <i className="fa-solid fa-store" style={{ color: '#173F35', fontSize: '15px', width: '18px', flexShrink: 0 }}></i>
                  <span style={{ fontSize: '12px' }}><strong>Rajkot Workshop Direct:</strong> In-Person Handover Since 1977</span>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width Architectural Tabs Section (Specifications, Dimensions, Wood Care, Reviews) */}
          <div className="product-detail-full-tabs">
            {renderTabsSection()}
          </div>
        </div>

        {/* Mobile App Floating Purchase Bar (Sticky at bottom on phones, like Amazon/Myntra) */}
        <div className="mobile-product-action-bar">
          <div>
            <div style={{ fontSize: '11px', color: '#6B7280', textTransform: 'capitalize' }}>Total Price</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <div style={{ fontSize: '19px', fontWeight: 800, color: '#173F35' }}>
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
              href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(enquiryFallbackMessage)}`}
              onClick={handleWhatsAppEnquiry}
              target="_blank"
              rel="noopener noreferrer"
              title="Enquire on WhatsApp"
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
                cursor: isEnquiring ? 'wait' : 'pointer',
                opacity: isEnquiring ? 0.8 : 1,
              }}
            >
              {isEnquiring ? (
                <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '18px' }}></i>
              ) : (
                <i className="fa-brands fa-whatsapp" style={{ fontSize: '20px' }}></i>
              )}
            </a>

            <button
              onClick={handleAddToCart}
              style={{
                backgroundColor: added ? '#247A50' : '#FAF8F5',
                color: added ? '#FFFFFF' : '#173F35',
                border: '1.5px solid #173F35',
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
                backgroundColor: '#173F35',
                color: '#FFFFFF',
                padding: '9px 14px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                boxShadow: '0 3px 10px rgba(23, 63, 53, 0.3)',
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
