import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const metadata: Metadata = {
  title: 'Privacy Policy | Home Decor Furniture (Since 1977)',
  description:
    'Official Privacy Policy of Home Decor Furniture, Rajkot, Gujarat. Learn how we collect, protect, and respect your customer data with zero third-party selling.',
};

export default function PrivacyPolicyPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '36px 0 60px' }}>
        <div className="container" style={{ maxWidth: '920px', margin: '0 auto' }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '20px' }}>
            <Link href="/" style={{ color: '#6B7280', textDecoration: 'none' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: '#173F35', fontWeight: 600 }}>Privacy Policy</span>
          </div>

          {/* Header Card */}
          <div
            style={{
              backgroundColor: '#FAF8F5',
              border: '1px solid #E8E2D9',
              borderRadius: '14px',
              padding: '28px 24px',
              marginBottom: '32px',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#EAF2EE',
                color: '#173F35',
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 12px',
                borderRadius: '20px',
                marginBottom: '12px',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              <i className="fa-solid fa-shield-halved"></i>
              <span>Customer Data Protection & Transparency</span>
            </div>
            <h1
              style={{
                fontSize: '32px',
                fontWeight: 800,
                color: '#1D2026',
                lineHeight: 1.25,
                marginBottom: '8px',
              }}
            >
              Privacy Policy
            </h1>
            <p style={{ fontSize: '13.5px', color: '#6B7280', margin: 0 }}>
              Last Updated: January 1, 2026 • Home Decor Furniture, Rajkot, Gujarat (Since 1977)
            </p>
          </div>

          {/* Content Body */}
          <div style={{ fontSize: '14.5px', color: '#374151', lineHeight: 1.8 }}>
            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                1. Overview & Commitment to Your Privacy
              </h2>
              <p>
                Welcome to <strong>Home Decor Furniture</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;). Operating with pride since 1977 in Rajkot, Gujarat, we value the trust you place in our master craftsmen and our digital reservation platform available at <strong>homedecorfurniture.in</strong>.
              </p>
              <p style={{ marginTop: '10px' }}>
                This Privacy Policy outlines how we collect, handle, safeguard, and disclose your personal details when you browse our handcrafted furniture collections, request custom quotations, or place store pickup reservations. We are firmly committed to ensuring that your personal privacy is protected at all times.
              </p>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                2. Information We Collect
              </h2>
              <p>When interacting with our website, we may collect the following information:</p>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>
                  <strong>Contact Details:</strong> Full name, telephone/WhatsApp mobile number, and email address provided during checkout, account registration, or custom furniture quote inquiries.
                </li>
                <li>
                  <strong>Store Pickup & Billing Information:</strong> Name of authorized pickup individual, city/state, and optional tempo/vehicle loading notes for our Rajkot workshop team.
                </li>
                <li>
                  <strong>Order & Inquiry Records:</strong> Furniture items, dimensions, finish selections, custom sketches, privilege coupon redemptions, and quotation history.
                </li>
                <li>
                  <strong>Technical Data:</strong> IP address, device type, browser metadata, and navigation timestamps collected via standard secure server logs to maintain system performance and security.
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                3. Secure Payment Gateway via Razorpay
              </h2>
              <div
                style={{
                  backgroundColor: '#EAF2EE',
                  border: '1.5px solid #173F35',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  marginBottom: '14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <i className="fa-solid fa-lock" style={{ color: '#173F35', fontSize: '16px' }}></i>
                  <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#173F35' }}>
                    256-Bit SSL Encrypted Razorpay Integration
                  </h4>
                </div>
                <p style={{ fontSize: '13px', color: '#2C4F44', margin: 0, lineHeight: 1.6 }}>
                  All financial transactions on our platform are processed exclusively through <strong>Razorpay Software Private Limited</strong>, an RBI-authorized payment aggregator operating in compliance with the highest <strong>PCI-DSS Level 1</strong> security standards.
                </p>
              </div>
              <p>
                Home Decor Furniture does <strong>not</strong> collect, process, or store sensitive credit/debit card numbers, CVV codes, netbanking passwords, or UPI personal identification numbers (PINs) on our servers. All sensitive credentials are submitted directly to Razorpay through their secure, encrypted modal interface.
              </p>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                4. How We Use Your Information
              </h2>
              <p>Your details are used strictly for legitimate commercial and artisan service purposes:</p>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>Confirming and managing your handcrafted furniture store pickup reservations.</li>
                <li>Generating official GST tax invoices and accounting documentation.</li>
                <li>Communicating production milestones, wood polishing status, and workshop handover scheduling via WhatsApp, SMS, or telephone.</li>
                <li>Fulfilling custom quotation requests tailored to your architectural dimensions.</li>
                <li>Preventing unauthorized transactions and maintaining cryptographic integrity.</li>
              </ul>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                5. Strict Zero Data-Selling Policy
              </h2>
              <div
                style={{
                  backgroundColor: '#FAF8F5',
                  border: '1px solid #E8E2D9',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  marginBottom: '14px',
                }}
              >
                <p style={{ margin: 0, fontWeight: 600, color: '#1D2026' }}>
                  We categorically promise: We do not sell, rent, monetize, barter, or distribute your personal contact information to any third-party marketing agencies, lead brokers, or advertising networks under any circumstances.
                </p>
              </div>
              <p>
                We only disclose necessary customer information to verified partners essential to operating our business (specifically Razorpay for payment clearing, and law enforcement authorities when strictly mandated by Indian statutory legal process).
              </p>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                6. Workshop Pickup & In-Person Verification
              </h2>
              <p>
                Because our commercial model operates on <strong>Direct Store Pickup Only</strong> from our Rajkot workshop (No delivery or courier service), your phone number serves as your primary customer verification token during workshop handover. Upon arrival, presenting your order confirmation on your mobile device enables our staff to verify and assist in loading your furniture pieces safely.
              </p>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                7. Data Retention & Patron Rights
              </h2>
              <p>
                You have the complete right to access, inspect, rectify, or request the deletion of your account profile and inquiry records. Customer invoice history is retained in accordance with the statutory mandates of the Goods and Services Tax (GST) Act of India. To request profile deletion, please email us with your registered phone number.
              </p>
            </section>

            <section style={{ borderTop: '1px solid #E8E2D9', paddingTop: '28px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                8. Contacting Our Grievance Officer
              </h2>
              <p>If you have any questions, clarifications, or requests concerning this Privacy Policy, please reach out to our workshop team directly:</p>
              <div
                style={{
                  marginTop: '14px',
                  backgroundColor: '#FAF8F5',
                  padding: '16px 20px',
                  borderRadius: '10px',
                  border: '1px solid #E8E2D9',
                  fontSize: '13.5px',
                  lineHeight: 1.7,
                }}
              >
                <div><strong>Business Name:</strong> Home Decor Furniture (Since 1977)</div>
                <div><strong>Workshop Address:</strong> Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002, India</div>
                <div><strong>Telephone / WhatsApp:</strong> +91 76003 20003</div>
                <div><strong>Official Email:</strong> contact@homedecorfurniture.in</div>
                <div><strong>Website:</strong> homedecorfurniture.in</div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
