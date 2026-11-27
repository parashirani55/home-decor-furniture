import { API_BASE } from '../config';
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import Link from 'next/link';

async function fetchProducts(searchParams: { [key: string]: string | undefined }) {
  const query = new URLSearchParams();
  const page = searchParams.page || '1';
  const limit = searchParams.limit || '24';

  query.set('page', page);
  query.set('limit', limit);
  if (searchParams.category) query.set('category', searchParams.category);
  if (searchParams.search) query.set('search', searchParams.search);
  if (searchParams.material) query.set('material', searchParams.material);
  if (searchParams.sort) query.set('sort', searchParams.sort);

  try {
    const res = await fetch(`${API_BASE}/api/v1/products?${query.toString()}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { data: [], total: 0 };
    return await res.json();
  } catch (e) {
    return { data: [], total: 0 };
  }
}

async function fetchCategories() {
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

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const params = await searchParams;
  const currentPage = parseInt(params.page || '1', 10);
  const pageSize = 24;

  const [{ data: products, total }, allCategories] = await Promise.all([
    fetchProducts(params),
    fetchCategories(),
  ]);

  // Filter ONLY available categories that have products (never show blank!)
  const availableCategories = allCategories.filter((c: any) => {
    const count = c.productCount || c._count?.products || c.count || 0;
    return count > 0;
  });

  const activeCategory = params.category || '';
  const activeMaterial = params.material || '';
  const activeSort = params.sort || 'newest';

  const totalPages = Math.ceil((total || 1) / pageSize);
  const activeCatObj = availableCategories.find((c: any) => c.slug === activeCategory);

  const buildUrl = (newParams: { [key: string]: string | number | undefined }) => {
    const q = new URLSearchParams();
    if (activeCategory) q.set('category', activeCategory);
    if (activeMaterial) q.set('material', activeMaterial);
    if (activeSort) q.set('sort', activeSort);
    if (params.search) q.set('search', params.search);

    Object.entries(newParams).forEach(([k, v]) => {
      if (v === undefined || v === '') {
        q.delete(k);
      } else {
        q.set(k, String(v));
      }
    });

    return `/products?${q.toString()}`;
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '36px 0 80px' }} className="catalog-main">
        <div className="container">
          {/* Breadcrumb - Text Capitalize */}
          <div className="products-header-banner" style={{ marginBottom: '28px' }}>
            <div className="products-header-breadcrumb" style={{ fontSize: '13px', color: '#6B7280', marginBottom: '8px', textTransform: 'capitalize' }}>
              <Link href="/">Home</Link> / <span style={{ color: '#1D2026', fontWeight: 600 }}>Catalog</span>
              {activeCatObj && <span> / {activeCatObj.name}</span>}
            </div>
            <h1 className="products-header-title" style={{ fontSize: '36px', color: '#1D2026', fontWeight: 800, textTransform: 'capitalize' }}>
              {activeCatObj ? activeCatObj.name : 'All Masterpiece Creations'}
            </h1>
            <p className="products-header-subtitle" style={{ fontSize: '14px', color: '#6B7280', marginTop: '6px' }}>
              Showing {products.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}–
              {Math.min(currentPage * pageSize, total)} of {total} authentic furniture pieces
              {activeCatObj && ` in ${activeCatObj.name}`}
            </p>
          </div>

          {/* Filter Bar with Signature #173F35 accents and Proper Spacing */}
          <div
            className="products-filter-bar"
            style={{
              backgroundColor: '#FAF8F5',
              borderRadius: '12px',
              padding: '16px 20px',
              border: '1px solid #E8E2D9',
              marginBottom: '32px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {/* Category Pills (Only available categories, no blank!) */}
            <div className="category-pills-row" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="category-pills-label" style={{ fontSize: '13px', fontWeight: 700, color: '#1D2026', marginRight: '4px', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <i className="fa-solid fa-layer-group" style={{ color: '#173F35', fontSize: '13px' }}></i> Categories:
              </span>

              {/* All Option */}
              <Link
                href={buildUrl({ category: undefined, page: 1 })}
                style={{
                  padding: '7px 16px',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: 600,
                  backgroundColor: !activeCategory ? '#173F35' : '#FFFFFF',
                  color: !activeCategory ? '#FFFFFF' : '#1D2026',
                  border: !activeCategory ? '1px solid #173F35' : '1px solid #E8E2D9',
                  boxShadow: !activeCategory ? '0 2px 8px rgba(23, 63, 53, 0.25)' : 'none',
                  textTransform: 'capitalize',
                  transition: 'all 0.2s ease',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                All Pieces ({total})
              </Link>

              {/* Verified Categories with >0 products */}
              {availableCategories.map((c: any) => {
                const count = c.productCount || c._count?.products || c.count || 0;
                const isSelected = activeCategory === c.slug;
                return (
                  <Link
                    key={c.id}
                    href={buildUrl({ category: c.slug, page: 1 })}
                    style={{
                      padding: '7px 16px',
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: 600,
                      backgroundColor: isSelected ? '#173F35' : '#FFFFFF',
                      color: isSelected ? '#FFFFFF' : '#1D2026',
                      border: isSelected ? '1px solid #173F35' : '1px solid #E8E2D9',
                      boxShadow: isSelected ? '0 2px 8px rgba(23, 63, 53, 0.25)' : 'none',
                      textTransform: 'capitalize',
                      transition: 'all 0.2s ease',
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {c.name} ({count})
                  </Link>
                );
              })}
            </div>

            {/* Material & Sorting Filter */}
            <div className="products-filter-controls" style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Wood filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#1D2026' }}>Wood:</span>
                <Link
                  href={buildUrl({ material: activeMaterial === 'SAAGWOOD' ? undefined : 'SAAGWOOD', page: 1 })}
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '6px 14px',
                    borderRadius: '6px',
                    backgroundColor: activeMaterial === 'SAAGWOOD' ? '#173F35' : '#FFFFFF',
                    color: activeMaterial === 'SAAGWOOD' ? '#FFFFFF' : '#1D2026',
                    border: '1px solid #E8E2D9',
                    textTransform: 'capitalize',
                  }}
                >
                  Solid Saagwood
                </Link>
              </div>

              {/* Price Sort */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#1D2026', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <i className="fa-solid fa-arrow-down-wide-short" style={{ color: '#173F35', fontSize: '13px' }}></i> Sort:
                </span>
                <Link
                  href={buildUrl({ sort: 'price_asc', page: 1 })}
                  style={{
                    fontSize: '13px',
                    color: activeSort === 'price_asc' ? '#173F35' : '#6B7280',
                    fontWeight: activeSort === 'price_asc' ? 700 : 500,
                    textTransform: 'capitalize',
                  }}
                >
                  Price: Low to High
                </Link>
                <span style={{ color: '#E8E2D9' }}>|</span>
                <Link
                  href={buildUrl({ sort: 'price_desc', page: 1 })}
                  style={{
                    fontSize: '13px',
                    color: activeSort === 'price_desc' ? '#173F35' : '#6B7280',
                    fontWeight: activeSort === 'price_desc' ? 700 : 500,
                    textTransform: 'capitalize',
                  }}
                >
                  Price: High to Low
                </Link>
              </div>
            </div>
          </div>

          {/* Product Grid - Attractive cards with images */}
          {products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
              <i className="fa-solid fa-couch" style={{ fontSize: '48px', color: '#173F35', margin: '0 auto 16px', display: 'block' }}></i>
              <h3 style={{ fontSize: '24px', fontWeight: 700, color: '#1D2026', marginBottom: '8px', textTransform: 'capitalize' }}>
                No creations match your selected filters
              </h3>
              <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '24px' }}>
                Try clearing your category filters, or explore our full catalog.
              </p>
              <Link href="/products" className="btn-primary">
                View All Creations
              </Link>
            </div>
          ) : (
            <>
              <div
                className="products-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '24px',
                  marginBottom: '48px',
                }}
              >
                {products.map((p: any) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {/* PAGINATION COMPONENT (as requested by user!) */}
              {totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '14px',
                    marginTop: '20px',
                    paddingTop: '28px',
                    borderTop: '1px solid #E8E2D9',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    {/* Previous Button */}
                    <Link
                      href={currentPage > 1 ? buildUrl({ page: currentPage - 1 }) : '#'}
                      style={{
                        padding: '9px 18px',
                        borderRadius: '8px',
                        border: '1px solid #E8E2D9',
                        backgroundColor: currentPage > 1 ? '#FFFFFF' : '#FAF8F5',
                        color: currentPage > 1 ? '#1D2026' : '#9CA3AF',
                        fontSize: '13px',
                        fontWeight: 600,
                        pointerEvents: currentPage > 1 ? 'auto' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        textTransform: 'capitalize',
                      }}
                    >
                      <i className="fa-solid fa-chevron-left" style={{ fontSize: '11px' }}></i> Previous
                    </Link>

                    {/* Page Numbers */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => {
                      // Only show first, last, and window around current page
                      if (
                        pNum === 1 ||
                        pNum === totalPages ||
                        (pNum >= currentPage - 2 && pNum <= currentPage + 2)
                      ) {
                        const isCurrent = pNum === currentPage;
                        return (
                          <Link
                            key={pNum}
                            href={buildUrl({ page: pNum })}
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '13px',
                              fontWeight: isCurrent ? 700 : 600,
                              backgroundColor: isCurrent ? '#173F35' : '#FFFFFF',
                              color: isCurrent ? '#FFFFFF' : '#1D2026',
                              border: isCurrent ? '1px solid #173F35' : '1px solid #E8E2D9',
                              boxShadow: isCurrent ? '0 2px 8px rgba(23, 63, 53, 0.25)' : 'none',
                              transition: 'all 0.2s ease',
                            }}
                          >
                            {pNum}
                          </Link>
                        );
                      } else if (
                        pNum === currentPage - 3 ||
                        pNum === currentPage + 3
                      ) {
                        return (
                          <span key={pNum} style={{ color: '#9CA3AF', padding: '0 4px', fontSize: '14px' }}>
                            ...
                          </span>
                        );
                      }
                      return null;
                    })}

                    {/* Next Button */}
                    <Link
                      href={currentPage < totalPages ? buildUrl({ page: currentPage + 1 }) : '#'}
                      style={{
                        padding: '9px 18px',
                        borderRadius: '8px',
                        border: '1px solid #E8E2D9',
                        backgroundColor: currentPage < totalPages ? '#FFFFFF' : '#FAF8F5',
                        color: currentPage < totalPages ? '#1D2026' : '#9CA3AF',
                        fontSize: '13px',
                        fontWeight: 600,
                        pointerEvents: currentPage < totalPages ? 'auto' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        textTransform: 'capitalize',
                      }}
                    >
                      Next <i className="fa-solid fa-chevron-right" style={{ fontSize: '11px' }}></i>
                    </Link>
                  </div>

                  <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 500 }}>
                    Page {currentPage} of {totalPages} ({total} Total Products Available)
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
