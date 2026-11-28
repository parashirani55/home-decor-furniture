'use client';
import { API_BASE } from '../config';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function CartPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('hdf_cart');
      if (stored) setCartItems(JSON.parse(stored));
      const savedCoupon = localStorage.getItem('hdf_coupon');
      if (savedCoupon) setAppliedCoupon(JSON.parse(savedCoupon));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const updateQuantity = (index: number, newQty: number) => {
    if (newQty <= 0) {
      removeItem(index);
      return;
    }

    const updated = [...cartItems];
    updated[index].quantity = newQty;
    setCartItems(updated);
    localStorage.setItem('hdf_cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const removeItem = (index: number) => {
    const updated = cartItems.filter((_, i) => i !== index);
    setCartItems(updated);
    localStorage.setItem('hdf_cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.unitPrice * (item.quantity || 1), 0);

  // Apply Coupon
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');

    if (!couponCode.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/api/v1/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode.trim(), cartTotal: subtotal }),
      });
      const data = await res.json();

      if (data.success) {
        setAppliedCoupon(data.data);
        localStorage.setItem('hdf_coupon', JSON.stringify(data.data));
        setCouponSuccess(`Coupon ${data.data.code} applied: ₹${data.data.discountAmount.toLocaleString('en-IN')} saved!`);
      } else {
        setCouponError(data.message || 'Invalid coupon code');
      }
    } catch (err) {
      setCouponError('Failed to validate coupon');
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem('hdf_coupon');
    setCouponSuccess('');
  };

  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const taxable = Math.max(0, subtotal - discountAmount);
  const shippingFee = 0; // Store Pickup Only from Rajkot Atelier (Zero Shipping Fee)
  const totalAmount = taxable;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '40px 0 80px' }} className="cart-main">
        <div className="container">
          <h1 className="cart-heading" style={{ fontSize: '38px', color: '#14161B', fontWeight: 700, marginBottom: '28px' }}>
            Your Shopping Bag
          </h1>

          {cartItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', backgroundColor: '#F8F6F2', borderRadius: '12px', border: '1px solid #E6E1D8' }}>
              <i className="fa-solid fa-bag-shopping" style={{ fontSize: '48px', color: '#173F35', margin: '0 auto 18px', display: 'block' }}></i>
              <h2 style={{ fontSize: '26px', color: '#14161B', marginBottom: '8px' }}>Your Shopping Bag is Empty</h2>
              <p style={{ color: '#717680', marginBottom: '28px' }}>
                Discover our solid Saagwood dining suites, handcrafted swings, and custom tables.
              </p>
              <Link href="/products" className="btn-primary">
                Explore Furniture Catalog
              </Link>
            </div>
          ) : (
            <div className="cart-grid" style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '40px', alignItems: 'start' }}>
              {/* Items Table */}
              <div>
                {/* Store Pickup Notice */}
                <div className="cart-pickup-notice" style={{ backgroundColor: '#EAF2EE', border: '1.5px solid #173F35', borderRadius: '10px', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#173F35', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <i className="fa-solid fa-store" style={{ color: '#FFFFFF', fontSize: '16px' }}></i>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#173F35', marginBottom: '4px' }}>
                      Gujarat Customers: Store Workshop Pickup Only (Rajkot)
                    </div>
                    <p style={{ fontSize: '13px', color: '#4B5563', lineHeight: 1.5, margin: 0 }}>
                      No delivery service is provided. All orders are reserved for pickup directly from our Rajkot workshop (Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot). Zero pickup fees!
                    </p>
                  </div>
                </div>

                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E6E1D8', overflow: 'hidden' }}>
                  {cartItems.map((item, index) => (
                    <div
                      key={index}
                      className="cart-item-row"
                      style={{
                        padding: '20px',
                        borderBottom: index < cartItems.length - 1 ? '1px solid #E6E1D8' : 'none',
                        display: 'flex',
                        gap: '16px',
                        alignItems: 'center',
                      }}
                    >
                      <div className="cart-item-main" style={{ display: 'flex', gap: '14px', flex: 1, minWidth: 0, alignItems: 'center' }}>
                        <img
                          src={item.image || '/images/furniture-placeholder.jpg'}
                          alt={item.title}
                          className="cart-item-img"
                          style={{ width: '80px', height: '70px', objectFit: 'contain', padding: '4px', borderRadius: '6px', backgroundColor: '#FFFFFF', flexShrink: 0, border: '1px solid #E8E2D9' }}
                          onError={(e) => {
                            const target = e.currentTarget as HTMLImageElement;
                            if (!target.dataset.fallback && item.image && item.image.startsWith('/uploads/')) {
                              target.dataset.fallback = 'true';
                              target.src = `http://localhost:5000${item.image}`;
                            } else {
                              target.src = '/images/furniture-placeholder.jpg';
                            }
                          }}
                        />

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h3 className="cart-item-title" style={{ fontSize: '15px', fontWeight: 700, color: '#14161B', marginBottom: '3px', lineHeight: 1.3 }}>
                            {item.title}
                          </h3>
                          <p className="cart-item-specs" style={{ fontSize: '12px', color: '#8E95A2', marginBottom: '6px' }}>
                            {item.variantTitle || 'Standard'} • {item.material || 'Saagwood'}
                          </p>
                          <div style={{ fontSize: '15px', fontWeight: 800, color: '#173F35' }}>
                            ₹{item.unitPrice.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>

                      <div className="cart-item-actions-row" style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
                        {/* Quantity Selector */}
                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #E6E1D8', borderRadius: '6px' }}>
                          <button
                            onClick={() => updateQuantity(index, (item.quantity || 1) - 1)}
                            style={{ padding: '6px 12px', fontSize: '14px', fontWeight: 600, color: '#14161B' }}
                          >
                            -
                          </button>
                          <span style={{ padding: '0 8px', fontSize: '14px', fontWeight: 600, color: '#14161B' }}>{item.quantity || 1}</span>
                          <button
                            onClick={() => updateQuantity(index, (item.quantity || 1) + 1)}
                            style={{ padding: '6px 12px', fontSize: '14px', fontWeight: 600, color: '#14161B' }}
                          >
                            +
                          </button>
                        </div>

                        {/* Line Item Total */}
                        <div className="cart-item-total" style={{ minWidth: '85px', textAlign: 'right', fontSize: '15px', fontWeight: 800, color: '#14161B' }}>
                          ₹{(item.unitPrice * (item.quantity || 1)).toLocaleString('en-IN')}
                        </div>

                        {/* Delete */}
                        <button
                          onClick={() => removeItem(index)}
                          style={{ color: '#8E95A2', padding: '6px', cursor: 'pointer' }}
                          title="Remove piece"
                        >
                          <i className="fa-regular fa-trash-can" style={{ fontSize: '16px' }}></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary & Coupon */}
              <div>
                {/* Coupon Box */}
                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E6E1D8', padding: '24px', marginBottom: '24px' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#14161B', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="fa-solid fa-tag" style={{ color: '#B89C7D' }}></i> Privilege Coupon Code
                  </h4>

                  {appliedCoupon ? (
                    <div style={{ backgroundColor: '#EBF5F0', border: '1px solid #2E6B4A', borderRadius: '6px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontWeight: 700, color: '#2E6B4A', fontSize: '14px' }}>{appliedCoupon.code}</span>
                        <p style={{ fontSize: '12px', color: '#2E6B4A' }}>₹{appliedCoupon.discountAmount.toLocaleString('en-IN')} saved</p>
                      </div>
                      <button onClick={removeCoupon} style={{ fontSize: '12px', color: '#9E3535', fontWeight: 600 }}>
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Try LUXURY10 or HOMEDECOR10"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        style={{ flex: 1, padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px', textTransform: 'uppercase' }}
                      />
                      <button
                        type="submit"
                        style={{ backgroundColor: '#14161B', color: '#FFFFFF', padding: '10px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}
                      >
                        Apply
                      </button>
                    </form>
                  )}

                  {couponError && <p style={{ fontSize: '12px', color: '#9E3535', marginTop: '8px' }}>{couponError}</p>}
                  {couponSuccess && <p style={{ fontSize: '12px', color: '#2E6B4A', marginTop: '8px' }}>{couponSuccess}</p>}
                </div>

                {/* Pricing Summary */}
                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E6E1D8', padding: '24px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#14161B', marginBottom: '18px' }}>
                    Order Summary
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', borderBottom: '1px solid #E6E1D8', paddingBottom: '16px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#717680' }}>
                      <span>Subtotal</span>
                      <span style={{ color: '#14161B', fontWeight: 600 }}>₹{subtotal.toLocaleString('en-IN')}</span>
                    </div>

                    {discountAmount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2E6B4A' }}>
                        <span>Privilege Discount ({appliedCoupon?.code})</span>
                        <span style={{ fontWeight: 600 }}>-₹{discountAmount.toLocaleString('en-IN')}</span>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#717680' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <i className="fa-solid fa-store" style={{ color: '#173F35', fontSize: '12px' }}></i>
                        <span>Store Pickup (Rajkot Workshop)</span>
                      </span>
                      <span style={{ color: '#247A50', fontWeight: 700 }}>
                        FREE / ₹0
                      </span>
                    </div>
                  </div>

                  {/* Grand Total */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '24px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 700, color: '#14161B' }}>Total Payable</span>
                    <span style={{ fontSize: '24px', fontWeight: 800, color: '#173F35' }}>
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const token = typeof window !== 'undefined' ? localStorage.getItem('hdf_token') : null;
                      if (!token) {
                        router.push('/auth/login?redirect=/checkout');
                      } else {
                        router.push('/checkout');
                      }
                    }}
                    className="btn-primary"
                    style={{ width: '100%', padding: '16px', fontSize: '14px', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <span>Proceed to Store Pickup Checkout</span>
                    <i className="fa-solid fa-arrow-right" style={{ marginLeft: '8px' }}></i>
                  </button>

                  {/* WhatsApp Quick Chat Assistance */}
                  <a
                    href="https://wa.me/917600320003?text=Namaste%20Home%20Decor%20Furniture%2C%20I%20have%20items%20in%20my%20cart%20and%20want%20to%20enquire%20about%20store%20pickup%20at%20Rajkot%20workshop."
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      marginTop: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      backgroundColor: '#F0FBF4',
                      border: '1px solid #C8E8D5',
                      color: '#25D366',
                      padding: '12px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <i className="fa-brands fa-whatsapp" style={{ fontSize: '16px' }}></i>
                    <span>Order Inquiries on WhatsApp (+91 76003 20003)</span>
                  </a>

                  <div
                    style={{
                      marginTop: '18px',
                      padding: '12px 14px',
                      backgroundColor: '#F8FAF8',
                      border: '1px solid #DCE6E0',
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      textAlign: 'left',
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: '#EAF2EE',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        color: '#247A50',
                        fontSize: '14px',
                      }}
                    >
                      <i className="fa-solid fa-shield-halved"></i>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#173F35', lineHeight: 1.25 }}>
                        100% Genuine Craftsmanship
                      </div>
                      <div style={{ fontSize: '11px', color: '#667085', marginTop: '2px', lineHeight: 1.35 }}>
                        Authenticity & 10-Year Framework Guarantee
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
