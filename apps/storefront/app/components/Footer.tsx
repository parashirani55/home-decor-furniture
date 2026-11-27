'use client';

import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site-footer" style={{ backgroundColor: '#102D27', color: '#F7F5F0', borderTop: '3px solid #C49A57' }}>
      {/* Pillars of Luxury */}
      <div className="footer-pillars" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', backgroundColor: '#0D2520' }}>
        <div className="container footer-pillars-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '26px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '10px', backgroundColor: '#173F35', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(23, 63, 53, 0.35)', border: '1px solid rgba(196, 154, 87, 0.3)' }}>
              <i className="fa-solid fa-award" style={{ color: '#E8D2A6', fontSize: '18px' }}></i>
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', textTransform: 'capitalize' }}>Since 1977 Legacy</h4>
              <p style={{ fontSize: '12px', color: '#BDB4AC', marginTop: '2px' }}>Nearly five decades of artisanal furniture mastery.</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '10px', backgroundColor: '#173F35', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(23, 63, 53, 0.35)', border: '1px solid rgba(196, 154, 87, 0.3)' }}>
              <i className="fa-solid fa-store" style={{ color: '#E8D2A6', fontSize: '18px' }}></i>
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', textTransform: 'capitalize' }}>Store Pickup Only</h4>
              <p style={{ fontSize: '12px', color: '#BDB4AC', marginTop: '2px' }}>Direct workshop pickup in Rajkot (No Delivery).</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '10px', backgroundColor: '#173F35', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(23, 63, 53, 0.35)', border: '1px solid rgba(196, 154, 87, 0.3)' }}>
              <i className="fa-solid fa-shield-halved" style={{ color: '#E8D2A6', fontSize: '18px' }}></i>
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', textTransform: 'capitalize' }}>Seasoned Saagwood</h4>
              <p style={{ fontSize: '12px', color: '#BDB4AC', marginTop: '2px' }}>Rigorous termite treatment & heirloom timber.</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '10px', backgroundColor: '#173F35', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(23, 63, 53, 0.35)', border: '1px solid rgba(196, 154, 87, 0.3)' }}>
              <i className="fa-solid fa-pen-ruler" style={{ color: '#E8D2A6', fontSize: '18px' }}></i>
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', textTransform: 'capitalize' }}>Custom Furniture</h4>
              <p style={{ fontSize: '12px', color: '#BDB4AC', marginTop: '2px' }}>Custom sizes made to your order.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Showroom Location */}
      <div className="footer-links-section" style={{ padding: '56px 20px 36px' }}>
        <div className="container footer-grid">
          {/* Brand Identity */}
          <div>
            <div style={{ marginBottom: '20px' }}>
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: '10px 18px',
                  borderRadius: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)',
                  border: '1.5px solid rgba(196, 154, 87, 0.6)',
                }}
              >
                <img
                  src="/images/home-decor-logo.png"
                  alt="Home Decor Furniture"
                  style={{ height: '48px', width: 'auto', maxWidth: '220px', objectFit: 'contain', display: 'block' }}
                />
              </div>
            </div>
            <p style={{ fontSize: '13px', color: '#BDB4AC', lineHeight: 1.7, marginBottom: '22px', maxWidth: '380px' }}>
              We furnish your dream. Designing timeless spaces, one piece at a time. Manufacturing solid Saagwood dining suites, sofas, center tables, royal jhullas, and custom wooden furniture.
            </p>
            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <a href="tel:+917600320003" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#FFFFFF' }}>
                <i className="fa-solid fa-phone" style={{ color: '#C49A57', fontSize: '13px', width: '16px' }}></i>
                <span>+91 76003 20003</span>
              </a>
              <a href="https://wa.me/917600320003" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#25D366' }}>
                <i className="fa-brands fa-whatsapp" style={{ fontSize: '16px', width: '16px' }}></i>
                <span style={{ fontWeight: 600 }}>WhatsApp Chat</span>
              </a>
              <a href="mailto:contact@homedecorfurniture.in" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#FFFFFF' }}>
                <i className="fa-solid fa-envelope" style={{ color: '#C49A57', fontSize: '13px', width: '16px' }}></i>
                <span>contact@homedecorfurniture.in</span>
              </a>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: '#BDB4AC', lineHeight: 1.5 }}>
                <i className="fa-solid fa-location-dot" style={{ color: '#C49A57', fontSize: '14px', marginTop: '3px', width: '16px' }}></i>
                <span>Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002</span>
              </div>
            </div>
          </div>

          {/* Catalog Links - Verified Active Slugs */}
          <div>
            <h4 style={{ fontSize: '14px', color: '#FFFFFF', marginBottom: '18px', textTransform: 'capitalize', fontWeight: 700, letterSpacing: '0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '4px', height: '14px', backgroundColor: '#173F35', borderRadius: '2px', display: 'inline-block' }}></span>
              Master Collections
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#BDB4AC' }}>
              <li><Link href="/products?category=dining-tables" className="footer-link">Dining Tables (38)</Link></li>
              <li><Link href="/products?category=dining-chairs" className="footer-link">Dining Chairs (61)</Link></li>
              <li><Link href="/products?category=dining-sets" className="footer-link">Dining Suites (33)</Link></li>
              <li><Link href="/products?category=beds" className="footer-link">Beds & Bedroom (47)</Link></li>
              <li><Link href="/products?category=wardrobes" className="footer-link">Wardrobes & Storage (38)</Link></li>
              <li><Link href="/products?category=jhullas" className="footer-link">Royal Jhullas & Swings (24)</Link></li>
              <li><Link href="/products?category=center-tables" className="footer-link">Center & Coffee Tables (26)</Link></li>
              <li><Link href="/products?category=sofas" className="footer-link">Sofas & Sectionals (12)</Link></li>
              <li><Link href="/products?category=benches" className="footer-link">Solid Wood Benches (6)</Link></li>
            </ul>
          </div>

          {/* Help & Support */}
          <div>
            <h4 style={{ fontSize: '14px', color: '#FFFFFF', marginBottom: '18px', textTransform: 'capitalize', fontWeight: 700, letterSpacing: '0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '4px', height: '14px', backgroundColor: '#173F35', borderRadius: '2px', display: 'inline-block' }}></span>
              Help & Support
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#BDB4AC' }}>
              <li>
                <Link href="/custom-quote" style={{ color: '#E8D2A6', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span>Order Custom Furniture</span> →
                </Link>
              </li>
              <li><Link href="/products" className="footer-link">Full 285+ Catalog</Link></li>
              <li><Link href="/privacy-policy" className="footer-link">Privacy Policy</Link></li>
              <li><Link href="/refund-return-policy" className="footer-link">Refund & Return Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="footer-link">Terms & Conditions</Link></li>
              <li><Link href="/cart" className="footer-link">Shopping Bag</Link></li>
              <li><Link href="/account" className="footer-link">My Account & Orders</Link></li>
              <li>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#E8D2A6', marginTop: '10px', backgroundColor: 'rgba(23, 63, 53, 0.4)', padding: '8px 12px', borderRadius: '6px', border: '1px solid rgba(196, 154, 87, 0.3)' }}>
                  <i className="fa-solid fa-clock" style={{ fontSize: '12px', color: '#C49A57' }}></i>
                  <span>Mon – Sat: 9:00 AM – 8:00 PM</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Interactive Google Map */}
          <div>
            <h4 style={{ fontSize: '14px', color: '#FFFFFF', marginBottom: '16px', textTransform: 'capitalize', fontWeight: 700, letterSpacing: '0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '4px', height: '14px', backgroundColor: '#C49A57', borderRadius: '2px', display: 'inline-block' }}></span>
              Rajkot Workshop & Showroom
            </h4>
            <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1.5px solid rgba(196, 154, 87, 0.4)', height: '170px', marginBottom: '12px' }}>
              <iframe
                title="Home Decor Furniture Location Map"
                src="https://maps.google.com/maps?q=Home%20Decor%20Furniture%20Rajkot&t=m&z=17&output=embed&iwloc=near"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              />
            </div>
            <a
              href="https://maps.google.com/?q=Home+Decor+Furniture+Rajkot+Gujarat"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: '12px', color: '#E8D2A6', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
            >
              <i className="fa-solid fa-location-arrow" style={{ color: '#C49A57' }}></i>
              <span>Get Directions to Workshop</span>
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="container footer-copyright-row" style={{ borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#9B928B', flexWrap: 'wrap', gap: '12px', paddingTop: '16px', marginTop: '16px' }}>
          <div>
            © 2026 Home Decor Furniture. Designing Timeless Spaces, One Piece at a Time. All Rights Reserved.
          </div>
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href="/privacy-policy" style={{ color: '#BDB4AC', textDecoration: 'none' }}>Privacy Policy</Link>
            <span>•</span>
            <Link href="/refund-return-policy" style={{ color: '#BDB4AC', textDecoration: 'none' }}>Refund & Returns</Link>
            <span>•</span>
            <Link href="/terms-and-conditions" style={{ color: '#BDB4AC', textDecoration: 'none' }}>Terms & Conditions</Link>
            <span>•</span>
            <span>Rajkot, Gujarat</span>
            <span>•</span>
            <a href="https://homedecorfurniture.in" target="_blank" rel="noopener noreferrer" style={{ color: '#E8D2A6', fontWeight: 600 }}>
              homedecorfurniture.in
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
