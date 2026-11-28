'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE } from '../config';
import logoLight from '../../public/images/home-decor-logo.png';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
        throw new Error(data.message || 'Authentication failed. Please check credentials.');
      }

      if (data.data.user.role === 'CUSTOMER') {
        throw new Error('Access denied: Customer accounts cannot access the administrative dashboard.');
      }

      localStorage.setItem('hdf_admin_token', data.data.token);
      localStorage.setItem('hdf_admin_user', JSON.stringify(data.data.user));

      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F5F7F6',
        backgroundImage: 'radial-gradient(circle at 50% 20%, rgba(23, 63, 53, 0.08) 0%, transparent 60%)',
        padding: '24px',
      }}
    >
      <div
        className="login-card-responsive"
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#FFFFFF',
          padding: '44px 36px',
          borderRadius: '20px',
          border: '1px solid #E5E9E7',
          boxShadow: '0 20px 50px -15px rgba(23, 63, 53, 0.12), 0 0 1px rgba(0,0,0,0.06)',
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-block', marginBottom: '16px' }}>
            <img
              src={logoLight.src}
              alt="Home Decor Furniture"
              style={{ height: '72px', width: 'auto', display: 'block', margin: '0 auto' }}
            />
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#FDF9F2',
              border: '1px solid rgba(196, 154, 87, 0.35)',
              borderRadius: '9999px',
              padding: '5px 16px',
              fontSize: '11px',
              fontWeight: 700,
              color: '#C49A57',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '14px',
            }}
          >
            <i className="fa-solid fa-crown" style={{ fontSize: '11px' }}></i>
            <span>Management & Operations Portal</span>
          </div>
          <h1
            style={{
              fontSize: '22px',
              color: '#14161B',
              fontWeight: 800,
            }}
          >
            Sign in to Your Account
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', marginTop: '6px' }}>
            Executive access for catalog, orders & bespoke commissions
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#FEE2E2',
              border: '1px solid #FCA5A5',
              color: '#B91C1C',
              padding: '12px 14px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <i className="fa-solid fa-circle-exclamation" style={{ color: '#DC2626' }}></i>
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '18px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 700,
                color: '#173F35',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '6px',
              }}
            >
              Staff Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <i
                className="fa-solid fa-envelope"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: '14px' }}
              ></i>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@homedecorfurniture.in"
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 38px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '26px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 700,
                color: '#173F35',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '6px',
              }}
            >
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <i
                className="fa-solid fa-lock"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: '14px' }}
              ></i>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 38px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              backgroundColor: '#173F35',
              backgroundImage: 'linear-gradient(135deg, #173F35 0%, #102D27 100%)',
              color: '#FFFFFF',
              padding: '14px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              border: 'none',
              boxShadow: '0 4px 16px rgba(23, 63, 53, 0.25)',
              transition: 'all 0.2s ease',
            }}
          >
            <span>{loading ? 'Authenticating Staff...' : 'Access Dashboard'}</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '12px', color: '#94A3B8' }}>
          <i className="fa-solid fa-shield-halved" style={{ color: '#247A50', marginRight: '6px' }}></i>
          <span>256-Bit SSL Encrypted Admin Gateway • Rajkot Workshop</span>
        </div>
      </div>
    </div>
  );
}
