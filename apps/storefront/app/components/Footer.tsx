'use client';

import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site-footer" style={{ backgroundColor: '#171212', color: '#F7F5F0', borderTop: '3px solid #811812' }}>
      {/* Pillars of Luxury */}
      <div className="footer-pillars" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', backgroundColor: '#1E1616' }}>
        <div className="container footer-pillars-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '26px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '10px', backgroundColor: '#811812', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(129, 24, 18, 0.35)' }}>
              <i className="fa-solid fa-award" style={{ color: '#FFFFFF', fontSize: '18px' }}></i>
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', textTransform: 'capitalize' }}>Since 1977 Legacy</h4>
              <p style={{ fontSize: '12px', color: '#BDB4AC', marginTop: '2px' }}>Nearly five decades of artisanal furniture mastery.</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '10px', backgroundColor: '#811812', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(129, 24, 18, 0.35)' }}>
              <i className="fa-solid fa-store" style={{ color: '#FFFFFF', fontSize: '18px' }}></i>
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', textTransform: 'capitalize' }}>Store Pickup Only</h4>
              <p style={{ fontSize: '12px', color: '#BDB4AC', marginTop: '2px' }}>Direct workshop pickup in Rajkot (No Delivery).</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '10px', backgroundColor: '#811812', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(129, 24, 18, 0.35)' }}>
              <i className="fa-solid fa-shield-halved" style={{ color: '#FFFFFF', fontSize: '18px' }}></i>
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', textTransform: 'capitalize' }}>Seasoned Saagwood</h4>
              <p style={{ fontSize: '12px', color: '#BDB4AC', marginTop: '2px' }}>Rigorous termite treatment & heirloom timber.</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '10px', backgroundColor: '#811812', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(129, 24, 18, 0.35)' }}>
              <i className="fa-solid fa-pen-ruler" style={{ color: '#FFFFFF', fontSize: '18px' }}></i>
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
            <div style={{ marginBottom: '18px' }}>
              <img
                src="/images/varina-logo-light.png"
                alt="Varina Furniture"
                style={{ height: '48px', width: 'auto', maxWidth: '230px', objectFit: 'contain', display: 'block' }}
              />
            </div>
            <p style={{ fontSize: '13px', color: '#BDB4AC', lineHeight: 1.7, marginBottom: '22px', maxWidth: '380px' }}>
              We furnish your dream. Designing timeless spaces, one piece at a time. Manufacturing solid Saagwood dining suites, sofas, center tables, royal jhullas, and custom wooden furniture.
            </p>
            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <a href="tel:+917600320003" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#FFFFFF' }}>
                <i className="fa-solid fa-phone" style={{ color: '#E8A09B', fontSize: '13px', width: '16px' }}></i>
                <span>+91 76003 20003</span>
              </a>
              <a href="https://wa.me/917600320003" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#25D366' }}>
                <i className="fa-brands fa-whatsapp" style={{ fontSize: '16px', width: '16px' }}></i>
                <span style={{ fontWeight: 600 }}>WhatsApp Chat</span>
              </a>
              <a href="mailto:varinafurniture@gmail.com" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#FFFFFF' }}>
                <i className="fa-solid fa-envelope" style={{ color: '#E8A09B', fontSize: '13px', width: '16px' }}></i>
                <span>varinafurniture@gmail.com</span>
              </a>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: '#BDB4AC', lineHeight: 1.5 }}>
                <i className="fa-solid fa-location-dot" style={{ color: '#E8A09B', fontSize: '14px', marginTop: '3px', width: '16px' }}></i>
                <span>Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002</span>
              </div>
            </div>
          </div>

          {/* Catalog Links - Verified Active Slugs */}
          <div>
            <h4 style={{ fontSize: '14px', color: '#FFFFFF', marginBottom: '18px', textTransform: 'capitalize', fontWeight: 700, letterSpacing: '0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '4px', height: '14px', backgroundColor: '#811812', borderRadius: '2px', display: 'inline-block' }}></span>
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
              <span style={{ width: '4px', height: '14px', backgroundColor: '#811812', borderRadius: '2px', display: 'inline-block' }}></span>
              Help & Support
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#BDB4AC' }}>
              <li>
                <Link href="/custom-quote" style={{ color: '#E8A09B', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span>Order Custom Furniture</span> →
                </Link>
              </li>
              <li><Link href="/products" className="footer-link">Full 285+ Catalog</Link></li>
              <li><Link href="/cart" className="footer-link">Shopping Bag</Link></li>
              <li><Link href="/account" className="footer-link">My Account & Orders</Link></li>
              <li>
                <Link href="/download-app" className="footer-link" style={{ color: '#3DDC84', fontWeight: 600 }}>
                  <i className="fa-brands fa-android" style={{ marginRight: '6px' }}></i>Download Android App (.apk)
                </Link>
              </li>
              <li>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#E8A09B', marginTop: '10px', backgroundColor: 'rgba(129, 24, 18, 0.25)', padding: '8px 12px', borderRadius: '6px', border: '1px solid rgba(129, 24, 18, 0.4)' }}>
                  <i className="fa-solid fa-clock" style={{ fontSize: '12px' }}></i>
                  <span>Mon – Sat: 9:00 AM – 8:00 PM</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Interactive Google Map */}
          <div>
            <h4 style={{ fontSize: '14px', color: '#FFFFFF', marginBottom: '16px', textTransform: 'capitalize', fontWeight: 700, letterSpacing: '0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '4px', height: '14px', backgroundColor: '#811812', borderRadius: '2px', display: 'inline-block' }}></span>
              Rajkot Workshop & Showroom
            </h4>
            <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1.5px solid rgba(129, 24, 18, 0.4)', height: '170px', marginBottom: '12px' }}>
              <iframe
                title="Varina Furniture Location Map"
                src="https://maps.google.com/maps?q=Varina%20Furniture&t=m&z=17&output=embed&iwloc=near"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              />
            </div>
            <a
              href="https://maps.google.com/?q=Varina+Furniture+Rajkot+Gujarat"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: '12px', color: '#E8A09B', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
            >
              <i className="fa-solid fa-location-arrow"></i>
              <span>Get Directions to Workshop</span>
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="container footer-copyright-row" style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '42px', paddingTop: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#9B928B', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            © 2026 Varina Furniture. We Furnish Your Dream (Since 1977). All Rights Reserved.
          </div>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span>Rajkot, Gujarat</span>
            <span>+91 76003 20003</span>
            <a href="https://varinafurniture.in" target="_blank" rel="noopener noreferrer" style={{ color: '#E8A09B', fontWeight: 600 }}>
              varinafurniture.in
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
