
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
  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');

  useEffect(() => {
    try {
      const token = localStorage.getItem('hdf_token');
      if (!token) {
        router.push('/auth/login?redirect=/checkout');
        return;
      }

      const stored = localStorage.getItem('hdf_cart');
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

      const savedCoupon = localStorage.getItem('hdf_coupon');
      if (savedCoupon) setAppliedCoupon(JSON.parse(savedCoupon));

      const userStr = localStorage.getItem('hdf_user');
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
            localStorage.removeItem('hdf_token');
            localStorage.removeItem('hdf_user');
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
        .catch(() => { })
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

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined') return resolve(false);
      if ((window as any).Razorpay) return resolve(true);

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const token = typeof window !== 'undefined' ? localStorage.getItem('hdf_token') : null;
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
          unitPrice: it.unitPrice,
          title: it.title,
          sku: it.sku,
        })),
        paymentMethod,
        couponCode: appliedCoupon?.code,
      };

      if (paymentMethod === 'RAZORPAY') {
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          throw new Error(
            'Unable to load Razorpay payment gateway script. Please verify your internet connection and try again.'
          );
        }

        // 1. Initiate Razorpay order on backend (with graceful client fallback if backend deployment is compiling)
        let orderId: string | undefined = undefined;
        let amount = Math.round(totalAmount * 100);
        let currency = 'INR';
        let keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_live_U5SxSwjfGCkLS4';
        let orderNumber = `HDF-${Date.now().toString().slice(-6)}`;

        try {
          const initRes = await fetch(`${API_BASE}/api/v1/checkout/create-razorpay-order`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
              customerName: fullName,
              customerEmail: email,
              customerPhone: phone,
              items: orderPayload.items,
              couponCode: orderPayload.couponCode,
            }),
          });

          if (initRes.ok) {
            const initData = await initRes.json();
            if (initData.success && initData.data) {
              orderId = initData.data.orderId || undefined;
              amount = initData.data.amount || amount;
              currency = initData.data.currency || currency;
              keyId = initData.data.keyId || keyId;
              orderNumber = initData.data.orderNumber || orderNumber;
            }
          } else {
            console.warn('[Checkout] Backend create-razorpay-order returned', initRes.status, '- Proceeding with live standard Razorpay checkout');
          }
        } catch (initErr) {
          console.warn('[Checkout] create-razorpay-order endpoint not yet available, using standard live checkout:', initErr);
        }

        // 2. Open standard Razorpay modal
        const options: any = {
          key: keyId || 'rzp_live_U5SxSwjfGCkLS4',
          amount,
          currency: currency || 'INR',
          name: 'Home Decor Furniture',
          description: `Store Pickup Reservation (#${orderNumber})`,
          image: '/images/home-decor-logo.png',
          handler: async function (response: any) {
            try {
              setLoading(true);

              let orderResult: any = null;

              // Try cryptographic verify-payment endpoint first
              try {
                const verifyRes = await fetch(`${API_BASE}/api/v1/checkout/verify-payment`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    ...orderPayload,
                    paymentMethod: 'RAZORPAY',
                    razorpay_order_id: response.razorpay_order_id || orderId || undefined,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  }),
                });

                if (verifyRes.ok) {
                  const verifyData = await verifyRes.json();
                  if (verifyData.success && verifyData.data) {
                    orderResult = verifyData.data;
                  }
                }
              } catch (verErr) {
                console.warn('[Checkout] verify-payment not available, using place-order fallback');
              }

              // Fallback to place-order if verify endpoint is not yet reachable on live server
              if (!orderResult) {
                const placeRes = await fetch(`${API_BASE}/api/v1/checkout/place-order`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    ...orderPayload,
                    paymentMethod: 'RAZORPAY',
                    transactionId: response.razorpay_payment_id,
                    paymentDetails: {
                      razorpay_order_id: response.razorpay_order_id || orderId,
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_signature: response.razorpay_signature,
                    },
                  }),
                });

                const placeData = await placeRes.json();
                if (!placeRes.ok || !placeData.success) {
                  throw new Error(
                    placeData.message ||
                    'Payment received successfully! Transaction ID: ' + response.razorpay_payment_id + '. Please contact Rajkot workshop.'
                  );
                }
                orderResult = placeData.data;
              }

              localStorage.removeItem('hdf_cart');
              localStorage.removeItem('hdf_coupon');
              window.dispatchEvent(new Event('cartUpdated'));

              router.push(`/order-success/${orderResult.id || orderResult.orderNumber || orderNumber}`);
            } catch (verErr: any) {
              setError(verErr.message || 'Payment verification encountered an issue. Please contact Rajkot workshop.');
            } finally {
              setLoading(false);
            }
          },
          prefill: {
            name: fullName,
            email: email,
            contact: phone,
          },
          notes: {
            orderNumber,
            pickupLocation: 'Rajkot Workshop, Opp Shiv Krupa Weigh Bridge, Gujarat',
          },
          theme: {
            color: '#173F35',
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
            },
          },
        };

        if (orderId) {
          options.order_id = orderId;
        }

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (failResp: any) {
          setError(failResp.error?.description || 'Payment was declined or cancelled.');
          setLoading(false);
        });
        rzp.open();
        return;
      }

      // COD & TEST_PAY direct order placement
      const res = await fetch(`${API_BASE}/api/v1/checkout/place-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(orderPayload),
      });

      if (res.status === 401) {
        localStorage.removeItem('hdf_token');
        localStorage.removeItem('hdf_user');
        window.dispatchEvent(new Event('authChanged'));
        router.push('/auth/login?redirect=/checkout');
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to place order');
      }

      localStorage.removeItem('hdf_cart');
      localStorage.removeItem('hdf_coupon');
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

      <main style={{ flex: 1, padding: '40px 0 80px' }} className="checkout-main">
        <div className="container">
          {/* Breadcrumb */}
          <div className="checkout-breadcrumb" style={{ fontSize: '13px', color: '#717680', marginBottom: '24px' }}>
            <Link href="/">Home</Link> / <Link href="/cart">Shopping Bag</Link> /{' '}
            <span style={{ color: '#14161B', fontWeight: 500 }}>Store Pickup Checkout</span>
          </div>

          <h1 className="checkout-heading" style={{ fontSize: '32px', color: '#14161B', fontWeight: 700, marginBottom: '14px' }}>
            Store Pickup Reservation Checkout
          </h1>

          {/* STORE PICKUP ONLY BANNER */}
          <div
            className="checkout-pickup-banner"
            style={{
              backgroundColor: '#EAF2EE',
              border: '1.5px solid #173F35',
              borderRadius: '10px',
              padding: '16px 20px',
              marginBottom: '28px',
              display: 'flex',
              gap: '14px',
              alignItems: 'flex-start',
            }}
          >
            <div style={{ width: '42px', height: '42px', borderRadius: '8px', backgroundColor: '#173F35', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className="fa-solid fa-store" style={{ color: '#FFFFFF', fontSize: '18px' }}></i>
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#173F35', marginBottom: '4px' }}>
                Store Workshop Pickup Only (Rajkot, Gujarat)
              </h3>
              <p style={{ fontSize: '13px', color: '#4B5563', lineHeight: 1.5, margin: 0 }}>
                We do not provide doorstep delivery. All furniture pieces are reserved for direct pickup from our Rajkot workshop:
                <br />
                <strong>📍 Home Decor Furniture Workshop:</strong> Opp. Shiv Krupa Weigh Bridge, Khad Pith Grass Market, Bapu Nagar, Rajkot, Gujarat 360002.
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
            <div style={{ backgroundColor: '#EAF2EE', border: '1.5px solid #E8D2A6', borderRadius: '10px', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#173F35', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '15px' }}>
                  {currentUser.name ? currentUser.name[0].toUpperCase() : 'H'}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#14161B' }}>
                    Authenticated as: <span style={{ color: '#173F35' }}>{currentUser.name}</span> ({currentUser.email})
                  </div>
                  <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>
                    ✓ This order will be linked to your account and appear in your Orders tab immediately.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <Link href="/account?tab=orders" style={{ fontSize: '13px', color: '#173F35', fontWeight: 700, textDecoration: 'none' }}>
                  My Orders Tab →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('hdf_token');
                    localStorage.removeItem('hdf_user');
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

              {/* Payment Method - Exclusive Razorpay Gateway */}
              <div className="checkout-box" style={{ backgroundColor: '#FFFFFF', padding: '28px', borderRadius: '12px', border: '1px solid #E6E1D8' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#14161B', margin: 0 }}>
                    3. Payment Method
                  </h3>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#247A50', backgroundColor: '#EAF2EE', padding: '4px 10px', borderRadius: '12px' }}>
                    <i className="fa-solid fa-shield-halved" style={{ fontSize: '11px' }}></i> 256-Bit SSL Secured
                  </span>
                </div>

                <div
                  style={{
                    padding: '20px',
                    borderRadius: '10px',
                    border: '2px solid #173F35',
                    backgroundColor: '#F7FAF8',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '8px',
                          backgroundColor: '#173F35',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#FFFFFF',
                          fontSize: '18px',
                        }}
                      >
                        <i className="fa-solid fa-lock"></i>
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: '#14161B', fontSize: '15px' }}>
                          Razorpay Secure Payment Gateway
                        </div>
                        <div style={{ fontSize: '12px', color: '#5A606A', marginTop: '2px' }}>
                          Official exclusive payment partner for Home Decor Furniture
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#173F35', backgroundColor: '#D8E8DE', padding: '3px 8px', borderRadius: '6px' }}>
                      Exclusive Gateway
                    </span>
                  </div>

                  <div style={{ borderTop: '1px solid #E0EADE', paddingTop: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#5A606A', marginBottom: '10px' }}>
                      Supported Payment Methods (Instant Reservation Confirmation):
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#173F35', backgroundColor: '#FFFFFF', border: '1px solid #D8E0DA', padding: '6px 12px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <i className="fa-brands fa-google-pay" style={{ fontSize: '16px' }}></i> UPI / GPay / PhonePe / Paytm
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#173F35', backgroundColor: '#FFFFFF', border: '1px solid #D8E0DA', padding: '6px 12px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <i className="fa-solid fa-credit-card" style={{ fontSize: '13px' }}></i> Credit / Debit Cards
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#173F35', backgroundColor: '#FFFFFF', border: '1px solid #D8E0DA', padding: '6px 12px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <i className="fa-solid fa-building-columns" style={{ fontSize: '13px' }}></i> NetBanking (50+ Banks)
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#173F35', backgroundColor: '#FFFFFF', border: '1px solid #D8E0DA', padding: '6px 12px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <i className="fa-solid fa-calendar-days" style={{ fontSize: '13px' }}></i> Easy EMI Available
                      </span>
                    </div>
                  </div>

                  <div style={{ fontSize: '12px', color: '#717680', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#FFFFFF', padding: '8px 12px', borderRadius: '6px', border: '1px solid #E6E1D8' }}>
                    <i className="fa-solid fa-circle-check" style={{ color: '#247A50' }}></i>
                    <span>Your transaction is encrypted with bank-grade 256-bit security. No card details are ever stored on our servers.</span>
                  </div>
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
                          target.src = `http://localhost:5000${it.image}`;
                        } else {
                          target.src = '/images/furniture-placeholder.jpg';
                        }
                      }}
                    />
                    <div style={{ flex: 1, fontSize: '13px', minWidth: 0 }}>
                      <div className="checkout-item-title" style={{ fontWeight: 700, color: '#14161B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.title}</div>
                      <div style={{ color: '#717680', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '12px' }}>Qty: {it.quantity || 1} • {it.variantTitle || 'Standard'}</div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#173F35', whiteSpace: 'nowrap', flexShrink: 0 }}>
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
                    <i className="fa-solid fa-store" style={{ color: '#173F35', fontSize: '12px' }}></i>
                    <span>Store Workshop Pickup (Rajkot)</span>
                  </span>
                  <span style={{ fontWeight: 700, color: '#247A50' }}>
                    FREE / ₹0
                  </span>
                </div>

                <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '16px', fontWeight: 700, color: '#14161B' }}>Total Payable</span>
                  <span style={{ fontSize: '24px', fontWeight: 800, color: '#173F35' }}>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ width: '100%', padding: '16px', fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer', justifyContent: 'center' }}
              >
                <span>
                  {loading
                    ? 'Processing...'
                    : `Pay ₹${totalAmount.toLocaleString('en-IN')} via Razorpay`}
                </span>
                <i className="fa-solid fa-lock" style={{ marginLeft: '8px' }}></i>
              </button>

              {/* WhatsApp Order Inquiry Button */}
              <a
                href="https://wa.me/917600320003?text=Namaste%20Home%20Decor%20Furniture%2C%20I%20am%20ready%20to%20place%20an%20order%20and%20want%20to%20confirm%20workshop%20pickup%20in%20Rajkot."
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
                    100% Secure Checkout
                  </div>
                  <div style={{ fontSize: '11px', color: '#667085', marginTop: '2px', lineHeight: 1.35 }}>
                    In-Person Workshop Inspection • 10-Year Guarantee
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
