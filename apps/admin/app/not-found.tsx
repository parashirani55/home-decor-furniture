'use client';

import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#121316',
        color: '#FAF8F5',
        textAlign: 'center',
        padding: '24px',
      }}
    >
      <h1 style={{ fontSize: '48px', fontWeight: 800, color: '#C4A46C', marginBottom: '12px' }}>404</h1>
      <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '16px' }}>Page Not Found</h2>
      <p style={{ color: '#9CA3AF', maxWidth: '420px', marginBottom: '24px', fontSize: '14px' }}>
        The requested administration module could not be located.
      </p>
      <Link
        href="/"
        style={{
          display: 'inline-block',
          backgroundColor: '#811812',
          color: '#FFFFFF',
          padding: '12px 28px',
          borderRadius: '4px',
          fontWeight: 600,
          textDecoration: 'none',
          fontSize: '14px',
        }}
      >
        Return to Dashboard
      </Link>
    </div>
  );
}
