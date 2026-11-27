'use client';
import { API_BASE } from '../../config';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState<string>('/account');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const r = params.get('redirect');
      if (r) setRedirectUrl(r);
      if (params.get('reset') === 'success') {
        setSuccessMsg('Your password has been successfully updated. Please sign in with your new password.');
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!password) {
      setError('Please enter your account password.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invalid email or password.');
      }

      setSuccessMsg('Sign in successful! Redirecting...');
      localStorage.setItem('hdf_token', data.data.token);
      localStorage.setItem('hdf_user', JSON.stringify(data.data.user));

      // Trigger custom storage event so navbar updates instantly
      window.dispatchEvent(new Event('authChanged'));

      setTimeout(() => {
        router.push(redirectUrl);
      }, 700);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FAF8F5' }}>
      <Navbar />

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px' }}>
        <div className="auth-card" style={{ width: '100%', maxWidth: '460px', backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E6E1D8', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.04)' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <span style={{ fontSize: '11px', color: '#173F35', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, backgroundColor: '#EAF2EE', padding: '4px 12px', borderRadius: '20px' }}>
              Home Decor Client Portal
            </span>
            <h1 style={{ fontSize: '28px', color: '#14161B', fontWeight: 700, marginTop: '8px' }}>
              Sign In
            </h1>
            <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '6px' }}>
              Access your orders, custom inquiries, and account details.
            </p>
          </div>

          {/* Checkout Required Notice */}
          {redirectUrl.includes('checkout') && (
            <div style={{ backgroundColor: '#EAF2EE', border: '1.5px solid #173F35', color: '#173F35', padding: '14px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <i className="fa-solid fa-lock" style={{ fontSize: '16px', color: '#173F35', marginTop: '2px' }}></i>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '13px', marginBottom: '2px' }}>Sign In Required for Checkout</strong>
                <span style={{ fontSize: '12px' }}>Please sign in to complete your store pickup reservation. Your cart items are saved.</span>
              </div>
            </div>
          )}

          {/* Validation & Error Alert */}
          {error && (
            <div style={{ backgroundColor: '#FDF2F2', border: '1.5px solid #F04438', color: '#9E3535', padding: '14px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <i className="fa-solid fa-circle-exclamation" style={{ fontSize: '16px', color: '#F04438', marginTop: '2px' }}></i>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '13px', marginBottom: '2px' }}>Authentication Error</strong>
                <span style={{ fontSize: '12px' }}>{error}</span>
              </div>
            </div>
          )}

          {/* Success Alert */}
          {successMsg && (
            <div style={{ backgroundColor: '#F0FBF4', border: '1.5px solid #25D366', color: '#166534', padding: '14px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <i className="fa-solid fa-circle-check" style={{ fontSize: '16px', color: '#25D366', marginTop: '2px' }}></i>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '13px', marginBottom: '2px' }}>Welcome Back</strong>
                <span style={{ fontSize: '12px' }}>{successMsg}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <i className="fa-solid fa-envelope" style={{ position: 'absolute', left: '14px', top: '14px', color: '#8E95A2', fontSize: '13px' }}></i>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  style={{ width: '100%', padding: '11px 14px 11px 38px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px', color: '#14161B' }}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#14161B' }}>
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  style={{ fontSize: '12px', color: '#173F35', fontWeight: 600, textDecoration: 'none' }}
                >
                  Forgot Password?
                </Link>
              </div>
              <div style={{ position: 'relative' }}>
                <i className="fa-solid fa-lock" style={{ position: 'absolute', left: '14px', top: '14px', color: '#8E95A2', fontSize: '13px' }}></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  style={{ width: '100%', padding: '11px 40px 11px 38px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px', color: '#14161B' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer' }}
                >
                  <i className={showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'}></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ width: '100%', padding: '13px', marginTop: '6px', fontSize: '14px', justifyContent: 'center' }}
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <i className="fa-solid fa-arrow-right" style={{ marginLeft: '8px' }}></i>
            </button>
          </form>

          {/* Workshop Support Info */}
          <div style={{ marginTop: '24px', padding: '14px', backgroundColor: '#FAF8F5', borderRadius: '8px', border: '1px solid #E6E1D8', textAlign: 'center', fontSize: '12px', color: '#6B7280' }}>
            <span>Need assistance with your account? Contact our Rajkot workshop at{' '}
              <a href="tel:+917600320003" style={{ color: '#173F35', fontWeight: 600, textDecoration: 'none' }}>
                +91 76003 20003
              </a>
            </span>
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#6B7280' }}>
            Need an account?{' '}
            <Link
              href={redirectUrl && redirectUrl !== '/account' ? `/auth/register?redirect=${encodeURIComponent(redirectUrl)}` : '/auth/register'}
              style={{ color: '#173F35', fontWeight: 700 }}
            >
              Create Account
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
