'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function DownloadAppPage() {
  const [activeTab, setActiveTab] = useState<'app' | 'test'>('app');
  const [qrMode, setQrMode] = useState<'apk' | 'expo'>('apk');
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);

  // Live Testing Console State
  const [apiTesting, setApiTesting] = useState(false);
  const [apiTestResult, setApiTestResult] = useState<any>(null);
  const [testQuoteName, setTestQuoteName] = useState('Android Dev Tester');
  const [testQuotePhone, setTestQuotePhone] = useState('9876543210');
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [submittedQuoteData, setSubmittedQuoteData] = useState<any>(null);

  const apkFileName = 'varina-furniture-v1.0.0.apk';
  const apkDownloadUrl = `/downloads/${apkFileName}`;

  const handleDownloadApk = () => {
    setDownloading(true);
    setDownloadStatus('checking');

    // Attempt direct download from storefront public downloads
    const link = document.createElement('a');
    link.href = apkDownloadUrl;
    link.download = apkFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      setDownloading(false);
      setDownloadStatus('started');
    }, 1200);
  };

  // Test Live Backend Connection
  const handleTestBackend = async () => {
    setApiTesting(true);
    setApiTestResult(null);
    const start = performance.now();
    try {
      const res = await fetch('https://varina-api.onrender.com/api/v1/cms/banners', { cache: 'no-store' });
      const data = await res.json();
      const elapsed = Math.round(performance.now() - start);
      setApiTestResult({
        ok: res.ok,
        status: res.status,
        latencyMs: elapsed,
        dataCount: Array.isArray(data.data) ? data.data.length : 0,
        banners: data.data,
      });
    } catch (err: any) {
      setApiTestResult({
        ok: false,
        error: err.message,
      });
    } finally {
      setApiTesting(false);
    }
  };

  // Test Custom Inquiry Submission
  const handleTestSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingQuote(true);
    setSubmittedQuoteData(null);
    try {
      const res = await fetch('https://varina-api.onrender.com/api/v1/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: testQuoteName.trim() || 'Android Client',
          customerEmail: `android-test-${Date.now()}@varinafurniture.in`,
          customerPhone: testQuotePhone.trim() || '9876543210',
          roomType: 'Royal Suite Atelier',
          woodType: 'Solid Seasoned Saagwood',
          dimensions: '72 x 36 x 30 in',
          notes: 'Test bespoke enquiry submitted from Varina Furniture Android Hub.',
        }),
      });
      const data = await res.json();
      if (!res.ok || data.success === false) throw new Error(data.message || 'Submission failed');
      setSubmittedQuoteData(data.data);
    } catch (err: any) {
      alert('Inquiry Test Error: ' + err.message);
    } finally {
      setSubmittingQuote(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#FAF8F5', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1 }}>
        {/* HERO SECTION */}
        <section
          style={{
            background: 'linear-gradient(135deg, #141111 0%, #241818 45%, #100C0C 100%)',
            color: '#FFFFFF',
            padding: '70px 20px 60px',
            position: 'relative',
            overflow: 'hidden',
            borderBottom: '3px solid #811812',
          }}
        >
          {/* Subtle Ambient Radial Glow */}
          <div
            style={{
              position: 'absolute',
              top: '-10%',
              right: '-5%',
              width: '550px',
              height: '550px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(61, 220, 132, 0.18) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {/* Top Switcher */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '24px' }}>
              <button
                onClick={() => setActiveTab('app')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: activeTab === 'app' ? '#811812' : 'rgba(255, 255, 255, 0.08)',
                  color: '#FFFFFF',
                  border: activeTab === 'app' ? '1px solid #3DDC84' : '1px solid rgba(255, 255, 255, 0.15)',
                  padding: '10px 22px',
                  borderRadius: '9999px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                  boxShadow: activeTab === 'app' ? '0 4px 16px rgba(61, 220, 132, 0.3)' : 'none',
                }}
              >
                <i className="fa-brands fa-android" style={{ color: '#3DDC84', fontSize: '15px' }}></i>
                <span>Android Mobile App & APK</span>
              </button>

              <button
                onClick={() => setActiveTab('test')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: activeTab === 'test' ? '#811812' : 'rgba(255, 255, 255, 0.08)',
                  color: '#FFFFFF',
                  border: activeTab === 'test' ? '1px solid #C4A46C' : '1px solid rgba(255, 255, 255, 0.15)',
                  padding: '10px 20px',
                  borderRadius: '9999px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                }}
              >
                <i className="fa-solid fa-vial-circle-check" style={{ color: '#C4A46C' }}></i>
                <span>Live Admin Sync & API Test Console</span>
              </button>
            </div>

            {/* TAB 1: ANDROID LIVE RUN & APK */}
            {activeTab === 'app' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '44px', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '18px', marginBottom: '20px' }}>
                    <div
                      style={{
                        width: '78px',
                        height: '78px',
                        borderRadius: '20px',
                        overflow: 'hidden',
                        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.55), 0 0 0 2px rgba(196, 164, 108, 0.65)',
                        flexShrink: 0,
                        backgroundColor: '#171212',
                      }}
                    >
                      <img
                        src="/varina-app-icon.png"
                        alt="Varina Furniture Official App Icon"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(61, 220, 132, 0.15)', border: '1px solid rgba(61, 220, 132, 0.4)', padding: '5px 12px', borderRadius: '9999px', marginBottom: '8px' }}>
                        <i className="fa-brands fa-android" style={{ color: '#3DDC84', fontSize: '13px' }}></i>
                        <span style={{ color: '#3DDC84', fontSize: '11px', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                          Android Edition • in.varinafurniture.app • v1.0.0
                        </span>
                      </div>
                      <h1 style={{ fontSize: 'clamp(24px, 3.8vw, 38px)', fontWeight: 800, lineHeight: 1.15, margin: 0, color: '#FAF8F5' }}>
                        Varina Furniture for Android
                      </h1>
                    </div>
                  </div>

                  <p style={{ fontSize: '15px', color: '#D1C7BD', lineHeight: 1.6, marginBottom: '26px', maxWidth: '540px' }}>
                    Run the actual Varina Furniture mobile application directly on your Android phone with our brand-new 3D gold embossed icon and luxury dual-ring preloader. Browse 285+ solid Saagwood collections, submit custom furniture quotations, and place Cash on Delivery workshop store pickup orders connected directly to the live cloud backend.
                  </p>

                  {/* Primary Mobile Launch Actions */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', marginBottom: '26px' }}>
                    <button
                      onClick={handleDownloadApk}
                      style={{
                        backgroundColor: '#811812',
                        color: '#FFFFFF',
                        padding: '16px 26px',
                        borderRadius: '10px',
                        fontSize: '15px',
                        fontWeight: 700,
                        border: 'none',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '10px',
                        boxShadow: '0 8px 24px rgba(129, 24, 18, 0.45)',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#9E1F18')}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#811812')}
                    >
                      <i className="fa-brands fa-android" style={{ color: '#3DDC84', fontSize: '18px' }}></i>
                      <span>{downloading ? 'Preparing APK...' : 'Download Android APK (.apk)'}</span>
                    </button>

                    <a
                      href="https://expo.dev/artifacts/eas/Egdmv35BKEkw6oEY0d_WOcrqELW0FT8avq2OzbJeTuA.apk"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        backgroundColor: 'rgba(196, 164, 108, 0.15)',
                        color: '#E5D3B3',
                        padding: '16px 20px',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        border: '1px solid rgba(196, 164, 108, 0.4)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(196, 164, 108, 0.28)')}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'rgba(196, 164, 108, 0.15)')}
                    >
                      <i className="fa-solid fa-cloud-arrow-down" style={{ color: '#C4A46C' }}></i>
                      <span>Cloud CDN Mirror</span>
                    </a>

                    <a
                      href="#instructions"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.08)',
                        color: '#FAF8F5',
                        padding: '16px 20px',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: 600,
                        textDecoration: 'none',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span>Installation Steps</span>
                      <i className="fa-solid fa-arrow-down" style={{ fontSize: '12px' }}></i>
                    </a>
                  </div>

                  {downloadStatus === 'started' && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '12px 16px',
                        backgroundColor: 'rgba(36, 122, 80, 0.25)',
                        border: '1px solid rgba(36, 122, 80, 0.5)',
                        borderRadius: '8px',
                        color: '#4ADE80',
                        fontSize: '13px',
                        marginBottom: '18px',
                      }}
                    >
                      <i className="fa-solid fa-circle-check" style={{ fontSize: '18px' }}></i>
                      <span>
                        <strong>APK Download initiated!</strong> Check your browser downloads for <code>{apkFileName}</code>.
                      </span>
                    </div>
                  )}

                  {/* Android Specs Badges */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', fontSize: '12px', color: '#9CA3AF' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <i className="fa-solid fa-circle-check" style={{ color: '#3DDC84' }}></i>
                      <span>Package: in.varinafurniture.app</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <i className="fa-solid fa-mobile-screen" style={{ color: '#C4A46C' }}></i>
                      <span>Android 8.0 to Android 15</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <i className="fa-solid fa-bolt" style={{ color: '#60A5FA' }}></i>
                      <span>Live Render Cloud API</span>
                    </div>
                  </div>
                </div>

                {/* Instant Live Run via Expo Mobile Card */}
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '16px',
                      padding: '26px',
                      textAlign: 'center',
                      boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)',
                      maxWidth: '340px',
                      width: '100%',
                      border: '2px solid rgba(61, 220, 132, 0.4)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '10px' }}>
                      <i className="fa-brands fa-android" style={{ color: '#3DDC84', fontSize: '20px' }}></i>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#171212' }}>Scan & Install on Mobile</span>
                    </div>

                    {/* Toggle QR Mode */}
                    <div style={{ display: 'flex', background: '#F0ECE6', borderRadius: '8px', padding: '3px', marginBottom: '14px' }}>
                      <button
                        type="button"
                        onClick={() => setQrMode('apk')}
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          backgroundColor: qrMode === 'apk' ? '#811812' : 'transparent',
                          color: qrMode === 'apk' ? '#FFFFFF' : '#6B7280',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        Camera APK Scan
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrMode('expo')}
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          backgroundColor: qrMode === 'expo' ? '#811812' : 'transparent',
                          color: qrMode === 'expo' ? '#FFFFFF' : '#6B7280',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        Expo Go App
                      </button>
                    </div>

                    <div style={{ padding: '12px', background: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9', marginBottom: '14px' }}>
                      <img
                        src={qrMode === 'apk' ? '/apk-qr.png' : '/expo-qr.png'}
                        alt={qrMode === 'apk' ? 'Scan to download APK' : 'Scan QR code with Expo Go'}
                        style={{ width: '220px', height: '220px', display: 'block', margin: '0 auto', objectFit: 'contain' }}
                      />
                    </div>

                    <div style={{ fontSize: '12px', color: '#4B5563', lineHeight: 1.5, marginBottom: '14px' }}>
                      {qrMode === 'apk' ? (
                        <>
                          Scan with your <strong>Android Camera</strong> to directly download and install <code>varina-furniture-v1.0.0.apk</code> directly on your device.
                        </>
                      ) : (
                        <>
                          Open <strong>Expo Go</strong> on your Android phone and scan this QR code to launch Varina Furniture with live backend connectivity!
                        </>
                      )}
                    </div>

                    {qrMode === 'apk' ? (
                      <a
                        href="/downloads/varina-furniture-v1.0.0.apk"
                        download="varina-furniture-v1.0.0.apk"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          backgroundColor: '#811812',
                          color: '#FFFFFF',
                          padding: '10px 16px',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: 700,
                          textDecoration: 'none',
                          width: '100%',
                        }}
                      >
                        <i className="fa-solid fa-download" style={{ color: '#3DDC84' }}></i>
                        <span>Direct File Link (.apk)</span>
                      </a>
                    ) : (
                      <a
                        href="https://play.google.com/store/apps/details?id=host.exp.exponent"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          backgroundColor: '#1E1616',
                          color: '#FFFFFF',
                          padding: '10px 16px',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: 700,
                          textDecoration: 'none',
                          width: '100%',
                        }}
                      >
                        <i className="fa-brands fa-google-play" style={{ color: '#3DDC84' }}></i>
                        <span>Get Free Expo Go on Play Store</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: LIVE TESTING CONSOLE */}
            {activeTab === 'test' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '36px' }}>
                <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '14px', padding: '28px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#FFFFFF', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <i className="fa-solid fa-server" style={{ color: '#3DDC84' }}></i>
                    <span>Live Backend Health Ping</span>
                  </h3>
                  <p style={{ fontSize: '13px', color: '#D1C7BD', marginBottom: '20px', lineHeight: 1.5 }}>
                    Test that the cloud API powering the mobile application is active and reachable from Android devices.
                  </p>

                  <button
                    onClick={handleTestBackend}
                    disabled={apiTesting}
                    style={{
                      backgroundColor: '#811812',
                      color: '#FFFFFF',
                      padding: '12px 22px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      border: 'none',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '18px',
                    }}
                  >
                    {apiTesting ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin"></i> Testing Connection...
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-bolt"></i> Ping Live Cloud API
                      </>
                    )}
                  </button>

                  {apiTestResult && (
                    <div
                      style={{
                        padding: '14px',
                        borderRadius: '8px',
                        backgroundColor: apiTestResult.ok ? 'rgba(36, 122, 80, 0.2)' : 'rgba(217, 45, 32, 0.2)',
                        border: apiTestResult.ok ? '1px solid rgba(36, 122, 80, 0.5)' : '1px solid rgba(217, 45, 32, 0.5)',
                        fontSize: '12px',
                        color: apiTestResult.ok ? '#4ADE80' : '#F87171',
                      }}
                    >
                      {apiTestResult.ok ? (
                        <div>
                          <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                            <i className="fa-solid fa-circle-check"></i> Cloud Backend Online & Connected!
                          </div>
                          <div>Status: HTTP {apiTestResult.status} OK • Latency: {apiTestResult.latencyMs} ms</div>
                          <div>Catalog Collections: {apiTestResult.dataCount} active master banners loaded</div>
                        </div>
                      ) : (
                        <div>
                          <i className="fa-solid fa-circle-exclamation"></i> Error: {apiTestResult.error}
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', fontSize: '12px', color: '#9CA3AF' }}>
                    <div>Production URL: <code>https://varina-api.onrender.com/api/v1</code></div>
                  </div>
                </div>

                <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '14px', padding: '28px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#FFFFFF', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <i className="fa-solid fa-compass-drafting" style={{ color: '#C4A46C' }}></i>
                    <span>Live Custom Enquiry & Admin Sync Test</span>
                  </h3>
                  <p style={{ fontSize: '13px', color: '#D1C7BD', marginBottom: '16px', lineHeight: 1.5 }}>
                    Submit a test quotation enquiry right now and verify that it appears instantly on the Admin Dashboard at <strong>https://varina-admin.vercel.app/</strong>!
                  </p>

                  <form onSubmit={handleTestSubmitQuote} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                      <input
                        type="text"
                        value={testQuoteName}
                        onChange={(e) => setTestQuoteName(e.target.value)}
                        placeholder="Client Name"
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.2)', backgroundColor: 'rgba(255, 255, 255, 0.08)', color: '#FFFFFF', fontSize: '13px', outline: 'none' }}
                      />
                    </div>
                    <div>
                      <input
                        type="tel"
                        value={testQuotePhone}
                        onChange={(e) => setTestQuotePhone(e.target.value)}
                        placeholder="Phone Number"
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.2)', backgroundColor: 'rgba(255, 255, 255, 0.08)', color: '#FFFFFF', fontSize: '13px', outline: 'none' }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingQuote}
                      style={{
                        backgroundColor: '#C4A46C',
                        color: '#171212',
                        padding: '12px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: 700,
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                      }}
                    >
                      {submittingQuote ? (
                        <>
                          <i className="fa-solid fa-spinner fa-spin"></i> Submitting to Live Cloud...
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-paper-plane"></i> Submit Test Custom Enquiry
                        </>
                      )}
                    </button>
                  </form>

                  {submittedQuoteData && (
                    <div
                      style={{
                        marginTop: '16px',
                        padding: '14px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(36, 122, 80, 0.25)',
                        border: '1px solid rgba(36, 122, 80, 0.5)',
                        color: '#4ADE80',
                        fontSize: '12px',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px' }}>
                        🎉 Enquiry Generated: #{submittedQuoteData.quoteNumber || submittedQuoteData.id}
                      </div>
                      <div style={{ marginBottom: '10px' }}>
                        Client: {submittedQuoteData.customerName} • Status: {submittedQuoteData.status || 'PENDING'}
                      </div>
                      <a
                        href="https://varina-admin.vercel.app/"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          color: '#FFFFFF',
                          backgroundColor: '#811812',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          fontWeight: 700,
                          textDecoration: 'none',
                          fontSize: '11px',
                        }}
                      >
                        <span>Open Admin Dashboard to View</span> →
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ANDROID FEATURES SECTION */}
        <section style={{ padding: '80px 20px', backgroundColor: '#FFFFFF' }}>
          <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '56px' }}>
              <div style={{ color: '#811812', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                Mobile Architecture & Features
              </div>
              <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#1D2026', marginBottom: '12px' }}>
                Dedicated Android Furniture Shopping Experience
              </h2>
              <p style={{ fontSize: '15px', color: '#6B7280', maxWidth: '640px', margin: '0 auto' }}>
                Engineered with React Native / Expo, native gesture controls, smooth transitions, and persistent storage.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '26px' }}>
              <div style={{ padding: '28px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#811812', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '18px' }}>
                  <i className="fa-solid fa-couch"></i>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: '#1D2026' }}>285+ Master Collections</h3>
                <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>
                  Browse authentic dining tables, chairs, suites, beds, wardrobes, and royal jhullas organized by categories.
                </p>
              </div>

              <div style={{ padding: '28px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#811812', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '18px' }}>
                  <i className="fa-solid fa-magnifying-glass"></i>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: '#1D2026' }}>Live Search & Filters</h3>
                <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>
                  Instant search bar with auto-clear, keyword filtering by timber type, and responsive result cards.
                </p>
              </div>

              <div style={{ padding: '28px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#811812', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '18px' }}>
                  <i className="fa-solid fa-images"></i>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: '#1D2026' }}>Touch Product Galleries</h3>
                <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>
                  High-resolution photo carousels with smooth swipe gestures, dimensions, wood details, and workshop pickup badge.
                </p>
              </div>

              <div style={{ padding: '28px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#811812', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '18px' }}>
                  <i className="fa-solid fa-compass-drafting"></i>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: '#1D2026' }}>Custom Bespoke Enquiries</h3>
                <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>
                  Commission custom dimensions and timbers. Requests immediately sync to the Admin Dashboard.
                </p>
              </div>

              <div style={{ padding: '28px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#811812', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '18px' }}>
                  <i className="fa-solid fa-bag-shopping"></i>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: '#1D2026' }}>Shopping Bag & Cart</h3>
                <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>
                  Add products, adjust quantities, calculate totals with reliable local persistence that survives phone restarts.
                </p>
              </div>

              <div style={{ padding: '28px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#811812', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '18px' }}>
                  <i className="fa-solid fa-hand-holding-dollar"></i>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: '#1D2026' }}>Cash on Delivery / Pickup Orders</h3>
                <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>
                  Store Pickup fulfillment with Cash on Delivery / Store Pickup Payment upon inspecting timber at the Rajkot workshop.
                </p>
              </div>

              <div style={{ padding: '28px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#811812', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '18px' }}>
                  <i className="fa-solid fa-clock-rotate-left"></i>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: '#1D2026' }}>Order Tracking</h3>
                <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>
                  Real-time status updates on past orders with item breakdown and fulfillment status.
                </p>
              </div>

              <div style={{ padding: '28px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#811812', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '18px' }}>
                  <i className="fa-solid fa-user-shield"></i>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: '#1D2026' }}>Client Authentication</h3>
                <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>
                  Sign in or register. Newly registered accounts appear directly in the Website Users tab of the Admin Panel.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* STEP BY STEP INSTALLATION GUIDE */}
        <section id="instructions" style={{ padding: '70px 20px', backgroundColor: '#FAF8F5', borderTop: '1px solid #E8E2D9' }}>
          <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E8E2D9', padding: '36px', boxShadow: '0 4px 16px rgba(0,0,0,0.04)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1D2026', marginBottom: '22px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="fa-brands fa-android" style={{ color: '#3DDC84' }}></i>
                <span>How to Install and Test the Android App</span>
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                {/* Method 1: Instant Run with Expo Go */}
                <div style={{ padding: '18px', backgroundColor: 'rgba(61, 220, 132, 0.08)', borderLeft: '4px solid #3DDC84', borderRadius: '6px' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                    Method 1: Instant Mobile Run (Recommended — No Build Delay)
                  </h4>
                  <ol style={{ paddingLeft: '18px', fontSize: '13px', color: '#4B5563', lineHeight: 1.6 }}>
                    <li>Open <strong>Google Play Store</strong> on your Android phone and install <strong>Expo Go</strong>.</li>
                    <li>Connect your phone to the same Wi-Fi network or mobile data.</li>
                    <li>Open Expo Go and tap <strong>“Scan QR code”</strong>, then point your camera at the QR code above.</li>
                    <li>The Varina Furniture mobile app will open immediately on your device!</li>
                  </ol>
                </div>

                {/* Method 2: Standalone APK Installation */}
                <div style={{ padding: '18px', backgroundColor: '#FAF8F5', borderLeft: '4px solid #811812', borderRadius: '6px' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                    Method 2: Standalone Android APK (.apk)
                  </h4>
                  <ol style={{ paddingLeft: '18px', fontSize: '13px', color: '#4B5563', lineHeight: 1.6 }}>
                    <li>Download the <code>{apkFileName}</code> to your Android phone.</li>
                    <li>Open your phone's <strong>Downloads</strong> or <strong>Files</strong> app and tap the <code>.apk</code> file.</li>
                    <li>If Android displays a prompt saying <em>“Install unknown apps”</em>, tap <strong>Settings</strong> and enable <strong>“Allow from this source”</strong>.</li>
                    <li>Tap <strong>Install</strong> and then open <strong>Varina Furniture</strong> from your home screen.</li>
                    <li>Log in or browse the catalog, submit a custom quote, and verify the record appears live on <strong>https://varina-admin.vercel.app/</strong>!</li>
                  </ol>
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
