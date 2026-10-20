'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE } from '../config';
import { ShieldCheck, UserCog, ArrowRight, Lock, Mail, AlertCircle } from 'lucide-react';
import logoLight from '../../public/images/varina-logo-light.png';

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

      localStorage.setItem('varina_admin_token', data.data.token);
      localStorage.setItem('varina_admin_user', JSON.stringify(data.data.user));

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
        backgroundColor: '#121316',
        backgroundImage: 'radial-gradient(ellipse at 50% 20%, rgba(129, 24, 18, 0.25) 0%, transparent 65%)',
        padding: '24px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#181A22',
          padding: '44px 36px',
          borderRadius: '20px',
          border: '1px solid #2F3544',
          boxShadow: '0 20px 60px rgba(0,0,0,0.65), 0 0 40px rgba(129, 24, 18, 0.15)',
        }}
      >
        {/* Brand Header */}
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-block', marginBottom: '16px' }}>
            <img
              src={logoLight.src}
              alt="Varina Furniture Since 1977"
              style={{ height: '76px', width: 'auto', display: 'block', margin: '0 auto' }}
            />
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(196, 164, 108, 0.12)',
              border: '1px solid rgba(196, 164, 108, 0.35)',
              borderRadius: '9999px',
              padding: '5px 16px',
              fontSize: '11px',
              fontWeight: 700,
              color: '#C4A46C',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '12px',
            }}
          >
            <i className="fa-solid fa-crown" style={{ fontSize: '11px' }}></i>
            <span>Management & Operations Portal</span>
          </div>
          <h1
            style={{
              fontSize: '22px',
              color: '#FAF8F5',
              fontWeight: 700,
            }}
          >
            Sign in to Your Account
          </h1>
          <p style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '6px' }}>
            Executive access for catalog, orders & bespoke commissions
          </p>
        </div>



        {error && (
          <div
            style={{
              backgroundColor: 'rgba(220, 38, 38, 0.15)',
              border: '1px solid #DC2626',
              color: '#FCA5A5',
              padding: '12px 14px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <i className="fa-solid fa-circle-exclamation" style={{ color: '#EF4444' }}></i>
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
                fontWeight: 600,
                color: '#C4A46C',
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
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6B7280', fontSize: '14px' }}
              ></i>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@varinafurniture.in"
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 38px',
                  border: '1px solid #2F3544',
                  borderRadius: '8px',
                  backgroundColor: '#13151B',
                  color: '#FAF8F5',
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
                fontWeight: 600,
                color: '#C4A46C',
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
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6B7280', fontSize: '14px' }}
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
                  border: '1px solid #2F3544',
                  borderRadius: '8px',
                  backgroundColor: '#13151B',
                  color: '#FAF8F5',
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
              backgroundColor: '#811812',
              backgroundImage: 'linear-gradient(135deg, #811812 0%, #68120D 100%)',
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
              border: '1px solid rgba(255,255,255,0.15)',
              boxShadow: '0 4px 16px rgba(129, 24, 18, 0.4)',
            }}
          >
            <span>{loading ? 'Authenticating Staff...' : 'Access Dashboard'}</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </form>
      </div>
    </div>
  );
}
