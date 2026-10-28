import { API_BASE } from './config';
import React from 'react';
import Link from 'next/link';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';

async function getFeaturedProducts() {
  try {
    const res = await fetch(`${API_BASE}/api/v1/products?limit=16`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || [];
  } catch (e) {
    return [];
  }
}

async function getCategories() {
  try {
    const res = await fetch(`${API_BASE}/api/v1/categories`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || [];
  } catch (e) {
    return [];
  }
}

export default async function HomePage() {
  const [products, rawCategories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  // Filter only categories with available products (never show blank!)
  const categories = (rawCategories || []).filter((c: any) => (c.productCount || 0) > 0);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1 }}>
        {/* HERO BANNER */}
        <section
          className="hero-banner"
          style={{
            position: 'relative',
            height: '84vh',
            minHeight: '640px',
            backgroundImage: `linear-gradient(to right, rgba(18, 19, 22, 0.88) 0%, rgba(18, 19, 22, 0.5) 60%, rgba(18, 19, 22, 0.25) 100%), url('/images/hero-banner.jpg')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            color: '#FFFFFF',
          }}
        >
          <div className="container" style={{ width: '100%' }}>
            <div style={{ maxWidth: '720px' }}>
              <div
                className="hero-badge"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: 'rgba(129, 24, 18, 0.35)',
                  border: '1px solid rgba(129, 24, 18, 0.65)',
                  padding: '6px 16px',
                  borderRadius: '30px',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'capitalize',
                  color: '#FFFFFF',
                  marginBottom: '22px',
                  backdropFilter: 'blur(6px)',
                }}
              >
                <i className="fa-solid fa-gem" style={{ color: '#E8D2A6', fontSize: '11px' }}></i>
                <span>Since 1977 — Nearly 5 Decades of Furniture Craftsmanship</span>
              </div>

              <h1
                className="hero-title"
                style={{
                  fontSize: '54px',
                  lineHeight: 1.15,
                  fontWeight: 700,
                  marginBottom: '22px',
                  color: '#FFFFFF',
                  textShadow: '0 2px 14px rgba(0,0,0,0.5)',
                  textTransform: 'capitalize',
                }}
              >
                We Furnish Your Dream (Since 1977)
              </h1>

              <p
                className="hero-subtitle"
                style={{
                  fontSize: '17px',
                  color: '#E6E1D8',
                  lineHeight: 1.7,
                  marginBottom: '38px',
                  fontWeight: 300,
                  maxWidth: '620px',
                }}
              >
                Solid Saagwood and Teak wood dining sets, sofas, swings, and custom furniture. Direct factory price with store pickup from our Rajkot workshop (No Delivery Service).
              </p>

              <div className="hero-cta-group" style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <Link href="/products" className="btn-primary" style={{ padding: '14px 28px', fontSize: '15px' }}>
                  Explore Furniture <i className="fa-solid fa-arrow-right" style={{ fontSize: '12px' }}></i>
                </Link>
                <a
                  href="https://wa.me/917600320003?text=Namaste%20Varina%20Furniture%2C%20I%20have%20an%20enquiry%20regarding%20furniture%20store%20pickup%20in%20Rajkot."
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: '#25D366',
                    color: '#FFFFFF',
                    padding: '14px 22px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '14px',
                    textDecoration: 'none',
                    boxShadow: '0 4px 14px rgba(37, 211, 102, 0.3)',
                  }}
                >
                  <i className="fa-brands fa-whatsapp" style={{ fontSize: '18px' }}></i>
                  <span>WhatsApp Inquiry</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* PROMISE BADGES - GUJARAT CUSTOMERS & STORE PICKUP ONLY */}
        <section className="home-promise-section" style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E8E2D9', padding: '32px 0' }}>
          <div className="container promise-badges-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#FDF2F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="fa-solid fa-shield-halved" style={{ color: '#811812', fontSize: '20px' }}></i>
              </div>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1D2026', textTransform: 'capitalize' }}>100% Genuine Saagwood</h4>
                <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>Authentic seasoned timber with zero filler</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#FDF2F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="fa-solid fa-store" style={{ color: '#811812', fontSize: '20px' }}></i>
              </div>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1D2026', textTransform: 'capitalize' }}>Store Pickup Only</h4>
                <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>Direct workshop pickup in Rajkot (No Delivery)</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#FDF2F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="fa-solid fa-pen-ruler" style={{ color: '#811812', fontSize: '20px' }}></i>
              </div>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1D2026', textTransform: 'capitalize' }}>Custom Dimensions</h4>
                <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>Made-to-order architectural layouts</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#FDF2F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="fa-solid fa-award" style={{ color: '#811812', fontSize: '20px' }}></i>
              </div>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1D2026', textTransform: 'capitalize' }}>10-Year Framework Warranty</h4>
                <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>Artisanal heirloom quality guarantee</p>
              </div>
            </div>
          </div>
        </section>

        {/* SHOP BY CATEGORY - ONLY AVAILABLE CATEGORIES, NEVER BLANK */}
        <section style={{ padding: '80px 0 50px' }} className="categories-section">
          <div className="container">
            <div className="categories-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '36px' }}>
              <div>
                <span style={{ fontSize: '12px', letterSpacing: '0.08em', textTransform: 'capitalize', color: '#811812', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
                  Handcrafted Collections
                </span>
                <h2 className="section-title" style={{ fontSize: '34px', color: '#1D2026', fontWeight: 700, textTransform: 'capitalize' }}>
                  Explore Available Master Categories
                </h2>
              </div>
              <Link href="/products" className="view-all-link" style={{ color: '#811812', fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1.5px solid #811812', paddingBottom: '3px', textTransform: 'capitalize' }}>
                <span>View All 285+ Pieces</span>
                <i className="fa-solid fa-arrow-right" style={{ fontSize: '12px' }}></i>
              </Link>
            </div>

            <div className="categories-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
              {categories.map((cat: any) => {
                const catImg = cat.slug === 'dining-chairs' || (cat.imageUrl && cat.imageUrl.includes('photo-1506439015707'))
                  ? '/images/dining-chairs.jpg'
                  : cat.imageUrl || '/images/furniture-placeholder.jpg';

                return (
                  <Link
                    key={cat.id}
                    href={`/products?category=${cat.slug}`}
                    className="category-card"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: '14px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E8E2D9',
                      overflow: 'hidden',
                      textDecoration: 'none',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
                    }}
                  >
                    {/* Clean Image Container without Dark Overlay */}
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: '220px',
                        backgroundColor: '#F8F5EF',
                        overflow: 'hidden',
                      }}
                    >
                      <img
                        src={catImg}
                        alt={cat.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          padding: '12px',
                          transition: 'transform 0.4s ease',
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          backgroundColor: '#173F35',
                          color: '#FFFFFF',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: '20px',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                        }}
                      >
                        {cat.productCount} Pieces
                      </span>
                    </div>

                    {/* Content Section OUTSIDE Image Container */}
                    <div
                      style={{
                        padding: '18px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '18px',
                          fontWeight: 700,
                          color: '#1D2026',
                          marginBottom: '6px',
                          textTransform: 'capitalize',
                        }}
                      >
                        {cat.name}
                      </h3>
                      <p
                        style={{
                          fontSize: '13px',
                          color: '#6B7280',
                          lineHeight: 1.5,
                          marginBottom: '14px',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          flex: 1,
                        }}
                      >
                        {cat.description || 'Exclusive solid wood heirloom collection.'}
                      </p>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: '#811812',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          marginTop: 'auto',
                        }}
                      >
                        <span>Explore Collection</span>
                        <i className="fa-solid fa-arrow-right" style={{ fontSize: '11px' }}></i>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* BESTSELLER PRODUCTS SECTION */}
        <section className="home-products-section" style={{ padding: '70px 0', backgroundColor: '#FAF8F5', borderTop: '1px solid #E8E2D9' }}>
          <div className="container">
            <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 48px' }}>
              <span style={{ fontSize: '12px', letterSpacing: '0.08em', textTransform: 'capitalize', color: '#811812', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
                Heirloom Masterpieces
              </span>
              <h2 style={{ fontSize: '34px', color: '#1D2026', fontWeight: 700, marginBottom: '14px', textTransform: 'capitalize' }}>
                Featured Handcrafted Creations
              </h2>
              <p style={{ fontSize: '14px', color: '#6B7280', lineHeight: 1.7 }}>
                Each piece is carved from seasoned solid timber, inspected by master artisans in Rajkot, and crafted for generational permanence.
              </p>
            </div>

            <div className="products-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px' }}>
              {products.map((p: any) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '50px' }}>
              <Link href="/products" className="btn-primary" style={{ padding: '14px 32px', fontSize: '15px' }}>
                <span>View Full Catalog ({products.length}+ Pieces)</span>
                <i className="fa-solid fa-arrow-right" style={{ fontSize: '12px' }}></i>
              </Link>
            </div>
          </div>
        </section>

        {/* BESPOKE ATELIER SPOTLIGHT (PREMIUM #811812 GRADIENT PALETTE) */}
        <section
          className="home-bespoke-section"
          style={{
            margin: '70px 0',
            background: 'linear-gradient(135deg, #1C1213 0%, #2A1416 50%, #170E0F 100%)',
            color: '#FFFFFF',
            position: 'relative',
            overflow: 'hidden',
            borderTop: '2px solid rgba(129, 24, 18, 0.5)',
            borderBottom: '2px solid rgba(129, 24, 18, 0.5)',
            boxShadow: '0 20px 60px rgba(129, 24, 18, 0.12)',
          }}
        >
          <div className="container bespoke-container" style={{ padding: '70px 24px' }}>
            <div className="bespoke-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '48px', alignItems: 'center' }}>
              <div>
                <span
                  style={{
                    backgroundColor: '#811812',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'capitalize',
                    fontSize: '11px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '5px 14px',
                    borderRadius: '20px',
                    marginBottom: '16px',
                    boxShadow: '0 2px 8px rgba(129, 24, 18, 0.35)',
                  }}
                >
                  <i className="fa-solid fa-gem" style={{ fontSize: '11px', color: '#E8D2A6' }}></i>
                  <span>Since 1977 — Rajkot Furniture Workshop</span>
                </span>
                <h2 className="bespoke-title" style={{ fontSize: '38px', lineHeight: 1.2, fontWeight: 700, marginBottom: '18px', color: '#FFFFFF', textTransform: 'capitalize' }}>
                  Custom Wooden Furniture Made To Your Requirement
                </h2>
                <p className="bespoke-subtitle" style={{ fontSize: '15px', color: '#DCD4CC', lineHeight: 1.8, marginBottom: '32px' }}>
                  Need furniture with special size or design? Looking for a solid wood dining set, sofa, center table, or royal carved swing (Jhulla)? Our master carpenters make custom wooden furniture according to your dimensions and choice at our Rajkot workshop in Gujarat.
                </p>

                <div className="bespoke-stats" style={{ display: 'flex', gap: '28px', marginBottom: '36px', flexWrap: 'wrap' }}>
                  <div className="bespoke-stat-card" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '14px 20px', borderRadius: '10px', border: '1px solid rgba(129, 24, 18, 0.35)' }}>
                    <div className="bespoke-stat-num" style={{ fontSize: '28px', fontWeight: 800, color: '#FFFFFF' }}>48+ Yrs</div>
                    <div style={{ fontSize: '12px', color: '#BDB4AC', textTransform: 'capitalize', marginTop: '2px' }}>Solid Wood Heritage</div>
                  </div>
                  <div className="bespoke-stat-card" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '14px 20px', borderRadius: '10px', border: '1px solid rgba(129, 24, 18, 0.35)' }}>
                    <div className="bespoke-stat-num" style={{ fontSize: '28px', fontWeight: 800, color: '#FFFFFF' }}>24h</div>
                    <div style={{ fontSize: '12px', color: '#BDB4AC', textTransform: 'capitalize', marginTop: '2px' }}>Quick Quote</div>
                  </div>
                  <div className="bespoke-stat-card" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '14px 20px', borderRadius: '10px', border: '1px solid rgba(129, 24, 18, 0.35)' }}>
                    <div className="bespoke-stat-num" style={{ fontSize: '28px', fontWeight: 800, color: '#FFFFFF' }}>Direct</div>
                    <div style={{ fontSize: '12px', color: '#BDB4AC', textTransform: 'capitalize', marginTop: '2px' }}>Workshop Pickup</div>
                  </div>
                </div>

                <Link href="/custom-quote" className="btn-primary bespoke-btn" style={{ padding: '14px 30px', fontSize: '15px' }}>
                  <span>Request Custom Quote</span>
                  <i className="fa-solid fa-arrow-right" style={{ fontSize: '12px' }}></i>
                </Link>
              </div>

              <div style={{ position: 'relative' }}>
                <img
                  src="/images/spotlight-craft.jpg"
                  alt="Custom Crafted Furniture"
                  className="bespoke-img"
                  style={{ width: '100%', height: '420px', objectFit: 'cover', borderRadius: '14px', boxShadow: '0 20px 48px rgba(0,0,0,0.5)', border: '1.5px solid rgba(129, 24, 18, 0.45)' }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* CLIENT TESTIMONIALS (WARM ELEVATED LUXURY SURFACE) */}
        <section className="home-testimonials-section" style={{ padding: '50px 0 80px', backgroundColor: '#FAF8F5' }}>
          <div className="container">
            <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 46px' }}>
              <span style={{ fontSize: '12px', letterSpacing: '0.08em', textTransform: 'capitalize', color: '#811812', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
                Customer Reviews
              </span>
              <h2 style={{ fontSize: '34px', color: '#1D2026', fontWeight: 700, textTransform: 'capitalize' }}>
                What Our Customers Say
              </h2>
            </div>

            <div className="testimonials-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '26px' }}>
              <div style={{ backgroundColor: '#FFFFFF', padding: '30px', borderRadius: '12px', border: '1px solid #E8E2D9', boxShadow: '0 4px 18px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', gap: '3px', color: '#C4A46C' }}>
                      {[...Array(5)].map((_, i) => (
                        <i key={i} className="fa-solid fa-star" style={{ fontSize: '13px' }}></i>
                      ))}
                    </div>
                    <span style={{ backgroundColor: '#FDF2F1', color: '#811812', fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px' }}>
                      <i className="fa-solid fa-check" style={{ fontSize: '10px', marginRight: '4px' }}></i> Verified Buyer
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', color: '#2D3139', lineHeight: 1.7, marginBottom: '20px', fontStyle: 'italic' }}>
                    "We purchased the Regent Dining Table for our residence in Ahmedabad. The solid Saagwood timber and natural finish are unmatched. Workshop pickup was super smooth."
                  </p>
                </div>
                <div style={{ borderTop: '1px solid #F0ECE6', paddingTop: '14px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1D2026', textTransform: 'capitalize' }}>Vikramaditya Singhania</h4>
                  <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>Ahmedabad, Gujarat</p>
                </div>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', padding: '30px', borderRadius: '12px', border: '1px solid #E8E2D9', boxShadow: '0 4px 18px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', gap: '3px', color: '#C4A46C' }}>
                      {[...Array(5)].map((_, i) => (
                        <i key={i} className="fa-solid fa-star" style={{ fontSize: '13px' }}></i>
                      ))}
                    </div>
                    <span style={{ backgroundColor: '#FDF2F1', color: '#811812', fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px' }}>
                      <i className="fa-solid fa-check" style={{ fontSize: '10px', marginRight: '4px' }}></i> Verified Buyer
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', color: '#2D3139', lineHeight: 1.7, marginBottom: '20px', fontStyle: 'italic' }}>
                    "We ordered the Maharaja Heritage Jhulla with pure brass links for our home. It looks truly royal. Hand carving quality is amazing and our guests love it."
                  </p>
                </div>
                <div style={{ borderTop: '1px solid #F0ECE6', paddingTop: '14px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1D2026', textTransform: 'capitalize' }}>Meenakshi Ranawat</h4>
                  <p style={{ fontSize: '12px', color: '#6B6861', marginTop: '2px' }}>Rajkot, Gujarat</p>
                </div>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', padding: '30px', borderRadius: '12px', border: '1px solid #E8E2D9', boxShadow: '0 4px 18px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', gap: '3px', color: '#C4A46C' }}>
                      {[...Array(5)].map((_, i) => (
                        <i key={i} className="fa-solid fa-star" style={{ fontSize: '13px' }}></i>
                      ))}
                    </div>
                    <span style={{ backgroundColor: '#FDF2F1', color: '#811812', fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px' }}>
                      <i className="fa-solid fa-check" style={{ fontSize: '10px', marginRight: '4px' }}></i> Verified Owner
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', color: '#2D3139', lineHeight: 1.7, marginBottom: '20px', fontStyle: 'italic' }}>
                    "The custom quotation process was remarkably swift. Concierge sent 3D dimensions and estimated timber weight within 24 hours. The finished partner desk arrived exactly to millimeter tolerance."
                  </p>
                </div>
                <div style={{ borderTop: '1px solid #F0ECE6', paddingTop: '14px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1D2026', textTransform: 'capitalize' }}>Advocate Rajesh Kothari</h4>
                  <p style={{ fontSize: '12px', color: '#6B6861', marginTop: '2px' }}>Surat, Gujarat</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
