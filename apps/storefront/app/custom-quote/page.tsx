'use client';
import { API_BASE } from '../config';

import React, { useState, useRef } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function CustomQuotePage() {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [roomType, setRoomType] = useState('Grand Dining Room');
  const [woodType, setWoodType] = useState('SAAGWOOD');
  const [finish, setFinish] = useState('Antique Dark Walnut Matte');
  const [dimensions, setDimensions] = useState('');
  const [fabricChoice, setFabricChoice] = useState('Belgian Linen Oatmeal');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [notes, setNotes] = useState('');

  // Image Upload States
  const [imageInputMode, setImageInputMode] = useState<'upload' | 'url'>('upload');
  const [referenceImageUrl, setReferenceImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [submittedQuote, setSubmittedQuote] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const processFile = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image file exceeds 10MB limit. Please choose a smaller photo.');
      return;
    }
    setError('');
    setSelectedFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setImagePreview(result);
      setReferenceImageUrl(result);
    };
    reader.onerror = () => {
      setError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleClearImage = () => {
    setImagePreview('');
    setReferenceImageUrl('');
    setSelectedFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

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
          referenceImageUrl: referenceImageUrl.trim() || undefined,
          referenceImages: referenceImageUrl.trim() ? [referenceImageUrl.trim()] : [],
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
                padding: '48px 36px',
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

              {/* Display Submitted Reference Image if Available */}
              {(submittedQuote.referenceImageUrl || imagePreview) && (
                <div
                  style={{
                    marginBottom: '24px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E6E1D8',
                    borderRadius: '12px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px',
                    maxWidth: '320px',
                  }}
                >
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#C49A57', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    <i className="fa-solid fa-image" style={{ marginRight: '6px' }}></i>
                    Attached Design Blueprint
                  </span>
                  <img
                    src={submittedQuote.referenceImageUrl || imagePreview}
                    alt="Custom Furniture Design Reference"
                    style={{
                      maxHeight: '180px',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                    }}
                  />
                </div>
              )}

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
                  onClick={() => {
                    setSubmittedQuote(null);
                    handleClearImage();
                  }}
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
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '5px' }}>Upholstery / Fabric Choice</label>
                      <input
                        type="text"
                        value={fabricChoice}
                        onChange={(e) => setFabricChoice(e.target.value)}
                        placeholder="e.g. Heavy Jacquard, Belgian Linen, Genuine Leather"
                        style={{ width: '100%', padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Reference Image / Blueprint Upload */}
                <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#14161B', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
                      3. Reference Photo, Sketch or Blueprint (Optional)
                    </h3>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => setImageInputMode('upload')}
                        style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          backgroundColor: imageInputMode === 'upload' ? '#173F35' : '#F1F5F9',
                          color: imageInputMode === 'upload' ? '#FFFFFF' : '#475569',
                          border: 'none',
                        }}
                      >
                        <i className="fa-solid fa-cloud-arrow-up" style={{ marginRight: '4px' }}></i>
                        Upload File
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageInputMode('url')}
                        style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          backgroundColor: imageInputMode === 'url' ? '#173F35' : '#F1F5F9',
                          color: imageInputMode === 'url' ? '#FFFFFF' : '#475569',
                          border: 'none',
                        }}
                      >
                        <i className="fa-solid fa-link" style={{ marginRight: '4px' }}></i>
                        Image URL
                      </button>
                    </div>
                  </div>

                  <p style={{ fontSize: '13px', color: '#717680', marginBottom: '12px' }}>
                    Upload a design photo, Pinterest link, CAD blueprint, or a room photo so our master artisans understand your custom style.
                  </p>

                  {imageInputMode === 'upload' ? (
                    <div>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/png,image/jpeg,image/webp,image/avif"
                        style={{ display: 'none' }}
                      />

                      {!imagePreview ? (
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          style={{
                            border: isDragging ? '2px dashed #173F35' : '2px dashed #CBD5E1',
                            borderRadius: '10px',
                            padding: '30px 20px',
                            textAlign: 'center',
                            backgroundColor: isDragging ? '#F0FDF4' : '#F8FAF9',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <div
                            style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '50%',
                              backgroundColor: 'rgba(196, 154, 87, 0.15)',
                              color: '#C49A57',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              margin: '0 auto 10px auto',
                              fontSize: '20px',
                            }}
                          >
                            <i className="fa-solid fa-camera"></i>
                          </div>
                          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#111827' }}>
                            Click to upload or drag & drop reference photo
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>
                            PNG, JPG, WebP up to 10MB (Architectural drawing, Pinterest inspiration, or space sketch)
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            padding: '12px 16px',
                            backgroundColor: '#F8FAF9',
                            border: '1px solid #CBD5E1',
                            borderRadius: '10px',
                          }}
                        >
                          <img
                            src={imagePreview}
                            alt="Custom Reference Preview"
                            style={{
                              width: '74px',
                              height: '74px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#FFFFFF',
                              flexShrink: 0,
                            }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827', wordBreak: 'break-all' }}>
                              {selectedFileName || 'Reference Design Image'}
                            </div>
                            <div style={{ fontSize: '11px', color: '#15803D', fontWeight: 600, marginTop: '2px' }}>
                              <i className="fa-solid fa-circle-check" style={{ marginRight: '4px' }}></i>
                              Photo ready to attach with inquiry
                            </div>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                style={{
                                  fontSize: '11px',
                                  padding: '3px 8px',
                                  borderRadius: '4px',
                                  border: '1px solid #CBD5E1',
                                  backgroundColor: '#FFFFFF',
                                  color: '#334155',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Change Photo
                              </button>
                              <button
                                type="button"
                                onClick={handleClearImage}
                                style={{
                                  fontSize: '11px',
                                  padding: '3px 8px',
                                  borderRadius: '4px',
                                  border: '1px solid #FECACA',
                                  backgroundColor: '#FEE2E2',
                                  color: '#B91C1C',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          type="url"
                          value={referenceImageUrl}
                          onChange={(e) => {
                            setReferenceImageUrl(e.target.value);
                            setImagePreview(e.target.value);
                          }}
                          placeholder="https://images.unsplash.com/... or Google Drive / Pinterest design link"
                          style={{ flex: 1, padding: '10px 12px', border: '1px solid #E6E1D8', borderRadius: '6px', fontSize: '13px' }}
                        />
                        {referenceImageUrl && (
                          <button
                            type="button"
                            onClick={handleClearImage}
                            style={{
                              padding: '0 12px',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#F8FAF9',
                              color: '#64748B',
                              fontSize: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      {referenceImageUrl && (
                        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={referenceImageUrl}
                            alt="URL Preview"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                            style={{
                              width: '64px',
                              height: '64px',
                              objectFit: 'cover',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                            }}
                          />
                          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                            Image link preview verified
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Section 4: Notes & Instructions */}
                <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '20px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    4. Carving Motifs, Inlay Preferences & Specific Architectural Notes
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
                <div style={{ borderTop: '1px solid #E6E1D8', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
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
