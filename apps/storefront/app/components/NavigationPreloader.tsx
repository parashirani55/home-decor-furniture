'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function NavigationPreloader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Stop preloader when route finishes loading
  useEffect(() => {
    if (loading) {
      setProgress(100);
      const timer = setTimeout(() => {
        setLoading(false);
        setProgress(0);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [pathname, searchParams]);

  // Intercept all internal link clicks to trigger instant preloader
  useEffect(() => {
    let progressInterval: any;

    const startLoading = () => {
      setLoading(true);
      setProgress(20);

      // Incrementally advance progress while waiting
      progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.floor(Math.random() * 15 + 10);
        });
      }, 150);
    };

    const handleLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      const targetAttr = target.getAttribute('target');

      // Ignore external links, new tabs, hash links, download links, or javascript:
      if (
        !href ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('javascript:') ||
        targetAttr === '_blank' ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      ) {
        return;
      }

      // If navigating to different path
      const currentUrl = window.location.pathname + window.location.search;
      if (href !== currentUrl) {
        startLoading();
      }
    };

    const handlePopState = () => {
      startLoading();
    };

    document.addEventListener('click', handleLinkClick, true);
    window.addEventListener('popstate', handlePopState);

    // Global hook for programmatic transitions
    (window as any).__startPreloader = startLoading;

    return () => {
      document.removeEventListener('click', handleLinkClick, true);
      window.removeEventListener('popstate', handlePopState);
      if (progressInterval) clearInterval(progressInterval);
    };
  }, []);

  if (!loading && progress === 0) return null;

  return (
    <>
      {/* Top Luxury Progress Bar */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          zIndex: 999999,
          pointerEvents: 'none',
          backgroundColor: 'transparent',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #811812 0%, #C4A46C 60%, #FAF8F5 100%)',
            boxShadow: '0 0 10px rgba(196, 164, 108, 0.85), 0 0 4px rgba(129, 24, 18, 0.9)',
            transition: 'width 0.22s ease-out, opacity 0.25s ease-out',
            opacity: loading || progress > 0 ? 1 : 0,
          }}
        />
      </div>

      {/* Elegant Center Preloader Overlay when loading takes > 180ms */}
      {loading && progress > 35 && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(18, 19, 22, 0.65)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999998,
            pointerEvents: 'none',
            animation: 'fadeInPreloader 0.2s ease-out',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              backgroundColor: 'rgba(23, 20, 20, 0.94)',
              border: '1px solid rgba(196, 164, 108, 0.35)',
              borderRadius: '20px',
              padding: '24px 34px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.85), 0 0 30px rgba(196, 164, 108, 0.15)',
            }}
          >
            {/* Official Brand Emblem */}
            <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'center' }}>
              <img
                src="/images/varina-gold-emblem.png"
                alt="Varina Furniture"
                style={{
                  width: '92px',
                  height: 'auto',
                  display: 'block',
                  filter: 'drop-shadow(0 4px 16px rgba(196, 164, 108, 0.5))',
                }}
              />
            </div>

            {/* Spinning Dual Ring Accent */}
            <div style={{ position: 'relative', width: '30px', height: '30px', marginBottom: '8px' }}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  border: '2px solid rgba(196, 164, 108, 0.2)',
                  borderTopColor: '#C4A46C',
                  borderRadius: '50%',
                  animation: 'spinClockwise 0.85s linear infinite',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: '5px',
                  border: '2px solid rgba(129, 24, 18, 0.25)',
                  borderBottomColor: '#811812',
                  borderRadius: '50%',
                  animation: 'spinCounterClockwise 1.1s linear infinite',
                }}
              />
            </div>
            <div
              style={{
                fontSize: '9px',
                color: '#C4A46C',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                fontWeight: 700,
                marginLeft: '0.22em',
              }}
            >
              Loading Atelier...
            </div>
          </div>
        </div>
      )}
    </>
  );
}
