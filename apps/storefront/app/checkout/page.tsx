'use client';
import { API_BASE } from '../config';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function CheckoutPage() {
  const router = useRouter();

  const [cartItems, setCartItems] = useState<any[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Gujarat');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('TEST_PAY');

  useEffect(() => {
    try {
      const token = localStorage.getItem('varina_token');
      if (!token) {
        router.push('/auth/login?redirect=/checkout');
        return;
      }

      const stored = localStorage.getItem('varina_cart');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.length === 0) {
          router.push('/cart');
          return;
        }
        setCartItems(parsed);
      } else {
        router.push('/cart');
        return;
      }

      const savedCoupon = localStorage.getItem('varina_coupon');
      if (savedCoupon) setAppliedCoupon(JSON.parse(savedCoupon));

      const userStr = localStorage.getItem('varina_user');
      if (userStr) {
        const u = JSON.parse(userStr);
        setCurrentUser(u);
        setFullName(u.name || '');
        setEmail(u.email || '');
        setPhone(u.phone || '');
      }

      // Verify token with backend & fetch latest profile details
      fetch(`${API_BASE}/api/v1/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (res.status === 401) {
            localStorage.removeItem('varina_token');
            localStorage.removeItem('varina_user');
            window.dispatchEvent(new Event('authChanged'));
            router.push('/auth/login?redirect=/checkout');
            return null;
          }
          return res.json();
        })
        .then((data) => {
          if (data && data.success && data.data) {
            const userData = data.data;
            setCurrentUser(userData);
            if (userData.name) setFullName(userData.name);
            if (userData.email) setEmail(userData.email);
            if (userData.phone) {
              const raw = userData.phone.replace(/\D/g, '');
              setPhone(raw.length >= 10 ? raw.slice(-10) : raw);
            }
            const addr = userData.addresses?.find((a: any) => a.isDefault) || userData.addresses?.[0];
            if (addr) {
              if (addr.street) setStreet(addr.street);
              if (addr.landmark) setLandmark(addr.landmark);
              if (addr.city) setCity(addr.city);
              if (addr.state) setState(addr.state);
              if (addr.postalCode) setPostalCode(addr.postalCode);
            }
          }
        })
        .catch(() => {})
        .finally(() => {
          setAuthChecking(false);
        });
    } catch (e) {
      console.error(e);
      setAuthChecking(false);
    }
  }, [router]);

  const subtotal = cartItems.reduce((acc, item) => acc + item.unitPrice * (item.quantity || 1), 0);
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const taxable = Math.max(0, subtotal - discountAmount);
  const shippingFee = 0; // Store Pickup Only from Rajkot Workshop (Zero Shipping Fee)
  const totalAmount = taxable;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const token = typeof window !== 'undefined' ? localStorage.getItem('varina_token') : null;
    if (!token) {
      router.push('/auth/login?redirect=/checkout');
      return;
    }

    try {
      const cleanNotes = deliveryNotes.trim()
        ? `[STORE PICKUP ONLY - RAJKOT WORKSHOP] ${deliveryNotes.trim()}`
        : '[STORE PICKUP ONLY - RAJKOT WORKSHOP]';

      const orderPayload = {
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        deliveryNotes: cleanNotes,
        shippingAddress: {
          fullName,
          phone,
          street: street || 'Workshop Pickup (Rajkot Workshop)',
          landmark,
          city: city || 'Rajkot',
          state,
          postalCode: postalCode || '360002',
          deliveryNotes: cleanNotes,
        },
        items: cartItems.map((it) => ({
          productId: it.productId || it.id,
          variantId: it.variantId || undefined,
          quantity: it.quantity || 1,
        })),
        paymentMethod,
        couponCode: appliedCoupon?.code,
      };

      const res = await fetch(`${API_BASE}/api/v1/checkout/place-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(orderPayload),
      });

      if (res.status === 401) {
        localStorage.removeItem('varina_token');
        localStorage.removeItem('varina_user');
        window.dispatchEvent(new Event('authChanged'));
        router.push('/auth/login?redirect=/checkout');
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to place order');
      }

      localStorage.removeItem('varina_cart');
      localStorage.removeItem('varina_coupon');
      window.dispatchEvent(new Event('cartUpdated'));

      router.push(`/order-success/${data.data.id || data.data.orderNumber}`);
    } catch (err: any) {
      setError(err.message || 'Could not place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '40px 0 80px' }}>
        <div className="container">
          {/* Breadcrumb */}
          <div style={{ fontSize: '13px', color: '#717680', marginBottom: '24px' }}>
            <Link href="/">Home</Link> / <Link href="/cart">Shopping Bag</Link> /{' '}
            <span style={{ color: '#14161B', fontWeight: 500 }}>Store Pickup Checkout</span>
          </div>

          <h1 style={{ fontSize: '38px', color: '#14161B', fontWeight: 700, marginBottom: '14px' }}>
            Store Pickup Reservation Checkout
          </h1>

          {/* STORE PICKUP ONLY BANNER */}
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
            <div style={{ width: '42px', height: '42px', borderRadius: '8px', backgroundColor: '#811812', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className="fa-solid fa-store" style={{ color: '#FFFFFF', fontSize: '18px' }}></i>
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#811812', marginBottom: '4px' }}>
                Store Workshop Pickup Only (Rajkot, Gujarat)
              </h3>
              <p style={{ fontSize: '13px', color: '#4B5563', lineHeight: 1.5, margin: 0 }}>
                We do not provide doorstep delivery. All furniture pieces are reserved for direct pickup from our Rajkot workshop:
                <br />
                <strong>📍 Varina Furniture Workshop:</strong> Opp. Shiv Krupa Weigh Bridge, Khad Pith Grass Market, Bapu Nagar, Rajkot, Gujarat 360002.
                <br />
                Customers can inspect the furniture in person and arrange their loading vehicle or tempo. Zero pickup fee!
              </p>
            </div>
          </div>

          {error && (
            <div style={{ backgroundColor: '#FDF2F2', border: '1px solid #F04438', color: '#9E3535', padding: '16px', borderRadius: '8px', marginBottom: '28px' }}>
              {error}
            </div>
          )}

          {/* Logged-in Customer Identity Confirmation */}
          {currentUser && (
            <div style={{ backgroundColor: '#FDF2F1', border: '1.5px solid #E8D2A6', borderRadius: '10px', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#811812', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '15px' }}>
                  {currentUser.name ? currentUser.name[0].toUpperCase() : 'V'}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#14161B' }}>
                    Authenticated as: <span style={{ color: '#811812' }}>{currentUser.name}</span> ({currentUser.email})
                  </div>
                  <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>
                    ✓ This order will be linked to your account and appear in your Orders tab immediately.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <Link href="/account?tab=orders" style={{ fontSize: '13px', color: '#811812', fontWeight: 700, textDecoration: 'none' }}>
                  My Orders Tab →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('varina_token');
                    localStorage.removeItem('varina_user');
                    window.dispatchEvent(new Event('authChanged'));
                    router.push('/auth/login?redirect=/checkout');
                  }}
                  style={{ fontSize: '12px', color: '#6B7280', background: 'none', border: '1px solid #D4CFC7', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Switch Account
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handlePlaceOrder} className="checkout-grid" style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '40px', alignItems: 'start' }}>
            {/* Left: Shipping & Payment details */}
            <div>
              {/* Client Contact */}
              <div className="checkout-box" style={{ backgroundColor: '#FFFFFF', padding: '28px', borderRadius: '12px', border: '1px solid #E6E1D8', marginBottom: '28px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#14161B', marginBottom: '18px' }}>
                  1. Customer Contact Details
                </h3>
                <div className="checkout-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Vikramaditya Singhania"
                      style={{ width: '100%', padding: '12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      style={{ width: '100%', padding: '12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '14px' }}
                    />
                  </div>
                  <div className="checkout-col-full" style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>Email Address (for Receipt & Updates) *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rajesh.patel@gmail.com"
                      style={{ width: '100%', padding: '12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '14px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Billing & Pickup Details */}
              <div className="checkout-box" style={{ backgroundColor: '#FFFFFF', padding: '28px', borderRadius: '12px', border: '1px solid #E6E1D8', marginBottom: '28px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#14161B', marginBottom: '18px' }}>
                  2. Billing & Pickup Details
                </h3>
                <div className="checkout-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="checkout-col-full" style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>Address Details *</label>
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="e.g. Bunglow No. 14, Royal Palms, Kalawad Road"
                      style={{ width: '100%', padding: '12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>City in Gujarat *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Rajkot / Ahmedabad / Jamnagar / Surat"
                      style={{ width: '100%', padding: '12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>Postal Code (Pincode) *</label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="360002"
                      style={{ width: '100%', padding: '12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>State</label>
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      style={{ width: '100%', padding: '12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '14px', background: '#FFFFFF' }}
                    >
                      <option value="Gujarat">Gujarat (Rajkot Workshop Pickup)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>Pickup Vehicle / Tempo / Driver Details</label>
                    <input
                      type="text"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="e.g. Arranging Tata Ace / Chhota Hathi pickup on Saturday"
                      style={{ width: '100%', padding: '12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '14px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="checkout-box" style={{ backgroundColor: '#FFFFFF', padding: '28px', borderRadius: '12px', border: '1px solid #E6E1D8' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#14161B', marginBottom: '18px' }}>
                  3. Payment Method
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {/* Pay on Workshop Pickup */}
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px 20px',
                      borderRadius: '8px',
                      border: paymentMethod === 'COD' ? '2px solid #811812' : '1px solid #E6E1D8',
                      backgroundColor: paymentMethod === 'COD' ? '#FDF2F1' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <input
                        type="radio"
                        name="payment"
                        value="COD"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: '#14161B', fontSize: '14px' }}>Pay on Workshop Pickup & Inspection</div>
                        <div style={{ fontSize: '12px', color: '#717680' }}>Inspect the furniture at our Rajkot workshop before final payment</div>
                      </div>
                    </div>
                    <i className="fa-solid fa-money-bill-wave" style={{ color: '#811812', fontSize: '20px' }}></i>
                  </label>

                  {/* Online UPI & Card Payment */}
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px 20px',
                      borderRadius: '8px',
                      border: paymentMethod === 'TEST_PAY' ? '2px solid #811812' : '1px solid #E6E1D8',
                      backgroundColor: paymentMethod === 'TEST_PAY' ? '#FDF2F1' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <input
                        type="radio"
                        name="payment"
                        value="TEST_PAY"
                        checked={paymentMethod === 'TEST_PAY'}
                        onChange={() => setPaymentMethod('TEST_PAY')}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: '#14161B', fontSize: '14px' }}>Online UPI & Card Payment (Instant Confirmation)</div>
                        <div style={{ fontSize: '12px', color: '#717680' }}>Immediate order reservation via Google Pay, PhonePe, UPI, or Cards</div>
                      </div>
                    </div>
                    <i className="fa-solid fa-credit-card" style={{ color: '#811812', fontSize: '20px' }}></i>
                  </label>

                  {/* Razorpay */}
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px 20px',
                      borderRadius: '8px',
                      border: paymentMethod === 'RAZORPAY' ? '2px solid #811812' : '1px solid #E6E1D8',
                      backgroundColor: paymentMethod === 'RAZORPAY' ? '#FDF2F1' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <input
                        type="radio"
                        name="payment"
                        value="RAZORPAY"
                        checked={paymentMethod === 'RAZORPAY'}
                        onChange={() => setPaymentMethod('RAZORPAY')}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: '#14161B', fontSize: '14px' }}>Razorpay Secure (UPI, Cards, NetBanking)</div>
                        <div style={{ fontSize: '12px', color: '#717680' }}>India's leading verified luxury payment gateway</div>
                      </div>
                    </div>
                    <i className="fa-solid fa-lock" style={{ color: '#247A50', fontSize: '18px' }}></i>
                  </label>
                </div>
              </div>
            </div>

            {/* Right: Order Summary */}
            <div style={{ backgroundColor: '#FFFFFF', padding: '28px', borderRadius: '12px', border: '1px solid #E6E1D8', position: 'sticky', top: '100px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#14161B', marginBottom: '18px' }}>
                Order Summary ({cartItems.length} items)
              </h3>

              <div style={{ maxHeight: '240px', overflowY: 'auto', marginBottom: '20px' }}>
                {cartItems.map((it, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'center' }}>
                    <img
                      src={it.image || '/images/furniture-placeholder.jpg'}
                      alt={it.title}
                      style={{ width: '50px', height: '42px', objectFit: 'contain', padding: '2px', borderRadius: '4px', backgroundColor: '#FFFFFF' }}
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        if (!target.dataset.fallback && it.image && it.image.startsWith('/uploads/')) {
                          target.dataset.fallback = 'true';
                          target.src = `https://varina-api.onrender.com${it.image}`;
                        } else {
                          target.src = '/images/furniture-placeholder.jpg';
                        }
                      }}
                    />
                    <div style={{ flex: 1, fontSize: '13px' }}>
                      <div style={{ fontWeight: 700, color: '#14161B' }}>{it.title}</div>
                      <div style={{ color: '#717680' }}>Qty: {it.quantity || 1} • {it.variantTitle || 'Standard'}</div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#811812' }}>
                      ₹{(it.unitPrice * (it.quantity || 1)).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#717680' }}>
                  <span>Subtotal</span>
                  <span style={{ fontWeight: 600, color: '#14161B' }}>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#247A50' }}>
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span style={{ fontWeight: 600 }}>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#717680' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <i className="fa-solid fa-store" style={{ color: '#811812', fontSize: '12px' }}></i>
                    <span>Store Workshop Pickup (Rajkot)</span>
                  </span>
                  <span style={{ fontWeight: 700, color: '#247A50' }}>
                    FREE / ₹0
                  </span>
                </div>

                <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '16px', fontWeight: 700, color: '#14161B' }}>Total Payable</span>
                  <span style={{ fontSize: '24px', fontWeight: 800, color: '#811812' }}>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ width: '100%', padding: '16px', fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer', justifyContent: 'center' }}
              >
                <span>{loading ? 'Reserving Pickup...' : 'Confirm & Reserve Store Pickup'}</span>
                <i className="fa-solid fa-arrow-right" style={{ marginLeft: '8px' }}></i>
              </button>

              {/* WhatsApp Order Inquiry Button */}
              <a
                href="https://wa.me/917600320003?text=Namaste%20Varina%20Furniture%2C%20I%20am%20ready%20to%20place%20an%20order%20and%20want%20to%20confirm%20workshop%20pickup%20in%20Rajkot."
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
                <span>Coordinate Pickup on WhatsApp (+91 76003 20003)</span>
              </a>

              <div style={{ marginTop: '16px', fontSize: '12px', color: '#717680', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <i className="fa-solid fa-shield-halved" style={{ color: '#247A50', fontSize: '13px' }}></i> 10-Year Framework Heirloom Guarantee
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
