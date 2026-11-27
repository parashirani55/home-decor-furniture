import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const metadata: Metadata = {
  title: 'Terms & Conditions | Home Decor Furniture (Since 1977)',
  description:
    'Official Terms and Conditions governing store pickup reservations, purchases, and warranties at Home Decor Furniture, Rajkot, Gujarat.',
};

export default function TermsAndConditionsPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '36px 0 60px' }}>
        <div className="container" style={{ maxWidth: '920px', margin: '0 auto' }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '20px' }}>
            <Link href="/" style={{ color: '#6B7280', textDecoration: 'none' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: '#173F35', fontWeight: 600 }}>Terms & Conditions</span>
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
              <i className="fa-solid fa-scale-balanced"></i>
              <span>Artisan Heritage & Commercial Agreement</span>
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
              Terms & Conditions
            </h1>
            <p style={{ fontSize: '13.5px', color: '#6B7280', margin: 0 }}>
              Effective Date: January 1, 2026 • Governing Jurisdiction: Rajkot, Gujarat, India
            </p>
          </div>

          {/* Content Body */}
          <div style={{ fontSize: '14.5px', color: '#374151', lineHeight: 1.8 }}>
            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                1. Acceptance of Terms
              </h2>
              <p>
                Welcome to <strong>Home Decor Furniture</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the Workshop&rdquo;). Since 1977, our family atelier in Rajkot, Gujarat has specialized in handcrafting solid Saagwood dining suites, sofas, royal jhullas, and architectural custom furniture.
              </p>
              <p style={{ marginTop: '10px' }}>
                By accessing, browsing, or placing a reservation on <strong>homedecorfurniture.in</strong>, you acknowledge that you have read, understood, and agreed to be legally bound by these Terms and Conditions and our associated Privacy Policy and Refund & Return Policy. If you do not accept these terms, you must refrain from using this website.
              </p>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                2. Store Workshop Pickup Only (No Delivery Service)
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
                  <i className="fa-solid fa-store" style={{ color: '#173F35', fontSize: '16px' }}></i>
                  <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#173F35' }}>
                    Direct Rajkot Workshop Handover Notice
                  </h4>
                </div>
                <p style={{ fontSize: '13px', color: '#2C4F44', margin: 0, lineHeight: 1.6 }}>
                  Home Decor Furniture operates exclusively on a <strong>Direct Store Pickup Only</strong> model. We do not provide home delivery, postal dispatch, or third-party courier services. All reserved orders must be collected directly from our Rajkot workshop.
                </p>
              </div>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>
                  <strong>Pickup Venue:</strong> Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002.
                </li>
                <li>
                  <strong>Vehicle Arrangement:</strong> Patrons are responsible for bringing or hiring their preferred transport vehicle (tempo, pick-up truck, or private vehicle). Our workshop personnel will provide complimentary loading assistance.
                </li>
                <li>
                  <strong>Reservation Window:</strong> Orders placed online are held at our workshop for up to <strong>14 calendar days</strong> from the date of readiness notification, unless an extended holding period is agreed upon in writing.
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                3. Pricing & Razorpay Secure Payments
              </h2>
              <p>
                All prices displayed on <strong>homedecorfurniture.in</strong> are denominated in <strong>Indian Rupees (INR)</strong> and represent direct workshop prices inclusive of applicable Goods and Services Tax (GST).
              </p>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>
                  <strong>Payment Methods:</strong> Online reservations are fulfilled exclusively through <strong>Razorpay</strong>, supporting all major Credit Cards, Debit Cards, UPI (Google Pay, PhonePe, Paytm, BHIM), NetBanking, and eligible EMI options.
                </li>
                <li>
                  <strong>Price Integrity:</strong> We reserve the right to correct typographical pricing errors before order acceptance. If an item was incorrectly listed, you will be notified immediately and provided the option to reconfirm at the correct price or receive an immediate 100% refund.
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                4. Authentic Handcrafted Variations & Natural Timber Notice
              </h2>
              <p>
                Every item manufactured at our Rajkot workshop is handcrafted by human artisans from genuine seasoned solid timber:
              </p>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>
                  <strong>Natural Grain & Texture:</strong> Because timber is an organic material, natural variations in wood grain patterns, figure, organic heartwood hues, and minor character knots are natural hallmarks of genuine Saagwood and are not considered manufacturing defects.
                </li>
                <li>
                  <strong>Hand-Rubbed Polish:</strong> Stain finishes may exhibit subtle tone nuances depending on wood porosity and lighting conditions (daylight vs. warm indoor chandeliers).
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                5. 10-Year Framework Warranty & Care Conditions
              </h2>
              <p>
                All solid Saagwood creations carry our signature <strong>10-Year Comprehensive Framework Guarantee</strong>:
              </p>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>
                  <strong>Warranty Coverage:</strong> Structural mortise-and-tenon joinery, load-bearing framework integrity, and defense against timber borer or termite damage under normal indoor residential usage.
                </li>
                <li>
                  <strong>Patron Care Responsibilities:</strong> Furniture must not be subjected to prolonged outdoor rain, standing water immersion, harsh chemical cleansers, or direct exposure to intense heat sources.
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                6. Intellectual Property
              </h2>
              <p>
                The trademark &ldquo;Home Decor Furniture&rdquo;, the distinctive brand logo, catalog photography, product designs, copywriting, and software codebase featured on this platform are the exclusive intellectual property of Home Decor Furniture. Unauthorized reproduction, scraping, or commercial duplication is strictly prohibited under the Copyright Act, 1957.
              </p>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                7. Limitation of Liability
              </h2>
              <p>
                To the maximum extent permitted by Indian law, Home Decor Furniture shall not be liable for any indirect, incidental, or consequential damages arising from vehicle transit, loading by third-party tempo drivers, or improper home handling after departure from our Rajkot workshop premises. In all events, our aggregate liability shall not exceed the total price paid for the specific furniture item in dispute.
              </p>
            </section>

            <section style={{ borderTop: '1px solid #E8E2D9', paddingTop: '28px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                8. Governing Law & Rajkot Jurisdiction
              </h2>
              <p>
                These Terms and Conditions shall be governed by, construed, and enforced in accordance with the substantive laws of India. Any legal dispute, controversy, or claim arising out of or in connection with transactions on this platform shall be subject to the exclusive jurisdiction of the competent courts in <strong>Rajkot, Gujarat, India</strong>.
              </p>

              <div
                style={{
                  marginTop: '16px',
                  backgroundColor: '#FAF8F5',
                  padding: '16px 20px',
                  borderRadius: '10px',
                  border: '1px solid #E8E2D9',
                  fontSize: '13.5px',
                  lineHeight: 1.7,
                }}
              >
                <div><strong>Business Entity:</strong> Home Decor Furniture (Since 1977)</div>
                <div><strong>Workshop:</strong> Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002</div>
                <div><strong>Phone & WhatsApp:</strong> +91 76003 20003</div>
                <div><strong>Email:</strong> contact@homedecorfurniture.in</div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
