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
        backgroundColor: '#FFFFFF',
        color: '#1D2026',
        textAlign: 'center',
        padding: '24px',
      }}
    >
      <h1 style={{ fontSize: '48px', fontWeight: 800, color: '#173F35', marginBottom: '12px' }}>404</h1>
      <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '16px' }}>Creation Not Found</h2>
      <p style={{ color: '#6B7280', maxWidth: '420px', marginBottom: '24px', fontSize: '14px' }}>
        The luxury furniture piece or collection you are seeking could not be found.
      </p>
      <Link
        href="/"
        style={{
          display: 'inline-block',
          backgroundColor: '#173F35',
          color: '#FFFFFF',
          padding: '12px 28px',
          borderRadius: '4px',
          fontWeight: 600,
          textDecoration: 'none',
          fontSize: '14px',
        }}
      >
        Return to Catalog
      </Link>
    </div>
  );
}
