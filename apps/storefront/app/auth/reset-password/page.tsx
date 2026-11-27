'use client';
import { API_BASE } from '../../config';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState<string>('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const t = searchParams.get('token');
    if (t) {
      setToken(t);
    } else {
      // Fallback: check window location
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const urlToken = params.get('token');
        if (urlToken) setToken(urlToken);
      }
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Password reset token is missing. Please request a new reset link.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please re-enter identical passwords.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to reset password.');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/auth/login?reset=success');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Could not reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-card"
      style={{
        width: '100%',
        maxWidth: '460px',
        backgroundColor: '#FFFFFF',
        borderRadius: '14px',
        border: '1px solid #E6E1D8',
        padding: '40px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.04)',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <span
          style={{
            fontSize: '11px',
            color: '#173F35',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            fontWeight: 700,
            backgroundColor: '#EAF2EE',
            padding: '4px 12px',
            borderRadius: '20px',
          }}
        >
          Security Credential Update
        </span>
        <h1 style={{ fontSize: '28px', color: '#14161B', fontWeight: 700, marginTop: '8px' }}>
          Set New Password
        </h1>
        <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '6px' }}>
          Create a secure, strong password for your Home Decor Furniture account.
        </p>
      </div>

      {!token && (
        <div
          style={{
            backgroundColor: '#FFFBEB',
            border: '1.5px solid #F59E0B',
            color: '#92400E',
            padding: '14px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '13px',
          }}
        >
          <strong>Notice:</strong> No reset token found in your link. If you arrived here directly, please{' '}
          <Link href="/auth/forgot-password" style={{ color: '#173F35', fontWeight: 700 }}>
            request a reset link
          </Link>.
        </div>
      )}

      {error && (
        <div
          style={{
            backgroundColor: '#FDF2F2',
            border: '1.5px solid #F04438',
            color: '#9E3535',
            padding: '14px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
          }}
        >
          <i className="fa-solid fa-circle-exclamation" style={{ fontSize: '16px', color: '#F04438', marginTop: '2px' }}></i>
          <div style={{ flex: 1, fontSize: '13px' }}>{error}</div>
        </div>
      )}

      {success ? (
        <div
          style={{
            backgroundColor: '#F0FBF4',
            border: '1.5px solid #25D366',
            color: '#166534',
            padding: '20px',
            borderRadius: '10px',
            textAlign: 'center',
          }}
        >
          <i className="fa-solid fa-circle-check" style={{ fontSize: '32px', color: '#25D366', marginBottom: '12px' }}></i>
          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: '#166534' }}>
            Password Reset Successfully!
          </h2>
          <p style={{ fontSize: '13px', color: '#4B5563', lineHeight: 1.5, marginBottom: '16px' }}>
            Your account password has been updated. You will now be redirected to the sign-in page.
          </p>
          <Link
            href="/auth/login?reset=success"
            className="btn-primary"
            style={{ display: 'inline-flex', padding: '10px 24px', fontSize: '13px' }}
          >
            Sign In Now
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
              New Password (min 8 characters) *
            </label>
            <div style={{ position: 'relative' }}>
              <i className="fa-solid fa-lock" style={{ position: 'absolute', left: '14px', top: '14px', color: '#8E95A2', fontSize: '13px' }}></i>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
              Confirm New Password *
            </label>
            <div style={{ position: 'relative' }}>
              <i className="fa-solid fa-lock" style={{ position: 'absolute', left: '14px', top: '14px', color: '#8E95A2', fontSize: '13px' }}></i>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                style={{ width: '100%', padding: '11px 40px 11px 38px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px', color: '#14161B' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !token}
            className="btn-primary"
            style={{ width: '100%', padding: '13px', marginTop: '6px', fontSize: '14px', justifyContent: 'center' }}
          >
            <span>{loading ? 'Updating Password...' : 'Save New Password'}</span>
            <i className="fa-solid fa-shield-halved" style={{ marginLeft: '8px' }}></i>
          </button>
        </form>
      )}

      <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#6B7280' }}>
        Remember your password?{' '}
        <Link href="/auth/login" style={{ color: '#173F35', fontWeight: 700 }}>
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FAF8F5' }}>
      <Navbar />
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px' }}>
        <Suspense fallback={<div style={{ textAlign: 'center', padding: '40px', color: '#6B7280' }}>Loading reset form...</div>}>
          <ResetPasswordContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
