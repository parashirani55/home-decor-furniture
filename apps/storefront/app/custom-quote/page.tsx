'use client';
import { API_BASE } from '../config';

import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function CustomQuotePage() {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [roomType, setRoomType] = useState('Dining Room');
  const [woodType, setWoodType] = useState('SAAGWOOD');
  const [finish, setFinish] = useState('Antique Dark Walnut Matte');
  const [dimensions, setDimensions] = useState('');
  const [fabricChoice, setFabricChoice] = useState('Belgian Linen Oatmeal');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [referenceImageUrl, setReferenceImageUrl] = useState('');

  const [submittedQuote, setSubmittedQuote] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/quotations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          roomType,
          woodType,
          finish,
          dimensions,
          fabricChoice,
          estimatedBudget: estimatedBudget ? parseFloat(estimatedBudget) : undefined,
          notes,
          referenceImages: referenceImageUrl ? [referenceImageUrl] : [],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit quote inquiry');
      }

      setSubmittedQuote(data.data);
    } catch (err: any) {
      setError(err.message || 'Submission encountered an error. Please connect via WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '40px 0 80px' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '44px' }}>
            <span
              style={{
                display: 'inline-block',
                backgroundColor: 'rgba(184, 156, 125, 0.12)',
                color: '#B89C7D',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                padding: '6px 16px',
                borderRadius: '999px',
                marginBottom: '12px',
                textTransform: 'uppercase',
              }}
            >
              Custom Furniture Workshop
            </span>
            <h1 style={{ fontSize: '42px', color: '#14161B', fontWeight: 700, marginBottom: '12px' }}>
              Custom Wooden Furniture Made To Order
            </h1>
            <p style={{ fontSize: '16px', color: '#717680', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
              Whether you need a royal dining table, a carved saagwood swing (Jhulla), sofa set, or custom hotel furniture, our master woodcarvers build according to your exact size and requirement at our Rajkot workshop in Gujarat.
            </p>
          </div>

          {submittedQuote ? (
            <div
              style={{
                backgroundColor: '#F8F6F2',
                border: '1px solid #B89C7D',
                borderRadius: '16px',
                padding: '52px 36px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
              }}
            >
              {/* Centered Check Mark Circular Emblem */}
              <div
                style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(46, 107, 74, 0.12)',
                  border: '2px solid #2E6B4A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 24px auto',
                  boxShadow: '0 4px 16px rgba(46, 107, 74, 0.18)',
                }}
              >
                <i
                  className="fa-solid fa-check"
                  style={{
                    fontSize: '40px',
                    color: '#2E6B4A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                ></i>
              </div>

              <span
                style={{
                  display: 'inline-block',
                  backgroundColor: 'rgba(196, 164, 108, 0.15)',
                  border: '1px solid rgba(196, 164, 108, 0.4)',
                  color: '#173F35',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  padding: '4px 14px',
                  borderRadius: '20px',
                  marginBottom: '12px',
                }}
              >
                Inquiry Successfully Submitted
              </span>

              <h2 style={{ fontSize: '28px', color: '#14161B', fontWeight: 700, marginBottom: '10px', textAlign: 'center' }}>
                Thank You for Your Custom Furniture Inquiry!
              </h2>

              <p style={{ fontSize: '15px', color: '#717680', marginBottom: '18px', textAlign: 'center' }}>
                Inquiry Reference Number:{' '}
                <strong style={{ color: '#173F35', fontSize: '16px', letterSpacing: '0.02em' }}>
                  #{submittedQuote.quoteNumber}
                </strong>
              </p>

              <p
                style={{
                  fontSize: '14px',
                  color: '#717680',
                  maxWidth: '540px',
                  margin: '0 auto 30px auto',
                  lineHeight: 1.65,
                  textAlign: 'center',
                }}
              >
                Our master artisans and workshop estimators in Rajkot will review your dimensions, room layout, and solid wood specifications. We will send you an official quotation within 24 working hours.
              </p>

              <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <a
                  href={`https://wa.me/917600320003?text=${encodeURIComponent(`Namaste Home Decor Furniture! I submitted custom quotation #${submittedQuote.quoteNumber} for ${roomType} (${dimensions}). Please confirm receipt.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', fontSize: '14px' }}
                >
                  <i className="fa-brands fa-whatsapp" style={{ color: '#25D366', fontSize: '18px' }}></i>
                  <span>Fast-Track on WhatsApp</span>
                </a>
                <button
                  onClick={() => setSubmittedQuote(null)}
                  className="btn-secondary"
                  style={{ padding: '12px 24px', fontSize: '14px' }}
                >
                  Submit Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <div className="quote-form-card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E6E1D8', padding: '36px' }}>
              {error && (
                <div style={{ backgroundColor: '#FDF2F2', border: '1px solid #F04438', color: '#9E3535', padding: '14px', borderRadius: '6px', marginBottom: '24px', fontSize: '14px' }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Section 1: Client Details */}
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#14161B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '14px' }}>
                    1. Client Contact Particulars
                  </h3>
                  <div className="quote-form-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Full Name *</label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Vikramaditya Singhania"
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Email Address *</label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="client@sanctuary.in"
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Phone / WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Timber & Architectural Spec */}
                <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#14161B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '14px' }}>
                    2. Timber & Architectural Specifications
                  </h3>
                  <div className="quote-form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Sanctuary / Room Type *</label>
                      <select
                        value={roomType}
                        onChange={(e) => setRoomType(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px', background: '#FFFFFF' }}
                      >
                        <option value="Grand Dining Room">Grand Dining Room</option>
                        <option value="Living Sanctuary & Majlis">Living Sanctuary & Majlis</option>
                        <option value="Master Bedroom Suite">Master Bedroom Suite</option>
                        <option value="Courtyard & Heritage Jhulla">Courtyard & Heritage Jhulla (Swing)</option>
                        <option value="Executive Study & Library">Executive Study & Library</option>
                        <option value="Commercial / Boutique Hotel">Commercial / Boutique Hotel</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Timber Specie *</label>
                      <select
                        value={woodType}
                        onChange={(e) => setWoodType(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px', background: '#FFFFFF' }}
                      >
                        <option value="SAAGWOOD">Saagwood (Supreme Longevity & Carving Density)</option>
                        <option value="TEAKWOOD">Aged Indian Teakwood</option>
                        <option value="SHEESHAM">Pure Sheesham (Indian Rosewood)</option>
                        <option value="MANGO_WOOD">Kiln-Dried Seasoned Mango Wood</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Required Dimensions (L x W x H) *</label>
                      <input
                        type="text"
                        required
                        value={dimensions}
                        onChange={(e) => setDimensions(e.target.value)}
                        placeholder="e.g. 10 ft Length x 4 ft Width x 30 in Height"
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Hand-Rubbed Polish Tone</label>
                      <input
                        type="text"
                        value={finish}
                        onChange={(e) => setFinish(e.target.value)}
                        placeholder="e.g. Deep Walnut Matte / Natural Honey / Antique Distressed"
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Estimated Budget (INR - Optional)</label>
                      <input
                        type="number"
                        value={estimatedBudget}
                        onChange={(e) => setEstimatedBudget(e.target.value)}
                        placeholder="e.g. 150000"
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Reference Photo / Blueprint URL (Optional)</label>
                      <input
                        type="url"
                        value={referenceImageUrl}
                        onChange={(e) => setReferenceImageUrl(e.target.value)}
                        placeholder="https://drive.google.com/... or design image link"
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Notes & Instructions */}
                <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '20px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    Carving Motifs, Inlay Preferences & Specific Architectural Notes
                  </label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Describe desired brass inlays, live-edge requirements, fluted leg turnings, seating capacities, or special site installation conditions in Rajkot / Gujarat..."
                    style={{ width: '100%', padding: '12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
                  />
                </div>

                {/* Submit Action */}
                <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#717680', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="fa-solid fa-clock" style={{ color: '#B89C7D' }}></i> 24-Hour Response Guaranteed
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-brass"
                    style={{ padding: '14px 32px', fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer' }}
                  >
                    {loading ? 'Submitting...' : 'Submit Custom Furniture Inquiry'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
