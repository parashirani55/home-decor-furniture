'use client';
import { API_BASE } from '../../config';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [devResetUrl, setDevResetUrl] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not process request.');
      }

      setSubmitted(true);
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit password reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FAF8F5' }}>
      <Navbar />

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px' }}>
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
              Account Security
            </span>
            <h1 style={{ fontSize: '28px', color: '#14161B', fontWeight: 700, marginTop: '8px' }}>
              Reset Password
            </h1>
            <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '6px' }}>
              Enter your registered email address to receive password reset instructions.
            </p>
          </div>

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

          {submitted ? (
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: '#EAF2EE',
                  color: '#173F35',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 18px',
                  fontSize: '22px',
                }}
              >
                <i className="fa-solid fa-paper-plane"></i>
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#14161B', marginBottom: '8px' }}>
                Check Your Inbox
              </h3>
              <p style={{ fontSize: '13px', color: '#4B5563', lineHeight: 1.6, marginBottom: '22px' }}>
                If an account exists with <strong>{email}</strong>, we have sent a secure link to reset your password.
                The link expires in 60 minutes.
              </p>

              {devResetUrl && (
                <div style={{ backgroundColor: '#FAF8F5', border: '1px solid #C49A57', padding: '14px', borderRadius: '8px', marginBottom: '20px', textAlign: 'left' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#C49A57', textTransform: 'uppercase', marginBottom: '4px' }}>
                    Direct Reset Link:
                  </div>
                  <Link href={devResetUrl} style={{ fontSize: '12px', color: '#173F35', wordBreak: 'break-all', fontWeight: 600 }}>
                    Proceed to Reset Password →
                  </Link>
                </div>
              )}

              <Link
                href="/auth/login"
                className="btn-primary"
                style={{ width: '100%', padding: '12px', justifyContent: 'center' }}
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                  Registered Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <i
                    className="fa-solid fa-envelope"
                    style={{ position: 'absolute', left: '14px', top: '14px', color: '#8E95A2', fontSize: '13px' }}
                  ></i>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 38px',
                      border: '1px solid #D4CFC7',
                      borderRadius: '6px',
                      fontSize: '13px',
                      color: '#14161B',
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ width: '100%', padding: '13px', marginTop: '6px', fontSize: '14px', justifyContent: 'center' }}
              >
                <span>{loading ? 'Verifying...' : 'Send Reset Instructions'}</span>
                <i className="fa-solid fa-arrow-right" style={{ marginLeft: '8px' }}></i>
              </button>
            </form>
          )}

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#6B7280' }}>
            Remembered your password?{' '}
            <Link href="/auth/login" style={{ color: '#173F35', fontWeight: 700 }}>
              Sign In
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
