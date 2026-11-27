'use client';
import { API_BASE } from '../../config';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function OrderSuccessPage() {
  const params = useParams();
  const id = params?.id as string;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrder() {
      try {
        const token = localStorage.getItem('hdf_token');
        const res = await fetch(`${API_BASE}/api/v1/orders/${id}`, {
          headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        if (res.ok) {
          const json = await res.json();
          setOrder(json.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchOrder();
  }, [id]);

  const orderNumber = order?.orderNumber || id;
  const totalAmount = order?.totalAmount || 0;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '50px 0 100px' }}>
        <div className="container" style={{ maxWidth: '820px' }}>
          {/* Success Banner */}
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#EAF2EE', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', border: '2px solid #173F35' }}>
              <i className="fa-solid fa-store" style={{ fontSize: '32px', color: '#173F35' }}></i>
            </div>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#173F35', textTransform: 'uppercase', letterSpacing: '0.12em', display: 'block', marginBottom: '8px' }}>
              Store Pickup Reservation Confirmed
            </span>
            <h1 style={{ fontSize: '34px', color: '#1D2026', fontWeight: 700, marginBottom: '12px' }}>
              Thank You for Your Order
            </h1>
            <p style={{ fontSize: '15px', color: '#4B5563', lineHeight: 1.6, maxWidth: '640px', margin: '0 auto' }}>
              Your order reservation <strong style={{ color: '#173F35' }}>#{orderNumber}</strong> has been received by our workshop in Rajkot, Gujarat. Please coordinate pickup directly with our workshop manager via WhatsApp.
            </p>
          </div>

          {/* Receipt Card */}
          <div className="order-receipt-card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E6E1D8', padding: '36px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', marginBottom: '32px' }}>
            {/* Timeline Progress */}
            <div className="order-progress-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '32px', textAlign: 'center' }}>
              <div>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#173F35', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px', fontWeight: 'bold', fontSize: '13px' }}>
                  <i className="fa-solid fa-check"></i>
                </div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#1D2026' }}>Confirmed</div>
                <div style={{ fontSize: '11px', color: '#6B7280' }}>Order Reserved</div>
              </div>
              <div>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#EAF2EE', border: '2px solid #173F35', color: '#173F35', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px', fontWeight: 'bold', fontSize: '13px' }}>2</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#1D2026' }}>Artisan Polish</div>
                <div style={{ fontSize: '11px', color: '#6B7280' }}>Quality Check</div>
              </div>
              <div>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#FAF8F5', border: '1px solid #E6E1D8', color: '#6B7280', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px', fontWeight: 'bold', fontSize: '13px' }}>3</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#1D2026' }}>Ready for Pickup</div>
                <div style={{ fontSize: '11px', color: '#6B7280' }}>Rajkot Workshop</div>
              </div>
              <div>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#FAF8F5', border: '1px solid #E6E1D8', color: '#6B7280', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px', fontWeight: 'bold', fontSize: '13px' }}>4</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#1D2026' }}>Handover</div>
                <div style={{ fontSize: '11px', color: '#6B7280' }}>Vehicle Loading</div>
              </div>
            </div>

            {/* Workshop Pickup Address Details */}
            <div style={{ backgroundColor: '#FAF8F5', borderRadius: '10px', padding: '22px', border: '1.5px solid #173F35', marginBottom: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#173F35', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="fa-solid fa-location-dot" style={{ color: '#FFFFFF', fontSize: '18px' }}></i>
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#173F35', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>
                    Store Pickup Workshop Address (Rajkot, Gujarat)
                  </span>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#1D2026', lineHeight: 1.5 }}>
                    Home Decor Furniture Workshop
                  </div>
                  <div style={{ fontSize: '13px', color: '#4B5563', marginTop: '2px', lineHeight: 1.5 }}>
                    Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002
                  </div>
                  <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '6px' }}>
                    <strong>Pickup Timings:</strong> Monday – Saturday: 10:00 AM – 8:00 PM | Sunday: 10:00 AM – 2:00 PM
                  </div>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Pickup Coordination Button */}
            <div style={{ backgroundColor: '#F0FBF4', borderRadius: '10px', border: '1px solid #C8E8D5', padding: '20px', marginBottom: '28px', textAlign: 'center' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#166534', marginBottom: '6px' }}>
                <i className="fa-brands fa-whatsapp" style={{ color: '#25D366', fontSize: '18px', marginRight: '6px' }}></i>
                Inform Workshop on WhatsApp for Fast Handover
              </h4>
              <p style={{ fontSize: '13px', color: '#374151', marginBottom: '16px' }}>
                Send your order reference directly to our Rajkot workshop so we can prepare your pieces and arrange vehicle loading.
              </p>
              <a
                href={`https://wa.me/917600320003?text=${encodeURIComponent(`Namaste Home Decor Furniture (Rajkot), I have placed order #${orderNumber} for ₹${totalAmount.toLocaleString('en-IN')}. Please confirm ready timing for store pickup at your workshop.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#25D366',
                  color: '#FFFFFF',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  boxShadow: '0 3px 10px rgba(37, 211, 102, 0.3)',
                }}
              >
                <i className="fa-brands fa-whatsapp" style={{ fontSize: '18px' }}></i>
                <span>Coordinate Pickup on WhatsApp (+91 76003 20003)</span>
              </a>
            </div>

            {/* Items Ordered */}
            {order?.items && order.items.length > 0 && (
              <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '20px', marginBottom: '24px' }}>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#14161B', marginBottom: '14px' }}>Reserved Furniture Pieces</h4>
                {order.items.map((it: any, i: number) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
                    <span>{it.quantity}x {it.title} ({it.sku})</span>
                    <span style={{ fontWeight: 700 }}>₹{it.totalPrice.toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid #E6E1D8', marginTop: '14px', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 700 }}>
                  <span>Total Amount</span>
                  <span style={{ color: '#173F35' }}>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/account?tab=orders" className="btn-primary">
                View My Orders
              </Link>
              <Link href="/products" className="btn-outline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
