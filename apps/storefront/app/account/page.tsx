'use client';
import { API_BASE } from '../config';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

interface UserAddress {
  id?: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  landmark?: string;
  isDefault?: boolean;
}

interface CustomerProfile {
  companyName?: string;
  gstNumber?: string;
}

export default function AccountPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'quotes'>('profile');
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Profile Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    companyName: '',
    gstNumber: '',
    street: '',
    city: 'Rajkot',
    state: 'Gujarat',
    postalCode: '360002',
    landmark: '',
  });

  const [avatar, setAvatar] = useState<string>('');
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [ordersRefreshing, setOrdersRefreshing] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const refreshOrders = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('varina_token') : null;
    if (!token) return;
    setOrdersRefreshing(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/orders?_t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const ord = await res.json();
        setOrders(ord.data || []);
      }
    } catch (e) {
      console.error('Failed to refresh orders:', e);
    } finally {
      setOrdersRefreshing(false);
    }
  };

  useEffect(() => {
    // Check if tab is specified in URL query
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam === 'orders' || tabParam === 'quotes' || tabParam === 'profile') {
        setActiveTab(tabParam as any);
      }
    }

    async function loadAccountData() {
      try {
        const token = localStorage.getItem('varina_token');
        if (!token) {
          router.push('/auth/login');
          return;
        }

        const [userRes, ordersRes, quotesRes] = await Promise.all([
          fetch(`${API_BASE}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE}/api/v1/orders`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE}/api/v1/quotations`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (userRes.ok) {
          const u = await userRes.json();
          const userData = u.data;
          setUser(userData);

          const defaultAddr = userData.addresses?.find((a: UserAddress) => a.isDefault) || userData.addresses?.[0];
          const rawPhone = (userData.phone || '').replace(/\D/g, '');
          const cleanPhone = rawPhone.length >= 10 ? rawPhone.slice(-10) : rawPhone;

          setFormData({
            name: userData.name || '',
            phone: cleanPhone,
            companyName: userData.customerProfile?.companyName || '',
            gstNumber: userData.customerProfile?.gstNumber || '',
            street: defaultAddr?.street || '',
            city: defaultAddr?.city || 'Rajkot',
            state: defaultAddr?.state || 'Gujarat',
            postalCode: defaultAddr?.postalCode || '360002',
            landmark: defaultAddr?.landmark || '',
          });

          if (userData.avatar) {
            setAvatar(userData.avatar);
            setAvatarPreview(userData.avatar);
          }
        } else if (userRes.status === 401) {
          localStorage.removeItem('varina_token');
          localStorage.removeItem('varina_user');
          router.push('/auth/login');
          return;
        }

        if (ordersRes.ok) {
          const ord = await ordersRes.json();
          setOrders(ord.data || []);
        }
        if (quotesRes.ok) {
          const q = await quotesRes.json();
          setQuotes(q.data || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadAccountData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('varina_token');
    localStorage.removeItem('varina_user');
    window.dispatchEvent(new Event('authChanged'));
    router.push('/auth/login');
  };

  // Handle profile image file selection & preview
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAlert({
        type: 'error',
        message: 'Please select a valid image file (PNG, JPG, JPEG, WEBP).',
      });
      return;
    }

    // Limit to 4MB
    if (file.size > 4 * 1024 * 1024) {
      setAlert({
        type: 'error',
        message: 'Image size exceeds 4MB. Please choose a smaller photo for optimal performance.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setAvatar(result);
      setAvatarPreview(result);
      setAlert(null);
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setAvatar('');
    setAvatarPreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Form Validation & Update Profile
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);

    // 1. Validation
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setAlert({ type: 'error', message: 'Full Name must be at least 2 characters long.' });
      return;
    }

    const phoneDigits = formData.phone.replace(/\D/g, '');
    const phoneClean = phoneDigits.length >= 10 ? phoneDigits.slice(-10) : phoneDigits;
    if (!phoneClean || phoneClean.length !== 10) {
      setAlert({ type: 'error', message: 'Please enter a valid 10-digit mobile number for order notifications.' });
      return;
    }

    if (formData.postalCode && formData.postalCode.replace(/\D/g, '').length !== 6) {
      setAlert({ type: 'error', message: 'Postal PIN Code must be exactly 6 digits.' });
      return;
    }

    if (formData.gstNumber && formData.gstNumber.trim().length > 0 && formData.gstNumber.trim().length !== 15) {
      setAlert({ type: 'error', message: 'GSTIN should be 15 alphanumeric characters if provided.' });
      return;
    }

    setIsSaving(true);

    try {
      const token = localStorage.getItem('varina_token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const payload = {
        name: formData.name.trim(),
        phone: phoneClean,
        avatar: avatar || null,
        companyName: formData.companyName.trim() || null,
        gstNumber: formData.gstNumber.trim() || null,
        street: formData.street.trim() || null,
        city: formData.city.trim() || 'Rajkot',
        state: formData.state.trim() || 'Gujarat',
        postalCode: formData.postalCode.trim() || '360002',
        landmark: formData.landmark.trim() || null,
      };

      const res = await fetch(`${API_BASE}/api/v1/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update profile. Please try again.');
      }

      // Update local storage user data
      const updatedUser = data.data;
      setUser(updatedUser);
      localStorage.setItem('varina_user', JSON.stringify({
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        avatar: updatedUser.avatar,
        role: updatedUser.role?.name || 'CUSTOMER',
      }));

      // Broadcast update across tabs and components
      window.dispatchEvent(new Event('authChanged'));

      setAlert({
        type: 'success',
        message: '✓ Your profile details and photo have been updated successfully!',
      });

      // Scroll to alert smoothly
      window.scrollTo({ top: 120, behavior: 'smooth' });
    } catch (err: any) {
      setAlert({
        type: 'error',
        message: err.message || 'Unable to save profile changes. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getOrderStatusBadge = (status: string) => {
    const config: { [key: string]: { label: string; bg: string; color: string } } = {
      DELIVERED: { label: 'Delivered / Collected', bg: '#EDF7EE', color: '#1E6B37' },
      OUT_FOR_DELIVERY: { label: 'Ready for Store Pickup', bg: '#F8F4EE', color: '#811812' },
      SHIPPED: { label: 'Ready for Pickup at Rajkot Workshop', bg: '#EFF8FF', color: '#175CD3' },
      PROCESSING: { label: 'In Production at Workshop', bg: '#FDF2FA', color: '#C11574' },
      CONFIRMED: { label: 'Order Confirmed', bg: '#F4F3FF', color: '#5925DC' },
      PENDING_PAYMENT: { label: 'Payment Scheduled', bg: '#F2F4F7', color: '#344054' },
    };
    const s = config[status] || { label: status, bg: '#F2F4F7', color: '#344054' };
    return (
      <span style={{ backgroundColor: s.bg, color: s.color, padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.04em' }}>
        {s.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <i className="fa-solid fa-circle-notch fa-spin" style={{ color: '#811812', fontSize: '36px' }}></i>
            <p style={{ color: '#811812', fontSize: '15px', fontWeight: 600 }}>Loading your account...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FAF8F5' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '36px 0 80px' }}>
        <div className="container" style={{ maxWidth: '1080px' }}>

          {/* Header Profile Banner with Live Avatar */}
          <div
            className="account-banner"
            style={{
              backgroundColor: '#1E2229',
              borderRadius: '14px',
              padding: '32px',
              color: '#FFFFFF',
              marginBottom: '28px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '24px',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
              border: '1px solid #2F3440',
            }}
          >
            <div className="account-banner-user" style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
              {/* Avatar Circle with Badge */}
              <div style={{ position: 'relative' }}>
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    style={{
                      width: '84px',
                      height: '84px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '3px solid #811812',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '84px',
                      height: '84px',
                      borderRadius: '50%',
                      backgroundColor: '#811812',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '32px',
                      fontWeight: 700,
                      border: '3px solid #E8D2A6',
                    }}
                  >
                    {user?.name ? user.name.charAt(0).toUpperCase() : <i className="fa-regular fa-user" style={{ fontSize: '30px' }}></i>}
                  </div>
                )}
                <span
                  title="Verified Account"
                  style={{
                    position: 'absolute',
                    bottom: '2px',
                    right: '2px',
                    width: '18px',
                    height: '18px',
                    backgroundColor: '#10B981',
                    borderRadius: '50%',
                    border: '2px solid #1E2229',
                  }}
                ></span>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: '#E8D2A6', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700 }}>
                    Varina Customer Account
                  </span>
                  <span
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.15)',
                      color: '#10B981',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <i className="fa-solid fa-circle-check" style={{ fontSize: '11px' }}></i> Verified Account
                  </span>
                </div>
                <h1 style={{ fontSize: '26px', fontWeight: 700, marginTop: '6px', color: '#FFFFFF', textTransform: 'capitalize' }}>
                  {user?.name || 'Valued Customer'}
                </h1>
                <p style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <span><i className="fa-regular fa-envelope" style={{ marginRight: '6px', color: '#E8D2A6' }}></i>{user?.email}</span>
                  <span><i className="fa-solid fa-phone" style={{ marginRight: '6px', color: '#E8D2A6' }}></i>+91 {(user?.phone || '').replace(/\D/g, '').slice(-10) || '7600320003'}</span>
                  <span><i className="fa-solid fa-location-dot" style={{ marginRight: '6px', color: '#E8D2A6' }}></i>Store Pickup: Rajkot</span>
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={handleLogout}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)')}
              >
                <i className="fa-solid fa-arrow-right-from-bracket"></i> Sign Out
              </button>
            </div>
          </div>

          {/* Visual Alert Notification Box */}
          {alert && (
            <div
              style={{
                padding: '16px 20px',
                borderRadius: '10px',
                marginBottom: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                backgroundColor: alert.type === 'success' ? '#F0FDF4' : '#FEF2F2',
                border: alert.type === 'success' ? '1px solid #86EFAC' : '1px solid #FCA5A5',
                color: alert.type === 'success' ? '#166534' : '#991B1B',
                boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <i
                  className={alert.type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'}
                  style={{ fontSize: '18px' }}
                ></i>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>{alert.message}</span>
              </div>
              <button
                onClick={() => setAlert(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontSize: '15px',
                  opacity: 0.7,
                }}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="account-tabs-row" style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #E5E7EB', marginBottom: '28px' }}>
            <button
              onClick={() => { setActiveTab('profile'); setAlert(null); }}
              style={{
                fontSize: '14px',
                fontWeight: 700,
                padding: '12px 18px',
                color: activeTab === 'profile' ? '#811812' : '#6B7280',
                borderBottom: activeTab === 'profile' ? '3px solid #811812' : 'none',
                marginBottom: activeTab === 'profile' ? '-2px' : '0',
                background: 'none',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <i className="fa-regular fa-id-badge" style={{ color: activeTab === 'profile' ? '#811812' : '#6B7280' }}></i>
              Edit Profile & Photo
            </button>
            <button
              onClick={() => { setActiveTab('orders'); setAlert(null); }}
              style={{
                fontSize: '14px',
                fontWeight: 700,
                padding: '12px 18px',
                color: activeTab === 'orders' ? '#811812' : '#6B7280',
                borderBottom: activeTab === 'orders' ? '3px solid #811812' : 'none',
                marginBottom: activeTab === 'orders' ? '-2px' : '0',
                background: 'none',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <i className="fa-solid fa-box-open" style={{ color: activeTab === 'orders' ? '#811812' : '#6B7280' }}></i>
              My Orders ({orders.length})
            </button>
            <button
              onClick={() => { setActiveTab('quotes'); setAlert(null); }}
              style={{
                fontSize: '14px',
                fontWeight: 700,
                padding: '12px 18px',
                color: activeTab === 'quotes' ? '#811812' : '#6B7280',
                borderBottom: activeTab === 'quotes' ? '3px solid #811812' : 'none',
                marginBottom: activeTab === 'quotes' ? '-2px' : '0',
                background: 'none',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <i className="fa-solid fa-comments" style={{ color: activeTab === 'quotes' ? '#811812' : '#6B7280' }}></i>
              Custom Inquiries ({quotes.length})
            </button>
          </div>

          {/* TAB 1: Edit Profile & Photo */}
          {activeTab === 'profile' && (
            <div
              className="account-card"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E8E2D9',
                padding: '32px',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
              }}
            >
              <div style={{ borderBottom: '1px solid #F3EFEA', paddingBottom: '20px', marginBottom: '28px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1D2026', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <i className="fa-solid fa-user-pen" style={{ color: '#811812', fontSize: '18px' }}></i>
                  <span>Personal Details & Photo Management</span>
                </h2>
                <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>
                  Keep your contact details, photo, and store pickup preferences up to date.
                </p>
              </div>

              <form onSubmit={handleProfileSubmit}>
                {/* 1. Profile Photo / Avatar Section */}
                <div
                  style={{
                    backgroundColor: '#FAF8F5',
                    borderRadius: '10px',
                    padding: '22px',
                    border: '1px solid #E8E2D9',
                    marginBottom: '32px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '24px',
                  }}
                >
                  <div style={{ position: 'relative' }}>
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Profile Preview"
                        style={{
                          width: '96px',
                          height: '96px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '3px solid #811812',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '96px',
                          height: '96px',
                          borderRadius: '50%',
                          backgroundColor: '#E5E7EB',
                          color: '#6B7280',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '32px',
                          border: '2px dashed #9CA3AF',
                        }}
                      >
                        <i className="fa-regular fa-image"></i>
                      </div>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1D2026', marginBottom: '4px' }}>
                      Profile Photo
                    </h3>
                    <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '14px', lineHeight: 1.4 }}>
                      Upload your picture or business logo. PNG, JPG, or WEBP up to 4MB supported.
                    </p>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handlePhotoChange}
                        style={{ display: 'none' }}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                          backgroundColor: '#811812',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <i className="fa-solid fa-camera"></i>
                        <span>{avatarPreview ? 'Change Photo' : 'Upload Photo'}</span>
                      </button>

                      {avatarPreview && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          style={{
                            backgroundColor: '#FFFFFF',
                            color: '#DC2626',
                            border: '1px solid #FCA5A5',
                            padding: '8px 14px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <i className="fa-regular fa-trash-can"></i>
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Account Details Grid */}
                <div className="account-form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                  {/* Full Name */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Rajeshbhai Patel"
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #D1D5DB',
                        fontSize: '14px',
                        color: '#1D2026',
                        outline: 'none',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#811812')}
                      onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                    />
                  </div>

                  {/* Registered Email (Read-Only Identity) */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label style={{ fontSize: '13px', fontWeight: 700, color: '#1D2026' }}>
                        Email Address
                      </label>
                      <span style={{ fontSize: '11px', color: '#10B981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <i className="fa-solid fa-lock" style={{ fontSize: '10px' }}></i> Primary Email
                      </span>
                    </div>
                    <input
                      type="email"
                      disabled
                      value={user?.email || ''}
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #E5E7EB',
                        backgroundColor: '#F3F4F6',
                        fontSize: '14px',
                        color: '#6B7280',
                        cursor: 'not-allowed',
                      }}
                    />
                  </div>

                  {/* 10-Digit Mobile Phone */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                      10-Digit Mobile Number *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', fontWeight: 600, color: '#6B7280' }}>
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={formData.phone}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, '');
                          setFormData({ ...formData, phone: digits.slice(0, 10) });
                        }}
                        placeholder="98765 43210"
                        style={{
                          width: '100%',
                          padding: '11px 14px 11px 48px',
                          borderRadius: '8px',
                          border: '1px solid #D1D5DB',
                          fontSize: '14px',
                          color: '#1D2026',
                          outline: 'none',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#811812')}
                        onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                      />
                    </div>
                  </div>

                  {/* Company / Business Name */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                      Company / Enterprise Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      placeholder="e.g. Somnath Hotels & Resorts"
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #D1D5DB',
                        fontSize: '14px',
                        color: '#1D2026',
                        outline: 'none',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#811812')}
                      onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                    />
                  </div>

                  {/* GSTIN */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                      GSTIN Number (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={15}
                      value={formData.gstNumber}
                      onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                      placeholder="e.g. 24AAAAA0000A1Z5"
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #D1D5DB',
                        fontSize: '14px',
                        color: '#1D2026',
                        outline: 'none',
                        textTransform: 'uppercase',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#811812')}
                      onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                    />
                  </div>

                  {/* Street Address */}
                  <div className="account-col-full" style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                      Workshop Pickup / Billing Address
                    </label>
                    <input
                      type="text"
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                      placeholder="Street, Building, Colony or Area"
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #D1D5DB',
                        fontSize: '14px',
                        color: '#1D2026',
                        outline: 'none',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#811812')}
                      onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                    />
                  </div>

                  {/* City */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                      City
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="Rajkot"
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #D1D5DB',
                        fontSize: '14px',
                        color: '#1D2026',
                        outline: 'none',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#811812')}
                      onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                    />
                  </div>

                  {/* State */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                      State
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="Gujarat"
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #D1D5DB',
                        fontSize: '14px',
                        color: '#1D2026',
                        outline: 'none',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#811812')}
                      onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                    />
                  </div>

                  {/* PIN Code */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1D2026', marginBottom: '6px' }}>
                      Postal PIN Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value.replace(/\D/g, '') })}
                      placeholder="360002"
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #D1D5DB',
                        fontSize: '14px',
                        color: '#1D2026',
                        outline: 'none',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#811812')}
                      onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                    />
                  </div>
                </div>

                {/* Submit Action Bar */}
                <div
                  style={{
                    borderTop: '1px solid #F3EFEA',
                    paddingTop: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#6B7280' }}>
                    <i className="fa-solid fa-shield-halved" style={{ color: '#10B981' }}></i>
                    <span>Your account and contact details are securely protected.</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSaving}
                    style={{
                      backgroundColor: '#811812',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '12px 28px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: 700,
                      cursor: isSaving ? 'not-allowed' : 'pointer',
                      opacity: isSaving ? 0.7 : 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '10px',
                      boxShadow: '0 4px 12px rgba(129, 24, 18, 0.25)',
                    }}
                  >
                    {isSaving ? (
                      <>
                        <i className="fa-solid fa-circle-notch fa-spin"></i>
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-cloud-arrow-up"></i>
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: Orders */}
          {activeTab === 'orders' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1D2026', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="fa-solid fa-box-open" style={{ color: '#811812' }}></i>
                    <span>Store Pickup Orders ({orders.length})</span>
                  </h2>
                  <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0' }}>
                    Confirmed reservations for direct customer collection at our Rajkot workshop.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={refreshOrders}
                  disabled={ordersRefreshing}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #D4CFC7',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#811812',
                    cursor: ordersRefreshing ? 'not-allowed' : 'pointer',
                  }}
                >
                  <i className={`fa-solid fa-arrows-rotate ${ordersRefreshing ? 'fa-spin' : ''}`}></i>
                  <span>{ordersRefreshing ? 'Updating...' : 'Refresh Orders'}</span>
                </button>
              </div>

              {orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                  <i className="fa-solid fa-box-open" style={{ fontSize: '42px', color: '#811812', margin: '0 auto 16px', display: 'block' }}></i>
                  <h3 style={{ fontSize: '20px', color: '#1D2026', marginBottom: '8px', fontWeight: 700 }}>No Orders Recorded Yet</h3>
                  <p style={{ color: '#6B7280', marginBottom: '24px', fontSize: '14px' }}>
                    All your store pickup reservations placed with your account will appear here.
                  </p>
                  <Link
                    href="/products"
                    style={{
                      backgroundColor: '#811812',
                      color: '#FFFFFF',
                      padding: '12px 24px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      display: 'inline-block',
                      textDecoration: 'none',
                    }}
                  >
                    Browse Gujarat Furniture Collection
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {orders.map((ord: any) => (
                    <div
                      key={ord.id}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E8E2D9',
                        borderRadius: '12px',
                        padding: '24px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E8E2D9', paddingBottom: '16px', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                        <div>
                          <span style={{ fontSize: '17px', fontWeight: 700, color: '#1D2026' }}>
                            Order #{ord.orderNumber}
                          </span>
                          <span style={{ fontSize: '13px', color: '#8E95A2', marginLeft: '12px' }}>
                            {new Date(ord.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            style={{
                              backgroundColor: ord.paymentStatus === 'PAID' ? '#EDF7EE' : '#FEF3F2',
                              color: ord.paymentStatus === 'PAID' ? '#1E6B37' : '#B42318',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                            }}
                          >
                            Payment: {ord.paymentStatus || 'PAID'}
                          </span>
                          {getOrderStatusBadge(ord.status)}
                        </div>
                      </div>

                      {/* Items */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                        {ord.items?.map((it: any) => (
                          <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', alignItems: 'center' }}>
                            <span style={{ color: '#1D2026', fontWeight: 600 }}>
                              {it.quantity}x {it.title || it.productTitle || 'Handcrafted Solid Wood Furniture'} {it.sku ? <span style={{ color: '#8E95A2', fontSize: '12px' }}>({it.sku})</span> : null}
                            </span>
                            <span style={{ color: '#1D2026', fontWeight: 700 }}>
                              ₹{(it.totalPrice || (it.unitPrice || it.price || 0) * it.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Store Pickup Notice & WhatsApp Coordination */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E8E2D9', paddingTop: '16px', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                          <div style={{ fontSize: '12px', color: '#6B7280' }}>
                            Pickup Location: <strong style={{ color: '#811812' }}>Rajkot Workshop (Free Store Pickup)</strong>
                          </div>
                          <a
                            href={`https://wa.me/917600320003?text=Namaste%20Varina%20Furniture%2C%20I%20am%20enquiring%20about%20my%20Order%20%23${ord.orderNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              marginTop: '6px',
                              fontSize: '12px',
                              color: '#25D366',
                              fontWeight: 700,
                              textDecoration: 'none',
                            }}
                          >
                            <i className="fa-brands fa-whatsapp"></i>
                            <span>Coordinate Pickup on WhatsApp</span>
                          </a>
                        </div>
                        <span style={{ fontSize: '18px', fontWeight: 800, color: '#811812' }}>
                          Total: ₹{ord.totalAmount?.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Quotes / Custom Inquiries */}
          {activeTab === 'quotes' && (
            <div>
              {quotes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E8E2D9' }}>
                  <i className="fa-solid fa-ruler-combined" style={{ fontSize: '42px', color: '#811812', margin: '0 auto 16px', display: 'block' }}></i>
                  <h3 style={{ fontSize: '20px', color: '#1D2026', marginBottom: '8px', fontWeight: 700 }}>No Custom Inquiries</h3>
                  <p style={{ color: '#6B7280', marginBottom: '24px', fontSize: '14px' }}>
                    Request custom solid wood dining tables, royal swings, or sofas built to your exact dimensions in Rajkot.
                  </p>
                  <Link
                    href="/custom-quote"
                    style={{
                      backgroundColor: '#811812',
                      color: '#FFFFFF',
                      padding: '12px 24px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      display: 'inline-block',
                      textDecoration: 'none',
                    }}
                  >
                    Request Custom Furniture
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {quotes.map((q: any) => (
                    <div
                      key={q.id}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E8E2D9',
                        borderRadius: '12px',
                        padding: '24px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '16px', fontWeight: 700, color: '#1D2026' }}>
                          Inquiry #{q.quoteNumber} — {q.roomType}
                        </span>
                        <span style={{ backgroundColor: 'rgba(129, 24, 18, 0.1)', color: '#811812', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>
                          {q.status}
                        </span>
                      </div>
                      <p style={{ fontSize: '13px', color: '#6B7280', marginBottom: '8px' }}>
                        Timber: <strong>{q.woodType}</strong> • Dimensions: <strong>{q.dimensions}</strong>
                      </p>
                      {q.notes && (
                        <p style={{ fontSize: '13px', color: '#555A64', fontStyle: 'italic', backgroundColor: '#FAF8F5', padding: '12px', borderRadius: '6px' }}>
                          "{q.notes}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}
