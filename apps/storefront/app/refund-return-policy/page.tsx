import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const metadata: Metadata = {
  title: 'Refund & Return Policy | Home Decor Furniture (Since 1977)',
  description:
    'Official Refund & Return Policy of Home Decor Furniture, Rajkot. Direct workshop inspection, 100% on-the-spot satisfaction refund, and 10-year framework guarantee.',
};

export default function RefundReturnPolicyPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '36px 0 60px' }}>
        <div className="container" style={{ maxWidth: '920px', margin: '0 auto' }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '20px' }}>
            <Link href="/" style={{ color: '#6B7280', textDecoration: 'none' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: '#173F35', fontWeight: 600 }}>Refund & Return Policy</span>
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
              <i className="fa-solid fa-handshake"></i>
              <span>Artisan Quality Assurance & Direct Handover</span>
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
              Refund & Return Policy
            </h1>
            <p style={{ fontSize: '13.5px', color: '#6B7280', margin: 0 }}>
              Last Updated: January 1, 2026 • Direct Rajkot Workshop Handover Guarantee
            </p>
          </div>

          {/* Policy Body */}
          <div style={{ fontSize: '14.5px', color: '#374151', lineHeight: 1.8 }}>
            {/* Highlights Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '16px',
                marginBottom: '36px',
              }}
            >
              <div
                style={{
                  backgroundColor: '#FAF8F5',
                  border: '1px solid #E8E2D9',
                  borderRadius: '10px',
                  padding: '18px',
                }}
              >
                <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#EAF2EE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                  <i className="fa-solid fa-eye" style={{ color: '#173F35', fontSize: '16px' }}></i>
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#173F35', marginBottom: '4px' }}>
                  In-Person Inspection
                </h3>
                <p style={{ fontSize: '12.5px', color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
                  Touch, test, and verify the timber, polish, and comfort with your own hands before taking it home.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: '#FAF8F5',
                  border: '1px solid #E8E2D9',
                  borderRadius: '10px',
                  padding: '18px',
                }}
              >
                <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#EAF2EE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                  <i className="fa-solid fa-rotate-left" style={{ color: '#173F35', fontSize: '16px' }}></i>
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#173F35', marginBottom: '4px' }}>
                  100% On-The-Spot Refund
                </h3>
                <p style={{ fontSize: '12.5px', color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
                  Not fully delighted during inspection? Cancel on the spot with 100% full refund via Razorpay.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: '#FAF8F5',
                  border: '1px solid #E8E2D9',
                  borderRadius: '10px',
                  padding: '18px',
                }}
              >
                <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#EAF2EE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                  <i className="fa-solid fa-award" style={{ color: '#173F35', fontSize: '16px' }}></i>
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#173F35', marginBottom: '4px' }}>
                  10-Year Framework Warranty
                </h3>
                <p style={{ fontSize: '12.5px', color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
                  Comprehensive structural guarantee against termite and borer infestation for genuine Saagwood timber.
                </p>
              </div>
            </div>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                1. Workshop Handover & In-Person Inspection Protocol
              </h2>
              <p>
                At <strong>Home Decor Furniture</strong>, each dining table, royal jhullas swing, sofa set, or bedroom cabinet is an artisanal creation hand-carved by veteran craftsmen in Rajkot, Gujarat.
              </p>
              <p style={{ marginTop: '10px' }}>
                Because our business operates on a <strong>Direct Store Workshop Pickup Only</strong> model (No delivery or courier service is provided), the moment of workshop handover is the centerpiece of our customer satisfaction guarantee:
              </p>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>
                  <strong>Personal Verification:</strong> You (or your designated family member, architect, or tempo driver) are warmly welcomed to inspect the seasoned solid Saagwood, joinery tightness, stain finish, and dimensions at our workshop.
                </li>
                <li>
                  <strong>Loading Assistance:</strong> Once you are fully satisfied with the piece, our workshop team will assist you in carefully loading and securing the furniture into your personal vehicle or hired tempo at zero loading cost.
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                2. On-The-Spot Cancellation & 100% Full Refund Guarantee
              </h2>
              <p>
                We stand behind our craftsmanship with complete confidence. If, during your personal inspection at our Rajkot workshop, you feel the furniture does not match your expectations, the catalog imagery, or the agreed specifications:
              </p>
              <div
                style={{
                  backgroundColor: '#EAF2EE',
                  border: '1.5px solid #173F35',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  margin: '14px 0',
                }}
              >
                <p style={{ margin: 0, fontWeight: 700, color: '#173F35' }}>
                  You have the unconditional right to cancel your reservation on the spot. We will immediately initiate a 100% full refund of your payment with zero cancellation fees or restocking charges.
                </p>
              </div>
              <p>
                The refund will be processed directly back to your original payment method (Credit Card, Debit Card, NetBanking, or UPI) through the <strong>Razorpay</strong> gateway.
              </p>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                3. Custom & Made-To-Order Furniture Terms
              </h2>
              <p>
                For custom furniture orders built to personalized room measurements, bespoke architectural carvings, or specialized upholstery fabrics:
              </p>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>
                  <strong>Complimentary Workshop Refinement:</strong> If minor polish tone adjustments or dimensional tweaks are identified during inspection, our master carpenters will refine the piece at our workshop free of charge before handover.
                </li>
                <li>
                  <strong>Cancellation Policy:</strong> Because bespoke items are uniquely custom-tailored to client specifications, cancellation after raw timber sawing or frame assembly is subject to raw material recovery evaluation.
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                4. Post-Handover Returns & 10-Year Framework Guarantee
              </h2>
              <p>
                Since every customer inspects, tests, and confirms the condition of their furniture in person prior to departure from our workshop, returns after handover are governed by our warranty commitments:
              </p>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>
                  <strong>10-Year Structural Guarantee:</strong> We provide a comprehensive 10-year warranty covering seasoned solid Saagwood framework, structural joints, and protection against natural timber borer/termite attacks.
                </li>
                <li>
                  <strong>What Is Not Covered:</strong> Transit damage occurring after departure during customer-arranged transport, accidental liquid staining, chemical misuse, cuts/scratches caused by sharp objects, or normal cosmetic wear of fabric/cushioning over years of residential use.
                </li>
              </ul>
            </section>

            <section style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                5. Razorpay Refund Processing Timelines
              </h2>
              <p>
                When a refund is initiated by our workshop management:
              </p>
              <ul style={{ paddingLeft: '22px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li><strong>Initiation:</strong> Initiated within <strong>24 hours</strong> of cancellation confirmation.</li>
                <li><strong>UPI & NetBanking:</strong> Typically credited to your bank account within <strong>2 to 4 business days</strong>.</li>
                <li><strong>Credit & Debit Cards:</strong> Reflected on your card statement within <strong>3 to 7 business days</strong>, subject to your issuing bank&rsquo;s clearing schedule.</li>
                <li><strong>Refund Reference:</strong> You will receive an official Razorpay Refund ARN / Reference ID via SMS and email to track the credit with your bank.</li>
              </ul>
            </section>

            <section style={{ borderTop: '1px solid #E8E2D9', paddingTop: '28px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#173F35', marginBottom: '12px' }}>
                6. Contact Workshop for Cancellations & Inquiries
              </h2>
              <p>For any questions regarding order cancellations, warranty service, or workshop inspection timings, please contact our family desk:</p>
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
                <div><strong>Workshop Desk:</strong> Home Decor Furniture (Since 1977)</div>
                <div><strong>Address:</strong> Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar, Rajkot, Gujarat 360002, India</div>
                <div><strong>Phone / WhatsApp:</strong> +91 76003 20003</div>
                <div><strong>Email:</strong> contact@homedecorfurniture.in</div>
                <div><strong>Operating Hours:</strong> Monday – Saturday: 9:00 AM – 8:00 PM</div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
