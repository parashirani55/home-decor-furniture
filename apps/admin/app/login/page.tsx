'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE, LIVE_STORE_URL } from '../config';
import logoLight from '../../public/images/home-decor-logo.png';
import heroBanner from '../../public/images/hero-banner.jpg';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Authentication failed. Please verify credentials.');
      }

      if (data.data.user.role === 'CUSTOMER') {
        throw new Error('Access denied: Customer accounts cannot access the administrative portal.');
      }

      localStorage.setItem('hdf_admin_token', data.data.token);
      localStorage.setItem('hdf_admin_user', JSON.stringify(data.data.user));

      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Authentication error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexWrap: 'wrap',
        backgroundColor: '#F5F7F6',
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* =========================================================
          LEFT PANEL: HERITAGE & ATELIER SHOWCASE (Desktop)
          ========================================================= */}
      <div
        className="login-hero-panel"
        style={{
          flex: '1 1 50%',
          minWidth: '380px',
          position: 'relative',
          backgroundColor: '#102D27',
          backgroundImage: `linear-gradient(135deg, rgba(16, 45, 39, 0.94) 0%, rgba(23, 63, 53, 0.88) 100%), url(${heroBanner.src})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#FFFFFF',
          padding: '60px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top: Brand Header */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(196, 154, 87, 0.4)',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <img
                src={logoLight.src}
                alt="Home Decor Furniture"
                style={{ height: '36px', width: 'auto', objectFit: 'contain' }}
              />
            </div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#FFFFFF' }}>
                Home Decor Furniture
              </div>
              <div style={{ fontSize: '11px', color: '#C49A57', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Since 1977 • Rajkot Workshop
              </div>
            </div>
          </div>
        </div>

        {/* Middle: Editorial Brand Statement */}
        <div style={{ maxWidth: '520px', margin: '40px 0' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(196, 154, 87, 0.15)',
              border: '1px solid rgba(196, 154, 87, 0.4)',
              borderRadius: '9999px',
              padding: '6px 14px',
              fontSize: '11px',
              fontWeight: 700,
              color: '#F3E5CA',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '18px',
            }}
          >
            <i className="fa-solid fa-crown" style={{ color: '#C49A57' }}></i>
            <span>We Furnish Your Dream</span>
          </div>

          <h2
            style={{
              fontSize: '32px',
              fontWeight: 800,
              lineHeight: 1.25,
              color: '#FFFFFF',
              marginBottom: '16px',
              letterSpacing: '-0.02em',
            }}
          >
            Bespoke Luxury Furniture & Workshop Operations
          </h2>

          <p
            style={{
              fontSize: '14px',
              color: '#C7D9D3',
              lineHeight: 1.65,
              marginBottom: '28px',
            }}
          >
            Centralized operations suite for our Rajkot workshop. Manage luxury catalogs, in-person customer reservations, bespoke quotes, and real-time inventory.
          </p>

          {/* Operational feature highlights */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#E8F2EE' }}>
              <i className="fa-solid fa-circle-check" style={{ color: '#C49A57', fontSize: '14px' }}></i>
              <span>285+ Handcrafted Solid Wood Catalog Items & Variants</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#E8F2EE' }}>
              <i className="fa-solid fa-circle-check" style={{ color: '#C49A57', fontSize: '14px' }}></i>
              <span>Direct Store Pickup Fulfillment (Rajkot Workshop)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#E8F2EE' }}>
              <i className="fa-solid fa-circle-check" style={{ color: '#C49A57', fontSize: '14px' }}></i>
              <span>Live Razorpay 256-Bit Cryptographic Settlement Sync</span>
            </div>
          </div>
        </div>

        {/* Bottom: Workshop Address & Status */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            paddingTop: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '12px',
            color: '#A7C2BA',
          }}
        >
          <div>
            📍 Opp. Shiv Krupa Weigh Bridge, Khad Pith Grass Market, Rajkot 360002
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: '9999px',
              padding: '3px 10px',
              fontSize: '11px',
              color: '#86EFAC',
              fontWeight: 600,
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#22C55E' }}></span>
            <span>Workshop Online</span>
          </div>
        </div>
      </div>

      {/* =========================================================
          RIGHT PANEL: REFINED EXECUTIVE SIGN-IN FORM
          ========================================================= */}
      <div
        className="login-form-panel"
        style={{
          flex: '1 1 50%',
          minWidth: '380px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 32px',
          backgroundColor: '#FFFFFF',
        }}
      >
        <div style={{ width: '100%', maxWidth: '420px' }}>
          {/* Mobile Logo (Visible on smaller screens) */}
          <div className="mobile-only-logo" style={{ textAlign: 'center', marginBottom: '24px' }}>
            <img
              src={logoLight.src}
              alt="Home Decor Furniture"
              style={{ height: '56px', width: 'auto', display: 'block', margin: '0 auto 12px' }}
            />
          </div>

          {/* Form Header */}
          <div style={{ marginBottom: '28px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#FDF9F2',
                border: '1px solid rgba(196, 154, 87, 0.4)',
                borderRadius: '9999px',
                padding: '4px 12px',
                fontSize: '10.5px',
                fontWeight: 700,
                color: '#C49A57',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '10px',
              }}
            >
              <i className="fa-solid fa-crown" style={{ fontSize: '10px' }}></i>
              <span>Management & Operations Portal</span>
            </div>

            <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#14161B', letterSpacing: '-0.02em', margin: 0 }}>
              Sign in to Your Account
            </h1>
            <p style={{ fontSize: '13px', color: '#64748B', marginTop: '6px', lineHeight: 1.5 }}>
              Enter authorized staff credentials to access the workshop dashboard.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div
              style={{
                backgroundColor: '#FEF2F2',
                border: '1px solid #FCA5A5',
                color: '#B91C1C',
                padding: '12px 14px',
                borderRadius: '8px',
                marginBottom: '22px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <i className="fa-solid fa-circle-exclamation" style={{ color: '#DC2626', fontSize: '15px' }}></i>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#173F35',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: '8px',
                }}
              >
                Staff Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <i
                  className="fa-solid fa-envelope"
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94A3B8',
                    fontSize: '14px',
                  }}
                ></i>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@varinafurniture.in"
                  style={{
                    width: '100%',
                    padding: '13px 14px 13px 42px',
                    border: '1.5px solid #CBD5E1',
                    borderRadius: '10px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '14px',
                    outline: 'none',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#173F35',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  Password
                </label>
                <a
                  href="https://wa.me/917600320003?text=Namaste%2C%20I%20need%20admin%20password%20recovery%20for%20Home%20Decor%20Furniture."
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '11.5px', color: '#C49A57', fontWeight: 600, textDecoration: 'none' }}
                >
                  Forgot Password?
                </a>
              </div>
              <div style={{ position: 'relative' }}>
                <i
                  className="fa-solid fa-lock"
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94A3B8',
                    fontSize: '14px',
                  }}
                ></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  style={{
                    width: '100%',
                    padding: '13px 44px 13px 42px',
                    border: '1.5px solid #CBD5E1',
                    borderRadius: '10px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '14px',
                    outline: 'none',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94A3B8',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '14px',
                    padding: '4px',
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  <i className={showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'}></i>
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '26px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#475569' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{
                    width: '16px',
                    height: '16px',
                    accentColor: '#173F35',
                    cursor: 'pointer',
                  }}
                />
                <span>Keep session active on this device</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                backgroundColor: '#173F35',
                backgroundImage: 'linear-gradient(135deg, #173F35 0%, #102D27 100%)',
                color: '#FFFFFF',
                padding: '15px 20px',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                cursor: loading ? 'not-allowed' : 'pointer',
                border: 'none',
                boxShadow: '0 4px 16px rgba(23, 63, 53, 0.28)',
                transition: 'all 0.22s ease',
              }}
            >
              <span>{loading ? 'Authenticating Staff...' : 'Access Dashboard'}</span>
              <i className="fa-solid fa-arrow-right" style={{ color: '#C49A57' }}></i>
            </button>
          </form>

          {/* Navigation link back to Storefront */}
          <div style={{ marginTop: '28px', paddingTop: '22px', borderTop: '1px solid #E5E9E7', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <a
              href={LIVE_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: '12px',
                color: '#173F35',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                textDecoration: 'none',
              }}
            >
              <i className="fa-solid fa-store" style={{ color: '#C49A57' }}></i>
              <span>Customer Storefront →</span>
            </a>

            <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <i className="fa-solid fa-shield-halved" style={{ color: '#247A50' }}></i>
              <span>256-Bit SSL Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
