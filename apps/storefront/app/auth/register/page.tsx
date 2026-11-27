'use client';
import { API_BASE } from '../../config';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function RegisterPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatar, setAvatar] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('Rajkot');
  const [state, setState] = useState('Gujarat');
  const [postalCode, setPostalCode] = useState('360002');

  // UI state
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState<string>('/account');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const r = params.get('redirect');
      if (r) setRedirectUrl(r);
    }
  }, []);

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Profile photo size must be less than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatar(reader.result as string);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setAvatar('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Validation
  const validateForm = (): string | null => {
    if (!name.trim() || name.trim().length < 2) {
      return 'Please enter a valid full name (at least 2 characters).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      return 'Please enter a valid 10-digit mobile number.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (password !== confirmPassword) {
      return 'Passwords do not match. Please re-enter carefully.';
    }
    if (gstNumber && gstNumber.trim().length > 0 && gstNumber.trim().length < 15) {
      return 'GST number must be 15 alphanumeric characters (e.g., 24AAAAA0000A1Z5).';
    }
    if (postalCode && postalCode.replace(/\D/g, '').length !== 6) {
      return 'Postal code must be a valid 6-digit PIN code.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 120, behavior: 'smooth' });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        avatar: avatar || undefined,
        companyName: companyName.trim() || undefined,
        gstNumber: gstNumber.trim().toUpperCase() || undefined,
        street: street.trim() || undefined,
        landmark: landmark.trim() || undefined,
        city: city.trim() || 'Rajkot',
        state: state.trim() || 'Gujarat',
        postalCode: postalCode.trim() || '360002',
      };

      const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Account registration failed.');
      }

      setSuccessMsg('Account created successfully! Welcome to Home Decor Furniture.');
      localStorage.setItem('hdf_token', data.data.token);
      localStorage.setItem('hdf_user', JSON.stringify(data.data.user));

      // Trigger custom storage event so navbar updates instantly
      window.dispatchEvent(new Event('authChanged'));

      setTimeout(() => {
        router.push(redirectUrl);
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check details.');
      window.scrollTo({ top: 120, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FAF8F5' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '50px 20px 80px' }}>
        <div className="auth-card" style={{ maxWidth: '680px', margin: '0 auto', backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E6E1D8', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.04)' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <span style={{ fontSize: '11px', color: '#173F35', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, backgroundColor: '#EAF2EE', padding: '4px 12px', borderRadius: '20px' }}>
              Home Decor Customer Registration
            </span>
            <h1 style={{ fontSize: '30px', color: '#14161B', fontWeight: 700, marginTop: '10px', textTransform: 'capitalize' }}>
              Create Customer Profile
            </h1>
            <p style={{ fontSize: '14px', color: '#6B7280', marginTop: '6px' }}>
              Register with complete profile details, custom avatar photo, and workshop pickup preferences.
            </p>
          </div>

          {/* Checkout Required Notice */}
          {redirectUrl.includes('checkout') && (
            <div style={{ backgroundColor: '#EAF2EE', border: '1.5px solid #173F35', color: '#173F35', padding: '16px 20px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <i className="fa-solid fa-lock" style={{ fontSize: '18px', color: '#173F35', marginTop: '2px' }}></i>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '14px', marginBottom: '2px' }}>Account Required for Checkout</strong>
                <span style={{ fontSize: '13px' }}>Please create your account to finalize your store pickup reservation. Your cart items are saved.</span>
              </div>
            </div>
          )}

          {/* ALERT NOTIFICATIONS */}
          {error && (
            <div style={{ backgroundColor: '#FDF2F2', border: '1.5px solid #F04438', color: '#9E3535', padding: '16px 20px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <i className="fa-solid fa-circle-exclamation" style={{ fontSize: '18px', color: '#F04438', marginTop: '2px' }}></i>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '14px', marginBottom: '2px' }}>Validation Alert</strong>
                <span style={{ fontSize: '13px' }}>{error}</span>
              </div>
            </div>
          )}

          {successMsg && (
            <div style={{ backgroundColor: '#F0FBF4', border: '1.5px solid #25D366', color: '#166534', padding: '16px 20px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <i className="fa-solid fa-circle-check" style={{ fontSize: '18px', color: '#25D366', marginTop: '2px' }}></i>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '14px', marginBottom: '2px' }}>Success Alert</strong>
                <span style={{ fontSize: '13px' }}>{successMsg}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* 1. PHOTO AVATAR UPLOAD SECTION */}
            <div style={{ backgroundColor: '#FAF8F5', border: '1px solid #E6E1D8', borderRadius: '10px', padding: '20px', textAlign: 'center' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#14161B', marginBottom: '12px' }}>
                Profile Photo (Optional)
              </label>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
                <div style={{ width: '90px', height: '90px', borderRadius: '50%', backgroundColor: '#FFFFFF', border: '2px solid #173F35', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(23, 63, 53,0.15)' }}>
                  {avatar ? (
                    <img src={avatar} alt="Profile Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <i className="fa-solid fa-user" style={{ fontSize: '36px', color: '#B89C7D' }}></i>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    style={{ display: 'none' }}
                    id="avatar-upload-input"
                  />
                  <label
                    htmlFor="avatar-upload-input"
                    className="btn-primary"
                    style={{ padding: '8px 16px', fontSize: '12px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <i className="fa-solid fa-camera"></i>
                    <span>{avatar ? 'Change Photo' : 'Upload Profile Photo'}</span>
                  </label>

                  {avatar && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      style={{ background: 'none', border: 'none', color: '#F04438', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <i className="fa-solid fa-trash-can"></i> Remove Photo
                    </button>
                  )}
                  <span style={{ fontSize: '11px', color: '#6B7280' }}>JPG, PNG or WEBP up to 5MB</span>
                </div>
              </div>
            </div>

            {/* 2. PRIMARY INFORMATION */}
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#14161B', borderBottom: '1px solid #E6E1D8', paddingBottom: '8px', marginBottom: '14px', textTransform: 'capitalize' }}>
                1. Personal Details
              </h3>
              <div className="auth-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="auth-col-full" style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rajesh Patel"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rajesh.patel@gmail.com"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    Mobile Number (10 digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>
              </div>
            </div>

            {/* 3. SECURITY / PASSWORD */}
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#14161B', borderBottom: '1px solid #E6E1D8', paddingBottom: '8px', marginBottom: '14px', textTransform: 'capitalize' }}>
                2. Account Password
              </h3>
              <div className="auth-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    Create Password *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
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
                    Confirm Password *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>
              </div>
            </div>

            {/* 4. BUSINESS / OPTIONAL DETAILS */}
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#14161B', borderBottom: '1px solid #E6E1D8', paddingBottom: '8px', marginBottom: '14px', textTransform: 'capitalize' }}>
                3. Business Details (Optional)
              </h3>
              <div className="auth-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    Company / Firm Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Patel Living Studio"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    GSTIN Number (15 digits)
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                    placeholder="24AAAAA0000A1Z5"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px', textTransform: 'uppercase' }}
                  />
                </div>
              </div>
            </div>

            {/* 5. ADDRESS & WORKSHOP PICKUP RESIDENCE */}
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#14161B', borderBottom: '1px solid #E6E1D8', paddingBottom: '8px', marginBottom: '14px', textTransform: 'capitalize' }}>
                4. Address in Gujarat
              </h3>
              <div className="auth-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="auth-col-full" style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    Street Address / Residence Details
                  </label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="e.g. Flat 302, Royal Residency, Kalawad Road"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    Landmark
                  </label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near Shiv Krupa / Circle"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    City (Gujarat)
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Rajkot / Ahmedabad / Surat"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    State
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={state}
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px', backgroundColor: '#F8F6F2', color: '#6B7280' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#14161B', marginBottom: '6px' }}>
                    PIN / Postal Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="360002"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #D4CFC7', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ width: '100%', padding: '14px', marginTop: '10px', fontSize: '15px', justifyContent: 'center' }}
            >
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
              <i className="fa-solid fa-arrow-right" style={{ marginLeft: '8px' }}></i>
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#6B7280' }}>
            Already registered?{' '}
            <Link
              href={redirectUrl && redirectUrl !== '/account' ? `/auth/login?redirect=${encodeURIComponent(redirectUrl)}` : '/auth/login'}
              style={{ color: '#173F35', fontWeight: 700 }}
            >
              Sign In Here
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
