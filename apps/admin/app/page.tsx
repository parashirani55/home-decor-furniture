'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { API_BASE, LIVE_STORE_URL } from './config';
import logoLight from '../public/images/home-decor-logo.png';
import logoDark from '../public/images/home-decor-logo.png';
import iconLight from '../public/images/home-decor-logo.png';

// Home Decor Furniture SweetAlert Helper Utilities
const showToast = (title: string, icon: 'success' | 'info' | 'warning' | 'error' = 'success') => {
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon,
    title,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
    background: '#1A1C23',
    color: '#F8F6F2',
    iconColor: icon === 'success' ? '#247A50' : icon === 'error' ? '#173F35' : '#C4A46C',
  });
};

const showSuccessAlert = (title: string, text?: string) => {
  return Swal.fire({
    icon: 'success',
    title,
    text,
    confirmButtonColor: '#173F35',
    background: '#FFFFFF',
    color: '#1D2026',
    confirmButtonText: 'Done',
  });
};

const showErrorAlert = (title: string, text?: string) => {
  return Swal.fire({
    icon: 'error',
    title,
    text,
    confirmButtonColor: '#173F35',
    background: '#FFFFFF',
    color: '#1D2026',
    confirmButtonText: 'Understood',
  });
};

const showConfirmDialog = async (title: string, text: string, confirmText: string = 'Yes, Proceed') => {
  return Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#173F35',
    cancelButtonColor: '#6B7280',
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancel',
    background: '#FFFFFF',
    color: '#1D2026',
  });
};

interface ParsedAddress {
  fullName: string;
  phone: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  deliveryNotes: string;
  isStorePickup: boolean;
  formattedText: string;
}

const parseShippingAddress = (rawAddress: any): ParsedAddress => {
  let addr: any = {};
  if (typeof rawAddress === 'string') {
    try {
      addr = JSON.parse(rawAddress);
    } catch {
      addr = { street: rawAddress };
    }
  } else if (typeof rawAddress === 'object' && rawAddress !== null) {
    addr = rawAddress;
  }

  const fullName = String(addr.fullName || '').trim();
  const phone = String(addr.phone || '').trim();
  const street = String(addr.street || '').trim();
  const landmark = String(addr.landmark || '').trim();
  const city = String(addr.city || '').trim();
  const state = String(addr.state || '').trim();
  const postalCode = String(addr.postalCode || '').trim();
  const deliveryNotes = String(addr.deliveryNotes || '').trim();

  const isStorePickup =
    deliveryNotes.toUpperCase().includes('STORE PICKUP') ||
    street.toLowerCase().includes('workshop pickup') ||
    deliveryNotes.toLowerCase().includes('rajkot workshop');

  const parts = [
    street,
    landmark ? `Near ${landmark}` : '',
    city,
    state ? (postalCode ? `${state} - ${postalCode}` : state) : postalCode,
  ].filter(Boolean);

  const formattedText = parts.length > 0 ? parts.join(', ') : 'Home Decor Furniture Rajkot Workshop';

  return {
    fullName,
    phone,
    street,
    landmark,
    city,
    state,
    postalCode,
    deliveryNotes,
    isStorePickup,
    formattedText,
  };
};

const getItemImageUrl = (item: any): string => {
  if (!item) return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80';
  if (item.variant?.imageUrl) return item.variant.imageUrl;
  if (Array.isArray(item.product?.images) && item.product.images.length > 0) {
    const primary = item.product.images.find((img: any) => img.isPrimary);
    const chosen = primary || item.product.images[0];
    return typeof chosen === 'string' ? chosen : chosen.url;
  }
  if (typeof item.product?.image === 'string' && item.product.image) return item.product.image;
  if (typeof item.imageUrl === 'string' && item.imageUrl) return item.imageUrl;
  if (typeof item.image === 'string' && item.image) return item.image;
  return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80';
};

const getOrderStatusBadge = (status: string) => {
  const s = String(status || '').toUpperCase();
  switch (s) {
    case 'DELIVERED':
      return {
        bg: '#DCFCE7',
        color: '#15803D',
        border: '1px solid #86EFAC',
        icon: 'fa-circle-check',
      };
    case 'CONFIRMED':
      return {
        bg: '#EFF6FF',
        color: '#1D4ED8',
        border: '1px solid #BFDBFE',
        icon: 'fa-clipboard-check',
      };
    case 'PROCESSING':
    case 'IN_PRODUCTION':
    case 'READY_FOR_DISPATCH':
      return {
        bg: '#F5F3FF',
        color: '#6D28D9',
        border: '1px solid #DDD6FE',
        icon: 'fa-gears',
      };
    case 'SHIPPED':
    case 'OUT_FOR_DELIVERY':
      return {
        bg: '#ECFDF5',
        color: '#0F766E',
        border: '1px solid #99F6E4',
        icon: 'fa-truck-fast',
      };
    case 'CANCELLED':
      return {
        bg: '#FEE2E2',
        color: '#B91C1C',
        border: '1px solid #FECACA',
        icon: 'fa-ban',
      };
    default:
      return {
        bg: '#FEF3C7',
        color: '#B45309',
        border: '1px solid #FCD34D',
        icon: 'fa-clock',
      };
  }
};

export default function AdminDashboardPage() {
  const router = useRouter();

  // Collapsable & Mobile Sidebar states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'products'
    | 'product-editor'
    | 'categories'
    | 'customers'
    | 'orders'
    | 'invoices'
    | 'quotations'
    | 'inventory'
    | 'members'
    | 'deliveries'
    | 'warranty'
    | 'coupons'
    | 'cms'
    | 'settings'
  >('overview');

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Data states from MySQL
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);

  // Search queries
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedProductCategory, setSelectedProductCategory] = useState<string>('ALL');

  // Pagination states
  const [productPage, setProductPage] = useState(1);
  const [productLimit, setProductLimit] = useState(15);
  const [orderPage, setOrderPage] = useState(1);
  const [orderLimit, setOrderLimit] = useState(15);
  const [customerPage, setCustomerPage] = useState(1);
  const [customerLimit, setCustomerLimit] = useState(15);

  // Modals for CRUD operations
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);

  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [editingQuote, setEditingQuote] = useState<any>(null);

  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);

  const [showStockModal, setShowStockModal] = useState(false);

  const [invoiceOrder, setInvoiceOrder] = useState<any>(null);
  const [invoiceData, setInvoiceData] = useState<any>(null);

  // Order Detail Modal states
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<any>(null);
  const [orderCarrierInput, setOrderCarrierInput] = useState<string>('Delhivery Express');
  const [orderTrackingInput, setOrderTrackingInput] = useState<string>('');
  const [isUpdatingTracking, setIsUpdatingTracking] = useState<boolean>(false);

  // Local file upload state
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState<string>('');
  const [uploadTab, setUploadTab] = useState<'file' | 'url'>('file');

  const [galleryUrlInput, setGalleryUrlInput] = useState('');

  // Form states
  const [productForm, setProductForm] = useState<{
    title: string;
    slug: string;
    sku: string;
    basePrice: string;
    salePrice: string;
    material: string;
    woodType: string;
    finish: string;
    dimensions: string;
    weightKg: string;
    categoryId: string;
    description: string;
    shortDescription: string;
    careInstructions: string;
    assemblyRequired: boolean;
    assemblyNotes: string;
    isCustomizable: boolean;
    image: string;
    images: string[];
    stockQuantity: string;
    warrantyYears: string;
    isActive: boolean;
    isFeatured: boolean;
    isBestseller: boolean;
    isNewArrival: boolean;
  }>({
    title: '',
    slug: '',
    sku: '',
    basePrice: '',
    salePrice: '',
    material: 'SAAGWOOD',
    woodType: '100% Solid Aged Saagwood',
    finish: 'Warm Walnut Satin',
    dimensions: '72in L x 36in W x 30in H',
    weightKg: '65',
    categoryId: '',
    description: '',
    shortDescription: '',
    careInstructions: 'Dust weekly using a soft microfiber cloth. Avoid commercial silicone sprays which create sticky residues. Apply natural beeswax conditioner once annually to maintain timber lustre.',
    assemblyRequired: true,
    assemblyNotes: 'Assisted vehicle loading & inspection at Rajkot workshop (No Delivery)',
    isCustomizable: true,
    image: '',
    images: [],
    stockQuantity: '10',
    warrantyYears: '10',
    isActive: true,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: true,
  });

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    imageUrl: '',
  });

  const [customerForm, setCustomerForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: 'Customer@123',
    companyName: '',
    gstNumber: '',
    city: 'Rajkot',
    state: 'Gujarat',
    status: 'ACTIVE',
  });

  const [selectedQuoteDetail, setSelectedQuoteDetail] = useState<any>(null);
  const [quoteImageMode, setQuoteImageMode] = useState<'upload' | 'url'>('upload');

  const [quoteForm, setQuoteForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    roomType: 'Living Room',
    woodType: 'SAAGWOOD',
    finish: 'Natural Honey Matte',
    dimensions: '84in L x 42in W x 30in H',
    estimatedBudget: '',
    estimatedPrice: '',
    notes: '',
    referenceImageUrl: '',
    status: 'SUBMITTED',
  });

  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    roleId: '',
    department: 'Store Operations',
    branchId: 'Jaipur HQ',
  });

  const [stockForm, setStockForm] = useState({
    inventoryId: '',
    type: 'INWARD',
    quantity: '5',
    reason: 'Artisan workshop kiln arrival from Jaipur atelier',
  });

  // Auth check & data load
  useEffect(() => {
    const token = localStorage.getItem('hdf_admin_token');
    const userStr = localStorage.getItem('hdf_admin_user');

    if (!token) {
      router.push('/login');
      return;
    }

    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (e) {
        // ignore
      }
    }

    loadAllData(token);
  }, [router]);

  const isSuperAdmin =
    currentUser?.role === 'SUPER_ADMIN' || currentUser?.email === 'admin@homedecorfurniture.in' || currentUser?.email === 'admin@varinafurniture.in';
  const isEditor =
    currentUser?.role === 'EDITOR' || currentUser?.email === 'editor@homedecorfurniture.in' || currentUser?.email === 'editor@varinafurniture.in';

  const loadAllData = async (token: string) => {
    setLoading(true);
    const headers = {
      Authorization: `Bearer ${token}`,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      Pragma: 'no-cache',
    };
    const t = Date.now();

    try {
      const fetches: Promise<any>[] = [
        fetch(`${API_BASE}/api/v1/reports/dashboard?_t=${t}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/api/v1/products?limit=all&_t=${t}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/api/v1/categories?_t=${t}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/api/v1/users/customers?limit=all&_t=${t}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/api/v1/orders?limit=all&_t=${t}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/api/v1/quotations?limit=all&_t=${t}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/api/v1/inventory?limit=all&_t=${t}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/api/v1/inventory/movements?_t=${t}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/api/v1/roles?_t=${t}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/api/v1/members?limit=all&_t=${t}`, { headers, cache: 'no-store' }),
      ];

      const results = await Promise.allSettled(fetches);

      const getJson = async (idx: number) => {
        const r = results[idx];
        if (r.status === 'fulfilled' && r.value.ok) {
          const res = await r.value.json();
          return res.data;
        }
        return null;
      };

      const dashData = await getJson(0);
      const prodsData = await getJson(1);
      const catsData = await getJson(2);
      const custData = await getJson(3);
      const ordersData = await getJson(4);
      const quotesData = await getJson(5);
      const invData = await getJson(6);
      const movData = await getJson(7);
      const rolesData = await getJson(8);
      const membersData = await getJson(9);

      if (dashData) setDashboardStats(dashData);
      if (prodsData) {
        setProducts(prodsData || []);
        if (typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.search);
          const reqTab = urlParams.get('tab');
          const reqId = urlParams.get('id');
          if (reqTab === 'product-editor') {
            if (reqId) {
              const clean = decodeURIComponent(reqId).toLowerCase();
              const found = (prodsData || []).find(
                (p: any) =>
                  p.id.toLowerCase() === clean ||
                  (p.slug && p.slug.toLowerCase() === clean) ||
                  (p.sku && p.sku.toLowerCase() === clean)
              );
              if (found) {
                handleEditProductClick(found);
              }
            }
          }
        }
      }
      if (catsData) setCategories(catsData || []);
      if (custData) setCustomers(custData || []);
      if (ordersData) setOrders(ordersData || []);
      if (quotesData) setQuotations(quotesData || []);
      if (invData) setInventory(invData || []);
      if (movData) setMovements(movData || []);
      if (rolesData) setRoles(rolesData || []);
      if (membersData) setMembers(membersData || []);
    } catch (e) {
      console.error('Error fetching admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('hdf_admin_token');
    localStorage.removeItem('hdf_admin_user');
    router.push('/login');
  };

  // --- Product Image Gallery Upload (Multiple Files & URL) ---
  const handleFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingFile(true);
    const token = localStorage.getItem('hdf_admin_token');
    const newUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const res = await fetch(`${API_BASE}/api/v1/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            file: base64Data,
            filename: file.name,
            folder: 'catalog',
          }),
        });

        const data = await res.json();
        if (res.ok && data.data?.url) {
          newUrls.push(data.data.url);
        } else {
          newUrls.push(base64Data);
        }
      } catch (err) {
        console.error('File upload error:', file.name, err);
      }
    }

    setProductForm((prev) => {
      const combined = [...prev.images, ...newUrls];
      return {
        ...prev,
        images: combined,
        image: combined[0] || prev.image,
      };
    });
    setUploadedPreview(newUrls[0] || '');
    setUploadingFile(false);
    if (newUrls.length > 0) {
      showToast(`${newUrls.length} photo(s) added to gallery!`, 'success');
    }
  };

  const handleAddGalleryUrl = () => {
    if (!galleryUrlInput.trim()) return;
    const url = galleryUrlInput.trim();
    setProductForm((prev) => {
      const combined = [...prev.images, url];
      return {
        ...prev,
        images: combined,
        image: combined[0] || prev.image,
      };
    });
    setGalleryUrlInput('');
    showToast('Image URL added to gallery!', 'success');
  };

  const handleSetPrimaryImage = (index: number) => {
    setProductForm((prev) => {
      const chosen = prev.images[index];
      const reordered = [chosen, ...prev.images.filter((_, idx) => idx !== index)];
      return {
        ...prev,
        images: reordered,
        image: chosen,
      };
    });
    showToast('Cover image updated!', 'info');
  };

  const handleRemoveGalleryImage = (index: number) => {
    setProductForm((prev) => {
      const filtered = prev.images.filter((_, idx) => idx !== index);
      return {
        ...prev,
        images: filtered,
        image: filtered[0] || '',
      };
    });
  };

  // =========================================================
  // CRUD 1: PRODUCTS (Create, Update, Delete)
  // =========================================================
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('hdf_admin_token');
    const finalImages =
      productForm.images.length > 0
        ? productForm.images
        : (productForm.image || uploadedPreview)
        ? [productForm.image || uploadedPreview]
        : ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'];

    try {
      const isEditing = Boolean(editingProduct);
      const url = isEditing
        ? `${API_BASE}/api/v1/products/${editingProduct.id}`
        : `${API_BASE}/api/v1/products`;
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: productForm.title,
          slug:
            productForm.slug ||
            productForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
          sku: productForm.sku || `HDF-${Math.floor(1000 + Math.random() * 9000)}`,
          basePrice: parseFloat(productForm.basePrice),
          salePrice: productForm.salePrice ? parseFloat(productForm.salePrice) : null,
          material: productForm.material,
          woodType: productForm.woodType,
          finish: productForm.finish,
          dimensions: productForm.dimensions,
          weightKg: productForm.weightKg ? parseFloat(productForm.weightKg) : null,
          categoryId: productForm.categoryId || categories[0]?.id,
          shortDescription:
            productForm.shortDescription || `${productForm.title} handcrafted in solid timber.`,
          description:
            productForm.description ||
            `${productForm.title} handcrafted by master artisans with authentic solid wood.`,
          careInstructions: productForm.careInstructions,
          assemblyRequired: Boolean(productForm.assemblyRequired),
          assemblyNotes: productForm.assemblyNotes,
          isCustomizable: Boolean(productForm.isCustomizable),
          warrantyYears: parseInt(productForm.warrantyYears || '10', 10),
          stockQuantity: parseInt(productForm.stockQuantity || '10', 10),
          isActive: Boolean(productForm.isActive),
          isFeatured: Boolean(productForm.isFeatured),
          isBestseller: Boolean(productForm.isBestseller),
          isNewArrival: Boolean(productForm.isNewArrival),
          images: finalImages,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Product save failed');

      setShowProductModal(false);
      setUploadedPreview('');

      // Immediately synchronize local products state
      if (data.data) {
        if (isEditing) {
          setProducts((prev) => prev.map((p) => (p.id === data.data.id ? { ...p, ...data.data } : p)));
        } else {
          setProducts((prev) => [data.data, ...prev]);
        }
      }

      await loadAllData(token!);

      const result = await Swal.fire({
        icon: 'success',
        title: isEditing ? 'Product Updated Successfully!' : 'Product Published to Catalog!',
        text: 'All 24 specifications, pricing, gallery photos, and descriptions have been synchronized with the live storefront.',
        showCancelButton: true,
        confirmButtonText: 'Return to Products Catalog',
        cancelButtonText: 'Stay on Edit Page',
        confirmButtonColor: '#173F35',
        cancelButtonColor: '#64748B',
      });

      if (result.isConfirmed) {
        setEditingProduct(null);
        setActiveTab('products');
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', '/?tab=products');
        }
      } else if (!isEditing && data.data) {
        setEditingProduct(data.data);
      }
    } catch (err: any) {
      showErrorAlert('Product Save Failed', err.message);
    }
  };

  const handleAddNewProductClick = () => {
    setEditingProduct(null);
    setProductForm({
      title: '',
      slug: '',
      sku: `HDF-SS-${Math.floor(1000 + Math.random() * 9000)}`,
      basePrice: '',
      salePrice: '',
      material: 'SAAGWOOD',
      woodType: '100% Solid Aged Saagwood',
      finish: 'Warm Walnut Satin',
      dimensions: '72in L x 36in W x 30in H',
      weightKg: '65',
      categoryId: categories.length > 0 ? categories[0].id : '',
      description: '',
      shortDescription: '',
      careInstructions: 'Dust weekly using a soft microfiber cloth. Avoid commercial silicone sprays which create sticky residues. Apply natural beeswax conditioner once annually to maintain timber lustre.',
      assemblyRequired: true,
      assemblyNotes: 'Assisted vehicle loading & inspection at Rajkot workshop (No Delivery)',
      isCustomizable: true,
      image: '',
      images: [],
      stockQuantity: '10',
      warrantyYears: '10',
      isActive: true,
      isFeatured: false,
      isBestseller: false,
      isNewArrival: true,
    });
    setUploadedPreview('');
    setShowProductModal(false);
    setActiveTab('product-editor');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '/?tab=product-editor');
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const handleEditProductClick = (prod: any) => {
    setEditingProduct(prod);
    const existingImages: string[] = Array.isArray(prod.images)
      ? prod.images.map((img: any) => (typeof img === 'string' ? img : img?.url)).filter(Boolean)
      : prod.image
      ? [prod.image]
      : [];

    setProductForm({
      title: prod.title || '',
      slug: prod.slug || '',
      sku: prod.sku || '',
      basePrice: String(prod.basePrice ?? ''),
      salePrice: prod.salePrice ? String(prod.salePrice) : '',
      material: prod.material || 'SAAGWOOD',
      woodType: prod.woodType || '100% Solid Aged Saagwood',
      finish: prod.finish || 'Warm Walnut Satin',
      dimensions: prod.dimensions || '72in L x 36in W x 30in H',
      weightKg: prod.weightKg ? String(prod.weightKg) : '65',
      categoryId: prod.categoryId || prod.category?.id || (categories.length > 0 ? categories[0].id : ''),
      description: prod.description || '',
      shortDescription: prod.shortDescription || '',
      careInstructions: prod.careInstructions || 'Dust weekly using a soft microfiber cloth. Avoid commercial silicone sprays which create sticky residues. Apply natural beeswax conditioner once annually to maintain timber lustre.',
      assemblyRequired: prod.assemblyRequired !== undefined ? Boolean(prod.assemblyRequired) : true,
      assemblyNotes: prod.assemblyNotes || 'Assisted vehicle loading & inspection at Rajkot workshop (No Delivery)',
      isCustomizable: prod.isCustomizable !== undefined ? Boolean(prod.isCustomizable) : true,
      image: existingImages[0] || prod.image || '',
      images: existingImages,
      stockQuantity: String(prod.stockQuantity || (prod.variants?.[0]?.stockQuantity ?? '10')),
      warrantyYears: String(prod.warrantyYears || '10'),
      isActive: prod.isActive !== undefined ? Boolean(prod.isActive) : true,
      isFeatured: Boolean(prod.isFeatured),
      isBestseller: Boolean(prod.isBestseller),
      isNewArrival: Boolean(prod.isNewArrival),
    });
    setUploadedPreview(existingImages[0] || prod.image || '');
    setShowProductModal(false);
    setActiveTab('product-editor');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/?tab=product-editor&id=${encodeURIComponent(prod.slug || prod.sku || prod.id)}`);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    const confirm = await showConfirmDialog(
      'Archive Product?',
      `Are you sure you want to delete/archive "${title}"? It will no longer appear on the live storefront.`,
      'Yes, Archive It'
    );
    if (!confirm.isConfirmed) return;

    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete product');
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast(`Product "${title}" archived.`, 'success');
      loadAllData(token!);
    } catch (err: any) {
      showErrorAlert('Archive Failed', err.message);
    }
  };

  // =========================================================
  // CRUD 2: CATEGORIES (Create, Update, Delete)
  // =========================================================
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const isEditing = Boolean(editingCategory);
      const url = isEditing
        ? `${API_BASE}/api/v1/categories/${editingCategory.id}`
        : `${API_BASE}/api/v1/categories`;
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(categoryForm),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Category save failed');

      setShowCategoryModal(false);
      setEditingCategory(null);
      setCategoryForm({ name: '', slug: '', description: '', imageUrl: '' });
      await loadAllData(token!);
      showSuccessAlert(isEditing ? 'Category Updated!' : 'Category Created!', 'Category list synchronized.');
    } catch (err: any) {
      showErrorAlert('Category Save Failed', err.message);
    }
  };

  const handleEditCategoryClick = (cat: any) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      imageUrl: cat.imageUrl || '',
    });
    setShowCategoryModal(true);
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    const confirm = await showConfirmDialog('Remove Category?', `Are you sure you want to remove category "${name}"?`, 'Yes, Remove');
    if (!confirm.isConfirmed) return;
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete category');
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast(`Category "${name}" removed.`, 'success');
      loadAllData(token!);
    } catch (err: any) {
      showErrorAlert('Delete Failed', err.message);
    }
  };

  // =========================================================
  // CRUD 3: WEBSITE USERS / CUSTOMERS (Create, Update, Delete)
  // =========================================================
  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const isEditing = Boolean(editingCustomer);
      const url = isEditing
        ? `${API_BASE}/api/v1/users/customers/${editingCustomer.id}`
        : `${API_BASE}/api/v1/users/customers`;
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(customerForm),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Customer save failed');

      setShowCustomerModal(false);
      setEditingCustomer(null);
      setCustomerForm({
        name: '',
        email: '',
        phone: '',
        password: 'Customer@123',
        companyName: '',
        gstNumber: '',
        city: 'Rajkot',
        state: 'Gujarat',
        status: 'ACTIVE',
      });
      await loadAllData(token!);
      showSuccessAlert(isEditing ? 'Customer Details Updated!' : 'Website User Registered Successfully!');
    } catch (err: any) {
      showErrorAlert('Customer Save Failed', err.message);
    }
  };

  const handleEditCustomerClick = (c: any) => {
    setEditingCustomer(c);
    setCustomerForm({
      name: c.name || '',
      email: c.email || '',
      phone: c.phone || '',
      password: '',
      companyName: c.companyName || '',
      gstNumber: c.gstNumber || '',
      city: c.addresses?.[0]?.city || 'Rajkot',
      state: c.addresses?.[0]?.state || 'Gujarat',
      status: c.status || 'ACTIVE',
    });
    setShowCustomerModal(true);
  };

  const handleDeleteCustomer = async (id: string, name: string) => {
    const confirm = await showConfirmDialog('Delete User?', `Are you sure you want to delete website user "${name}"?`, 'Yes, Delete');
    if (!confirm.isConfirmed) return;
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/users/customers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Delete failed');
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      showToast(data.message || 'Customer deleted.', 'success');
      loadAllData(token!);
    } catch (err: any) {
      showErrorAlert('Delete Failed', err.message);
    }
  };

  const handleToggleCustomerStatus = async (c: any) => {
    const newStatus = c.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/users/customers/${c.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Status update failed');
      setCustomers((prev) => prev.map((cust) => (cust.id === c.id ? { ...cust, status: newStatus } : cust)));
      showToast(`User ${c.name} status set to ${newStatus}`, 'success');
      loadAllData(token!);
    } catch (err: any) {
      showErrorAlert('Status Update Failed', err.message);
    }
  };

  // =========================================================
  // CRUD 4: ORDERS & INVOICES (Update, Delete, Invoice)
  // =========================================================
  const handleOpenOrderDetail = async (order: any) => {
    setSelectedOrderDetail(order);
    setOrderCarrierInput(order.carrier || 'Delhivery Express');
    setOrderTrackingInput(order.trackingNumber || '');
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/orders/${order.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setSelectedOrderDetail(json.data);
          setOrderCarrierInput(json.data.carrier || 'Delhivery Express');
          setOrderTrackingInput(json.data.trackingNumber || '');
        }
      }
    } catch (err) {
      console.error('Failed to fetch detailed order information', err);
    }
  };

  const handleSaveOrderTracking = async (orderId: string) => {
    const token = localStorage.getItem('hdf_admin_token');
    try {
      setIsUpdatingTracking(true);
      const res = await fetch(`${API_BASE}/api/v1/orders/${orderId}/tracking`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          carrier: orderCarrierInput,
          trackingNumber: orderTrackingInput,
        }),
      });
      if (!res.ok) throw new Error('Failed to update tracking');
      showToast('Logistics & tracking details updated', 'success');
      setSelectedOrderDetail((prev: any) => ({
        ...prev,
        carrier: orderCarrierInput,
        trackingNumber: orderTrackingInput,
      }));
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, carrier: orderCarrierInput, trackingNumber: orderTrackingInput }
            : o
        )
      );
    } catch (err: any) {
      showErrorAlert('Tracking Update Error', err.message);
    } finally {
      setIsUpdatingTracking(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    const token = localStorage.getItem('hdf_admin_token');
    // Immediate UI synchronization
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    setSelectedOrderDetail((prev: any) => (prev && prev.id === orderId ? { ...prev, status: newStatus } : prev));
    try {
      const res = await fetch(`${API_BASE}/api/v1/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
          comment: `Status updated to ${newStatus} by ${currentUser?.name || 'Staff'}`,
        }),
      });
      if (!res.ok) throw new Error('Status transition failed');
      showToast(`Order status updated to ${newStatus}`, 'success');
      loadAllData(token!);
    } catch (err: any) {
      showErrorAlert('Status Transition Failed', err.message);
      loadAllData(token!);
    }
  };

  const handleDeleteOrder = async (id: string, orderNumber: string) => {
    const confirm = await showConfirmDialog('Delete Order?', `Are you sure you want to permanently delete order ${orderNumber}?`, 'Yes, Delete');
    if (!confirm.isConfirmed) return;
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/orders/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Delete order failed');
      setOrders((prev) => prev.filter((o) => o.id !== id));
      showToast(data.message || 'Order deleted.', 'success');
      loadAllData(token!);
    } catch (err: any) {
      showErrorAlert('Delete Failed', err.message);
    }
  };

  const handleViewInvoice = async (order: any) => {
    setInvoiceOrder(order);
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/orders/${order.id}/invoice`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setInvoiceData(json.data);
      }
    } catch (err) {
      console.error('Invoice fetch error:', err);
    }
  };

  // =========================================================
  // CRUD 5: CUSTOM ORDERS / QUOTATIONS (Create, Update, Delete)
  // =========================================================
  const handleSaveQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const isEditing = Boolean(editingQuote);
      const url = isEditing
        ? `${API_BASE}/api/v1/quotations/${editingQuote.id}`
        : `${API_BASE}/api/v1/quotations`;
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(quoteForm),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Quote save failed');

      setShowQuoteModal(false);
      setEditingQuote(null);
      await loadAllData(token!);
      showSuccessAlert(isEditing ? 'Custom Inquiry Updated!' : 'Custom Quote Created!');
    } catch (err: any) {
      showErrorAlert('Quotation Save Failed', err.message);
    }
  };

  const handleQuoteImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showErrorAlert('File Too Large', 'Please select an image smaller than 10MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setQuoteForm((prev) => ({ ...prev, referenceImageUrl: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleEditQuoteClick = (q: any) => {
    setEditingQuote(q);
    setQuoteForm({
      customerName: q.customerName || '',
      customerEmail: q.customerEmail || '',
      customerPhone: q.customerPhone || '',
      roomType: q.roomType || 'Living Room',
      woodType: q.woodType || 'SAAGWOOD',
      finish: q.finish || 'Natural Honey Matte',
      dimensions: q.dimensions || '84in L x 42in W x 30in H',
      estimatedBudget: q.estimatedBudget ? String(q.estimatedBudget) : '',
      estimatedPrice: q.estimatedPrice ? String(q.estimatedPrice) : '',
      notes: q.notes || '',
      referenceImageUrl: q.referenceImageUrl || '',
      status: q.status || 'SUBMITTED',
    });
    setShowQuoteModal(true);
  };

  const handleDeleteQuotation = async (id: string, quoteNumber: string) => {
    const confirm = await showConfirmDialog('Delete Quotation?', `Are you sure you want to delete quotation ${quoteNumber}?`, 'Yes, Delete');
    if (!confirm.isConfirmed) return;
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/quotations/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete quotation');
      setQuotations((prev) => prev.filter((q) => q.id !== id));
      showToast(data.message || 'Quotation deleted.', 'success');
      loadAllData(token!);
    } catch (err: any) {
      showErrorAlert('Delete Failed', err.message);
    }
  };

  const handleConvertQuoteToOrder = async (quoteId: string) => {
    const confirm = await showConfirmDialog('Convert to Order?', 'This will convert this quote into an active sales order and register the customer.', 'Yes, Convert to Order');
    if (!confirm.isConfirmed) return;
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/quotations/${quoteId}/convert-to-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Conversion failed');
      await loadAllData(token!);
      showSuccessAlert('Order Created!', data.message || 'Quote converted to live sales order.');
    } catch (err: any) {
      showErrorAlert('Conversion Failed', err.message);
    }
  };

  // =========================================================
  // CRUD 6: STAFF MEMBERS (Create, Update, Delete)
  // =========================================================
  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const isEditing = Boolean(editingMember);
      const url = isEditing
        ? `${API_BASE}/api/v1/members/${editingMember.id}`
        : `${API_BASE}/api/v1/members`;
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(memberForm),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Staff member save failed');

      setShowMemberModal(false);
      setEditingMember(null);
      await loadAllData(token!);
      showSuccessAlert(isEditing ? 'Staff Member Updated!' : 'Staff Member Account Created!');
    } catch (err: any) {
      showErrorAlert('Member Save Failed', err.message);
    }
  };

  const handleDeleteMember = async (id: string, name: string) => {
    const confirm = await showConfirmDialog('Remove Staff Member?', `Are you sure you want to remove staff member ${name}?`, 'Yes, Remove');
    if (!confirm.isConfirmed) return;
    const token = localStorage.getItem('hdf_admin_token');
    try {
      const res = await fetch(`${API_BASE}/api/v1/members/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete member');
      setMembers((prev) => prev.filter((m) => m.id !== id));
      showToast(data.message || 'Staff member removed.', 'success');
      loadAllData(token!);
    } catch (err: any) {
      showErrorAlert('Remove Failed', err.message);
    }
  };

  // Filtered queries
  const filteredProducts = products.filter((p) => {
    const q = (productSearch || '').toLowerCase();
    const matchesSearch =
      !productSearch ||
      p.title?.toLowerCase().includes(q) ||
      p.sku?.toLowerCase().includes(q) ||
      p.material?.toLowerCase().includes(q) ||
      p.woodType?.toLowerCase().includes(q);

    const matchesCategory =
      selectedProductCategory === 'ALL' ||
      p.categoryId === selectedProductCategory ||
      p.category?.name === selectedProductCategory;

    return matchesSearch && matchesCategory;
  });

  const productTotalPages = Math.ceil(filteredProducts.length / (productLimit === -1 ? 1 : productLimit)) || 1;
  const paginatedProducts = productLimit === -1
    ? filteredProducts
    : filteredProducts.slice((productPage - 1) * productLimit, productPage * productLimit);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name?.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.email?.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone?.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.companyName?.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const filteredOrders = orders.filter((o) => {
    const q = orderSearch.toLowerCase();
    const parsed = parseShippingAddress(o.shippingAddress);
    return (
      o.orderNumber?.toLowerCase().includes(q) ||
      o.user?.name?.toLowerCase().includes(q) ||
      o.user?.email?.toLowerCase().includes(q) ||
      o.status?.toLowerCase().includes(q) ||
      parsed.fullName.toLowerCase().includes(q) ||
      parsed.phone.toLowerCase().includes(q) ||
      parsed.street.toLowerCase().includes(q) ||
      parsed.city.toLowerCase().includes(q) ||
      parsed.deliveryNotes.toLowerCase().includes(q)
    );
  });

  const filteredInvoices = orders.filter((o) => {
    const q = invoiceSearch.toLowerCase();
    const parsed = parseShippingAddress(o.shippingAddress);
    return (
      o.orderNumber?.toLowerCase().includes(q) ||
      o.user?.name?.toLowerCase().includes(q) ||
      parsed.fullName.toLowerCase().includes(q) ||
      parsed.phone.toLowerCase().includes(q) ||
      parsed.city.toLowerCase().includes(q)
    );
  });

  // Navigation Items using Font Awesome Icons
  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', iconClass: 'fa-solid fa-chart-pie' },
    { id: 'products', label: 'Products & Upload', iconClass: 'fa-solid fa-couch' },
    { id: 'categories', label: 'Categories', iconClass: 'fa-solid fa-layer-group' },
    { id: 'customers', label: 'Website Users', iconClass: 'fa-solid fa-users' },
    { id: 'orders', label: 'Orders & Fulfillment', iconClass: 'fa-solid fa-box-open' },
    { id: 'invoices', label: 'Tax Invoices', iconClass: 'fa-solid fa-file-invoice' },
    { id: 'quotations', label: 'Custom Orders', iconClass: 'fa-solid fa-compass-drafting' },
    { id: 'inventory', label: 'Inventory & Stock', iconClass: 'fa-solid fa-warehouse' },
    { id: 'members', label: 'Internal Staff', iconClass: 'fa-solid fa-id-badge' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F5F7F6' }}>
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* =========================================================
          COLLAPSABLE & MOBILE DRAWER SIDEBAR NAVIGATION
          ========================================================= */}
      <aside
        className={`sidebar-container ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'} ${mobileMenuOpen ? 'mobile-open' : ''}`}
        style={{
          backgroundColor: '#113028',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 20,
          overflow: 'hidden',
        }}
      >
        {/* Brand Header with Bigger Logo, Collapse & Mobile Close Button */}
        <div
          style={{
            padding: sidebarCollapsed ? '16px 8px' : '20px 18px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'space-between',
            backgroundColor: '#0D2620',
          }}
        >
          {!sidebarCollapsed ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '10px',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.35)',
                  border: '1.5px solid #C49A57',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  padding: '4px',
                }}
              >
                <img
                  src={iconLight.src}
                  alt="Home Decor Furniture"
                  style={{ height: '32px', width: '32px', objectFit: 'contain', display: 'block' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span
                  style={{
                    fontSize: '15px',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    letterSpacing: '0.04em',
                    lineHeight: 1.2,
                  }}
                >
                  HOME DECOR
                </span>
                <span
                  style={{
                    fontSize: '9.5px',
                    color: '#C49A57',
                    fontWeight: 800,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    marginTop: '3px',
                  }}
                >
                  Since 1977 • Rajkot
                </span>
              </div>
            </div>
          ) : (
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                border: '1.5px solid #C49A57',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
              }}
            >
              <img
                src={iconLight.src}
                alt="Home Decor Furniture"
                style={{ height: '28px', width: '28px', objectFit: 'contain', display: 'block' }}
                title="Home Decor Furniture"
              />
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {/* Desktop Collapse Button */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hide-on-mobile"
              style={{
                color: '#C49A57',
                padding: '6px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(196, 164, 108, 0.1)',
                display: sidebarCollapsed ? 'none' : 'block',
              }}
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              <i className="fa-solid fa-angles-left"></i>
            </button>

            {/* Mobile Drawer Close Button */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="mobile-close-btn"
              style={{
                color: '#9CA3AF',
                padding: '6px 10px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                fontSize: '13px',
              }}
              title="Close Navigation"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        {/* Floating toggle for collapsed state */}
        {sidebarCollapsed && (
          <div style={{ textAlign: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <button
              onClick={() => setSidebarCollapsed(false)}
              style={{
                color: '#C49A57',
                padding: '6px 10px',
                borderRadius: '6px',
                backgroundColor: 'rgba(196, 164, 108, 0.1)',
                fontSize: '12px',
              }}
              title="Expand Sidebar"
            >
              <i className="fa-solid fa-angles-right"></i>
            </button>
          </div>
        )}

        {/* User Identity Pill */}
        <div
          style={{
            padding: sidebarCollapsed ? '10px 6px' : '12px 16px',
            backgroundColor: isSuperAdmin ? 'rgba(23, 63, 53, 0.2)' : 'rgba(196, 164, 108, 0.12)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: isSuperAdmin ? '#173F35' : '#C49A57',
              color: isSuperAdmin ? '#FFFFFF' : '#121316',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '13px',
              flexShrink: 0,
            }}
            title={currentUser?.name}
          >
            <i className={isSuperAdmin ? 'fa-solid fa-crown' : 'fa-solid fa-pen-nib'}></i>
          </div>

          {!sidebarCollapsed && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#FAF8F5',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {currentUser?.name || 'Admin Staff'}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  color: '#C49A57',
                  fontWeight: 700,
                }}
              >
                {currentUser?.role?.replace('_', ' ') || 'Administrator'}
              </div>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav
          style={{
            flex: 1,
            padding: sidebarCollapsed ? '12px 6px' : '14px 10px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id || (item.id === 'products' && activeTab === 'product-editor');
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setMobileMenuOpen(false);
                }}
                title={sidebarCollapsed ? item.label : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                  gap: '12px',
                  padding: sidebarCollapsed ? '12px' : '10px 14px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#FFFFFF' : '#A7C2BA',
                  backgroundColor: isActive ? '#173F35' : 'transparent',
                  backgroundImage: isActive
                    ? 'linear-gradient(135deg, #173F35 0%, #0D2620 100%)'
                    : 'none',
                  textAlign: 'left',
                  width: '100%',
                  border: isActive
                    ? '1px solid rgba(255, 255, 255, 0.15)'
                    : '1px solid transparent',
                  boxShadow: isActive ? '0 4px 14px rgba(23, 63, 53, 0.4)' : 'none',
                  transition: 'all 0.18s ease',
                }}
              >
                <i
                  className={item.iconClass}
                  style={{
                    fontSize: '16px',
                    color: isActive ? '#C49A57' : '#7A968E',
                    width: '18px',
                    textAlign: 'center',
                  }}
                ></i>
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer Logout */}
        <div
          style={{
            padding: '12px 14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            backgroundColor: '#0D2620',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'space-between',
          }}
        >
          {!sidebarCollapsed && (
            <div style={{ fontSize: '11px', color: '#6B7280' }}>
              Home Decor Furniture v2.4
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{
              color: '#EF4444',
              padding: '6px 10px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 600,
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
            }}
            title="Sign Out"
          >
            <i className="fa-solid fa-arrow-right-from-bracket"></i>
            {!sidebarCollapsed && <span>Exit</span>}
          </button>
        </div>
      </aside>

      {/* =========================================================
          MAIN CONTENT AREA
          ========================================================= */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Header */}
        <header
          className="admin-header"
          style={{
            height: '66px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E5E9E7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 28px',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth <= 768) {
                  setMobileMenuOpen(!mobileMenuOpen);
                } else {
                  setSidebarCollapsed(!sidebarCollapsed);
                }
              }}
              style={{
                color: '#C49A57',
                padding: '8px 10px',
                borderRadius: '6px',
                backgroundColor: 'rgba(196, 164, 108, 0.1)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Toggle Menu"
            >
              <i className="fa-solid fa-bars"></i>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500 }} className="hide-on-mobile">
                Admin Console
              </span>
              <span style={{ color: '#CBD5E1', fontSize: '11px' }} className="hide-on-mobile">/</span>
              <span
                style={{
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: '#173F35',
                  letterSpacing: '0.01em',
                }}
              >
                {activeTab === 'product-editor'
                  ? (editingProduct ? `Edit Product: ${editingProduct.title}` : 'Add New Luxury Product')
                  : activeTab === 'overview'
                  ? 'Dashboard Overview'
                  : activeTab === 'products'
                  ? 'Product Catalog & Inventory'
                  : activeTab === 'categories'
                  ? 'Collections & Categories'
                  : activeTab === 'customers'
                  ? 'Registered Customers'
                  : activeTab === 'orders'
                  ? 'Orders & Workshop Fulfilment'
                  : activeTab === 'invoices'
                  ? 'GST Tax Invoices'
                  : activeTab === 'quotations'
                  ? 'Custom Commission Inquiries'
                  : activeTab === 'inventory'
                  ? 'Timber & Stock Levels'
                  : activeTab === 'members'
                  ? 'Workshop Staff'
                  : activeTab}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

            {/* View Live Storefront */}
            <a
              href={LIVE_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '8px 14px',
                backgroundColor: '#F0F6F3',
                borderRadius: '8px',
                color: '#173F35',
                border: '1px solid #D1E2D9',
                fontWeight: 600,
                fontSize: '12px',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
              }}
              title="Open Customer Storefront in New Tab"
            >
              <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '11px' }}></i>
              <span className="hide-on-mobile">Live Store</span>
            </a>

            {/* Live Sync Button */}
            <button
              onClick={async () => {
                const token = localStorage.getItem('hdf_admin_token');
                if (token) {
                  await loadAllData(token);
                  showToast('Live synchronization complete!', 'success');
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                backgroundColor: 'rgba(196, 164, 108, 0.12)',
                borderRadius: '8px',
                color: '#C49A57',
                border: '1px solid rgba(196, 164, 108, 0.35)',
                fontWeight: 600,
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              title="Synchronize Live with Backend"
            >
              <i className={`fa-solid fa-arrows-rotate ${loading ? 'fa-spin' : ''}`}></i>
              <span className="hide-on-mobile">Live Sync</span>
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main className="admin-main-content" style={{ padding: '26px', flex: 1, backgroundColor: '#F5F7F6' }}>
          {/* =========================================================
              TAB: OVERVIEW
              ========================================================= */}
          {activeTab === 'overview' && (
            <div>
              {/* Banner */}
              <div
                className="mobile-stack"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: 'none', boxShadow: '0 8px 24px rgba(23, 63, 53, 0.15)',
                  borderRadius: '16px',
                  padding: '24px 28px',
                  marginBottom: '26px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  background:
                    'linear-gradient(135deg, #173F35 0%, #0E2922 100%)',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#FFFFFF' }}>
                    Welcome, {currentUser?.name || 'Administrator'}
                  </h2>
                  <p style={{ fontSize: '13px', color: '#A7C2BA', marginTop: '4px' }}>
                    Full management authority over products, media gallery, orders, custom commissions, invoices, and staff.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={handleAddNewProductClick}
                    className="btn-primary-burgundy"
                  >
                    <i className="fa-solid fa-plus"></i>
                    <span>Upload New Product</span>
                  </button>
                </div>
              </div>

              {/* Metric Cards */}
              <div
                className="stats-grid-responsive"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '16px',
                  marginBottom: '26px',
                }}
              >
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E9E7', borderRadius: '12px', padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: '#525866', textTransform: 'uppercase', fontWeight: 700 }}>
                      Live Products
                    </span>
                    <i className="fa-solid fa-couch" style={{ color: '#C49A57', fontSize: '16px' }}></i>
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: '#111827', marginTop: '8px' }}>
                    {products.length}
                  </div>
                  <div style={{ fontSize: '11px', color: '#22C55E', marginTop: '4px' }}>
                    <i className="fa-solid fa-circle-check"></i> Live in Catalog
                  </div>
                </div>

                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E9E7', borderRadius: '12px', padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: '#525866', textTransform: 'uppercase', fontWeight: 700 }}>
                      Website Users
                    </span>
                    <i className="fa-solid fa-users" style={{ color: '#C49A57', fontSize: '16px' }}></i>
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: '#111827', marginTop: '8px' }}>
                    {customers.length}
                  </div>
                  <div style={{ fontSize: '11px', color: '#0284C7', marginTop: '4px', fontWeight: 600 }}>
                    <i className="fa-solid fa-user-check" style={{ marginRight: '4px' }}></i> Registered customers
                  </div>
                </div>

                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E9E7', borderRadius: '12px', padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: '#525866', textTransform: 'uppercase', fontWeight: 700 }}>
                      Orders Received
                    </span>
                    <i className="fa-solid fa-box-open" style={{ color: '#C49A57', fontSize: '16px' }}></i>
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: '#111827', marginTop: '8px' }}>
                    {orders.length}
                  </div>
                  <div style={{ fontSize: '11px', color: '#C49A57', marginTop: '4px' }}>
                    Invoicing available
                  </div>
                </div>

                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E9E7', borderRadius: '12px', padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: '#525866', textTransform: 'uppercase', fontWeight: 700 }}>
                      Total Revenue
                    </span>
                    <i className="fa-solid fa-indian-rupee-sign" style={{ color: '#22C55E', fontSize: '16px' }}></i>
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: '#111827', marginTop: '8px' }}>
                    ₹{orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0).toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '11px', color: '#22C55E', marginTop: '4px' }}>
                    Storefront checkouts
                  </div>
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E9E7',
                  borderRadius: '14px',
                  padding: '20px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111827' }}>
                    Recent Orders & GST Invoices
                  </h3>
                  <button
                    onClick={() => setActiveTab('orders')}
                    style={{ fontSize: '12px', color: '#C49A57', fontWeight: 700 }}
                  >
                    View All Orders <i className="fa-solid fa-arrow-right"></i>
                  </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th className="table-header">Order No</th>
                        <th className="table-header">Customer</th>
                        <th className="table-header">Ordered Item(s)</th>
                        <th className="table-header">Total Amount</th>
                        <th className="table-header">Status</th>
                        <th className="table-header" style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id} className="table-row">
                          <td className="table-cell">
                            <button
                              type="button"
                              onClick={() => handleOpenOrderDetail(ord)}
                              style={{
                                fontWeight: 700,
                                color: '#C49A57',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                textAlign: 'left',
                                padding: 0,
                                fontSize: '13px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                              }}
                              title="Click to view complete order details & products"
                            >
                              <span>{ord.orderNumber}</span>
                              <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '9px', opacity: 0.7 }}></i>
                            </button>
                            <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                              {new Date(ord.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </div>
                          </td>
                          <td className="table-cell">{ord.user?.name || 'Customer'}</td>
                          <td className="table-cell">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {ord.items?.[0] && (
                                <img
                                  src={getItemImageUrl(ord.items[0])}
                                  alt={ord.items[0].title || 'Product'}
                                  style={{
                                    width: '34px',
                                    height: '34px',
                                    objectFit: 'cover',
                                    borderRadius: '6px',
                                    border: '1px solid #E5E9E7',
                                    flexShrink: 0,
                                  }}
                                />
                              )}
                              <div>
                                <div style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>
                                  {ord.items?.[0]?.title
                                    ? ord.items[0].title.length > 22
                                      ? ord.items[0].title.slice(0, 22) + '...'
                                      : ord.items[0].title
                                    : `${ord.items?.length || 1} Product(s)`}
                                </div>
                                <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                                  {ord.items?.length || 1} {ord.items?.length === 1 ? 'item' : 'items'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="table-cell" style={{ fontWeight: 700 }}>
                            ₹{ord.totalAmount?.toLocaleString('en-IN')}
                          </td>
                          <td className="table-cell">
                            {(() => {
                              const badge = getOrderStatusBadge(ord.status);
                              return (
                                <span
                                  style={{
                                    fontSize: '11px',
                                    padding: '3px 10px',
                                    borderRadius: '9999px',
                                    backgroundColor: badge.bg,
                                    color: badge.color,
                                    border: badge.border,
                                    fontWeight: 700,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    letterSpacing: '0.02em',
                                  }}
                                >
                                  <i className={`fa-solid ${badge.icon}`} style={{ fontSize: '10px' }}></i>
                                  {ord.status}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="table-cell" style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '6px', justifyContent: 'flex-end' }}>
                              <button
                                type="button"
                                onClick={() => handleOpenOrderDetail(ord)}
                                className="btn-primary-emerald"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  padding: '5px 10px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                                title="View Complete Order Details & Products"
                              >
                                <i className="fa-solid fa-eye"></i>
                                <span>Details</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleViewInvoice(ord)}
                                className="btn-primary-burgundy"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  padding: '5px 10px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                                title="Print GST Invoice"
                              >
                                <i className="fa-solid fa-print"></i>
                                <span>Invoice</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB: PRODUCTS & UPLOAD (Full CRUD: Add, Update, Delete)
              ========================================================= */}
          {activeTab === 'products' && (
            <div>
              {/* Product Page Header & Main Actions */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                  flexWrap: 'wrap',
                  gap: '16px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                      Product Catalog & Inventory
                    </h1>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: '20px',
                        backgroundColor: '#ECFDF5',
                        color: '#047857',
                        border: '1px solid #A7F3D0',
                      }}
                    >
                      {products.length} Products Live
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: '#64748B', marginTop: '4px', marginBottom: 0 }}>
                    Manage handcrafted Saagwood suites, dining sets, sofa configurations, prices, and high-resolution galleries.
                  </p>
                </div>

                <button
                  onClick={handleAddNewProductClick}
                  className="btn-primary-emerald"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '11px 20px',
                    borderRadius: '9px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(23, 63, 53, 0.25)',
                  }}
                >
                  <i className="fa-solid fa-plus" style={{ color: '#C49A57' }}></i>
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Category Filter Pills & Search Container */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '14px 18px',
                  border: '1px solid #E5E9E7',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
                  marginBottom: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                {/* Horizontal Category Pills */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
                  <button
                    onClick={() => {
                      setSelectedProductCategory('ALL');
                      setProductPage(1);
                    }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 700,
                      border: selectedProductCategory === 'ALL' ? '1px solid #173F35' : '1px solid #E2E8F0',
                      backgroundColor: selectedProductCategory === 'ALL' ? '#173F35' : '#F8FAFC',
                      color: selectedProductCategory === 'ALL' ? '#FFFFFF' : '#475569',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    All Products ({products.length})
                  </button>
                  {categories
                    .map((cat) => {
                      const count = products.filter(
                        (p) => p.categoryId === cat.id || p.category?.name === cat.name
                      ).length;
                      return { ...cat, count };
                    })
                    .filter((cat) => cat.count > 0)
                    .map((cat) => {
                      const isSelected =
                        selectedProductCategory === cat.id || selectedProductCategory === cat.name;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setSelectedProductCategory(cat.id);
                            setProductPage(1);
                          }}
                          style={{
                            padding: '6px 14px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: 700,
                            border: isSelected ? '1px solid #173F35' : '1px solid #E2E8F0',
                            backgroundColor: isSelected ? '#173F35' : '#F8FAFC',
                            color: isSelected ? '#FFFFFF' : '#475569',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.18s ease',
                          }}
                        >
                          {cat.name} ({cat.count})
                        </button>
                      );
                    })}
                </div>

                {/* Search Bar Row */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                    borderTop: '1px solid #F1F5F9',
                    paddingTop: '12px',
                  }}
                >
                  <div style={{ position: 'relative', flex: '1 1 320px', maxWidth: '440px' }}>
                    <i
                      className="fa-solid fa-magnifying-glass"
                      style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#94A3B8',
                        fontSize: '13px',
                      }}
                    ></i>
                    <input
                      type="text"
                      placeholder="Search title, SKU, Saagwood, chrome..."
                      value={productSearch}
                      onChange={(e) => {
                        setProductSearch(e.target.value);
                        setProductPage(1);
                      }}
                      style={{
                        width: '100%',
                        padding: '9px 12px 9px 36px',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        color: '#0F172A',
                        fontSize: '13px',
                        outline: 'none',
                      }}
                    />
                    {productSearch && (
                      <button
                        onClick={() => {
                          setProductSearch('');
                          setProductPage(1);
                        }}
                        style={{
                          position: 'absolute',
                          right: '10px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: '#94A3B8',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    )}
                  </div>

                  <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                    Showing <strong style={{ color: '#0F172A' }}>{paginatedProducts.length}</strong> of{' '}
                    <strong style={{ color: '#0F172A' }}>{filteredProducts.length}</strong> matching products
                  </div>
                </div>
              </div>

              {/* Products Table Card */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E9E7',
                  borderRadius: '14px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                  overflow: 'hidden',
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F8FAF9', borderBottom: '1px solid #E5E9E7' }}>
                        <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', width: '38%' }}>
                          Product Details
                        </th>
                        <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Category
                        </th>
                        <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', width: '22%' }}>
                          Material & Polish
                        </th>
                        <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Price (INR)
                        </th>
                        <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Stock Status
                        </th>
                        <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedProducts.map((p) => {
                        const hasSale = p.salePrice && p.salePrice < p.basePrice;
                        return (
                          <tr
                            key={p.id}
                            className="table-row"
                            style={{ borderBottom: '1px solid #F1F5F9', transition: 'background-color 0.15s ease' }}
                          >
                            {/* Product Info with large thumbnail */}
                            <td style={{ padding: '14px 20px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                <div
                                  style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: '10px',
                                    backgroundColor: '#F8FAFC',
                                    border: '1px solid #E2E8F0',
                                    overflow: 'hidden',
                                    flexShrink: 0,
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.04)',
                                  }}
                                >
                                  <img
                                    src={
                                      p.image ||
                                      p.images?.[0] ||
                                      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=150&q=80'
                                    }
                                    alt={p.title}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  />
                                </div>
                                <div style={{ minWidth: 0 }}>
                                  <div
                                    style={{
                                      fontSize: '13.5px',
                                      fontWeight: 700,
                                      color: '#0F172A',
                                      lineHeight: 1.35,
                                      marginBottom: '4px',
                                    }}
                                  >
                                    {p.title}
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <code
                                      style={{
                                        fontFamily: 'monospace',
                                        fontSize: '11px',
                                        color: '#334155',
                                        backgroundColor: '#F1F5F9',
                                        padding: '2px 6px',
                                        borderRadius: '4px',
                                        border: '1px solid #E2E8F0',
                                      }}
                                    >
                                      {p.sku}
                                    </code>
                                    {p.dimensions && (
                                      <span style={{ fontSize: '11px', color: '#64748B' }}>
                                        • {p.dimensions}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Category */}
                            <td style={{ padding: '14px 16px' }}>
                              <span
                                style={{
                                  fontSize: '11.5px',
                                  fontWeight: 600,
                                  color: '#1E293B',
                                  backgroundColor: '#F1F5F9',
                                  padding: '3px 9px',
                                  borderRadius: '6px',
                                  border: '1px solid #E2E8F0',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {p.category?.name || 'Living Room'}
                              </span>
                            </td>

                            {/* Material & Polish */}
                            <td style={{ padding: '14px 16px' }}>
                              <div
                                style={{
                                  fontSize: '12.5px',
                                  fontWeight: 600,
                                  color: '#1E293B',
                                  maxWidth: '220px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                                title={p.woodType || p.material}
                              >
                                {p.woodType || p.material || 'Solid Saagwood'}
                              </div>
                              <div
                                style={{
                                  fontSize: '11px',
                                  color: '#64748B',
                                  marginTop: '2px',
                                  maxWidth: '220px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                                title={p.finish || 'Matte Satin'}
                              >
                                {p.finish || 'Matte Satin Polish'}
                              </div>
                            </td>

                            {/* Price */}
                            <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                              <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                                ₹{(hasSale ? p.salePrice : p.basePrice)?.toLocaleString('en-IN')}
                              </div>
                              {hasSale && (
                                <div style={{ fontSize: '11px', color: '#94A3B8', textDecoration: 'line-through' }}>
                                  ₹{p.basePrice?.toLocaleString('en-IN')}
                                </div>
                              )}
                            </td>

                            {/* Stock */}
                            <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                              <span
                                style={{
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  padding: '4px 10px',
                                  borderRadius: '9999px',
                                  backgroundColor: '#DCFCE7',
                                  color: '#15803D',
                                  border: '1px solid #86EFAC',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#16A34A' }}></span>
                                <span>In Stock ({p.stockQuantity || 10})</span>
                              </span>
                            </td>

                            {/* Actions */}
                            <td style={{ padding: '14px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                                <a
                                  href={`${LIVE_STORE_URL}/products/${encodeURIComponent(p.slug || p.sku || p.id)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                    backgroundColor: '#F0FDF4',
                                    border: '1px solid #BBF7D0',
                                    color: '#15803D',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    textDecoration: 'none',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                  }}
                                  title="View Details on Live Storefront"
                                >
                                  <i className="fa-solid fa-eye" style={{ color: '#16A34A', fontSize: '11px' }}></i>
                                  <span>View</span>
                                </a>
                                <button
                                  onClick={() => handleEditProductClick(p)}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                    backgroundColor: '#F8FAFC',
                                    border: '1px solid #CBD5E1',
                                    color: '#1E293B',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                  }}
                                  title="Edit Product Details"
                                >
                                  <i className="fa-solid fa-pen" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p.id, p.title)}
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '6px',
                                    backgroundColor: '#FEF2F2',
                                    border: '1px solid #FECACA',
                                    color: '#DC2626',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                  }}
                                  title="Archive / Delete"
                                >
                                  <i className="fa-solid fa-trash-can" style={{ fontSize: '12px' }}></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Light Canvas Executive Pagination Controls Bar */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 20px',
                    backgroundColor: '#FAFAF9',
                    borderTop: '1px solid #E5E9E7',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '12.5px', color: '#64748B' }}>
                    <span>
                      Showing{' '}
                      <strong style={{ color: '#0F172A' }}>
                        {filteredProducts.length === 0
                          ? 0
                          : (productPage - 1) * (productLimit === -1 ? filteredProducts.length : productLimit) + 1}
                      </strong>{' '}
                      to{' '}
                      <strong style={{ color: '#0F172A' }}>
                        {productLimit === -1
                          ? filteredProducts.length
                          : Math.min(productPage * productLimit, filteredProducts.length)}
                      </strong>{' '}
                      of <strong style={{ color: '#173F35' }}>{filteredProducts.length}</strong> items
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>Per page:</span>
                      <select
                        value={productLimit}
                        onChange={(e) => {
                          setProductLimit(parseInt(e.target.value, 10));
                          setProductPage(1);
                        }}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          color: '#0F172A',
                          borderRadius: '6px',
                          padding: '4px 8px',
                          fontSize: '12px',
                          fontWeight: 600,
                          outline: 'none',
                        }}
                      >
                        <option value={10}>10</option>
                        <option value={15}>15</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={-1}>All ({filteredProducts.length})</option>
                      </select>
                    </div>
                  </div>

                  {productTotalPages > 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                        disabled={productPage <= 1}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          backgroundColor: productPage <= 1 ? '#F1F5F9' : '#FFFFFF',
                          color: productPage <= 1 ? '#94A3B8' : '#1E293B',
                          border: '1px solid #E2E8F0',
                          cursor: productPage <= 1 ? 'not-allowed' : 'pointer',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      >
                        <i className="fa-solid fa-chevron-left" style={{ marginRight: '4px' }}></i> Prev
                      </button>

                      {Array.from({ length: productTotalPages }, (_, i) => i + 1)
                        .filter(
                          (p) =>
                            p === 1 ||
                            p === productTotalPages ||
                            (p >= productPage - 2 && p <= productPage + 2)
                        )
                        .map((p, idx, arr) => {
                          const prev = arr[idx - 1];
                          const hasGap = prev && p - prev > 1;
                          return (
                            <React.Fragment key={p}>
                              {hasGap && <span style={{ color: '#94A3B8', padding: '0 4px' }}>...</span>}
                              <button
                                onClick={() => setProductPage(p)}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  backgroundColor: productPage === p ? '#173F35' : '#FFFFFF',
                                  color: productPage === p ? '#FFFFFF' : '#475569',
                                  border: `1px solid ${productPage === p ? '#173F35' : '#E2E8F0'}`,
                                  cursor: 'pointer',
                                  fontSize: '12px',
                                  fontWeight: productPage === p ? 700 : 500,
                                  boxShadow: productPage === p ? '0 2px 4px rgba(23, 63, 53, 0.2)' : 'none',
                                }}
                              >
                                {p}
                              </button>
                            </React.Fragment>
                          );
                        })}

                      <button
                        onClick={() => setProductPage((p) => Math.min(productTotalPages, p + 1))}
                        disabled={productPage >= productTotalPages}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          backgroundColor: productPage >= productTotalPages ? '#F1F5F9' : '#FFFFFF',
                          color: productPage >= productTotalPages ? '#94A3B8' : '#1E293B',
                          border: '1px solid #E2E8F0',
                          cursor: productPage >= productTotalPages ? 'not-allowed' : 'pointer',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      >
                        Next <i className="fa-solid fa-chevron-right" style={{ marginLeft: '4px' }}></i>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}


          {/* =========================================================
              TAB: PRODUCT EDITOR (Dedicated Full-Screen Edit Page)
              ========================================================= */}
          {activeTab === 'product-editor' && (
            <div style={{ maxWidth: '1440px', margin: '0 auto', paddingBottom: '40px' }}>

              {/* Breadcrumb Navigation Row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#64748B', marginBottom: '14px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('overview');
                    if (typeof window !== 'undefined') window.history.replaceState(null, '', '/?tab=overview');
                  }}
                  style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: 0, display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12.5px' }}
                >
                  <i className="fa-solid fa-house" style={{ color: '#C49A57', fontSize: '11px' }}></i> Dashboard
                </button>
                <span>/</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('products');
                    if (typeof window !== 'undefined') window.history.replaceState(null, '', '/?tab=products');
                  }}
                  style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: 0, display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12.5px' }}
                >
                  <i className="fa-solid fa-boxes-stacked" style={{ color: '#173F35', fontSize: '11px' }}></i> Product Catalog
                </button>
                <span>/</span>
                <span style={{ color: '#0F172A', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <i className="fa-solid fa-pen-to-square" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                  {editingProduct ? `Edit: ${productForm.title || editingProduct.title}` : 'New Luxury Creation'}
                </span>
              </div>

              {/* Top Sticky Action Header Bar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '24px',
                  flexWrap: 'wrap',
                  gap: '16px',
                  backgroundColor: '#FFFFFF',
                  padding: '18px 24px',
                  borderRadius: '14px',
                  border: '1px solid #E5E9E7',
                  boxShadow: '0 4px 18px rgba(0,0,0,0.03)',
                  position: 'sticky',
                  top: '74px',
                  zIndex: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('products');
                      if (typeof window !== 'undefined') window.history.replaceState(null, '', '/?tab=products');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      borderRadius: '8px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      color: '#1E293B',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      flexShrink: 0,
                    }}
                    title="Return to Product Catalog"
                  >
                    <i className="fa-solid fa-arrow-left"></i>
                    <span>Back to Products</span>
                  </button>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <h2 style={{ fontSize: '19px', fontWeight: 800, color: '#0F172A', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '520px' }}>
                        {editingProduct ? (productForm.title || editingProduct.title) : 'Add New Luxury Furniture'}
                      </h2>
                      {productForm.sku && (
                        <code style={{ fontSize: '11px', padding: '3px 8px', borderRadius: '5px', backgroundColor: '#F1F5F9', border: '1px solid #CBD5E1', color: '#334155', fontWeight: 700, fontFamily: 'monospace' }}>
                          <i className="fa-solid fa-barcode" style={{ color: '#64748B', marginRight: '4px' }}></i>
                          {productForm.sku}
                        </code>
                      )}
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          backgroundColor: productForm.isActive ? '#DCFCE7' : '#F1F5F9',
                          color: productForm.isActive ? '#15803D' : '#64748B',
                          border: productForm.isActive ? '1px solid #86EFAC' : '1px solid #CBD5E1',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: productForm.isActive ? '#16A34A' : '#94A3B8' }}></span>
                        {productForm.isActive ? 'Live on Storefront' : 'Draft / Hidden'}
                      </span>
                    </div>
                    <p style={{ fontSize: '12px', color: '#64748B', margin: '3px 0 0 0' }}>
                      Handcrafted Masterpiece Editor • Every modification synchronizes directly with the live storefront at <a href={LIVE_STORE_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#173F35', fontWeight: 600, textDecoration: 'underline' }}>{LIVE_STORE_URL}</a>.
                    </p>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                  {editingProduct && (
                    <a
                      href={`${LIVE_STORE_URL}/products/${encodeURIComponent(productForm.slug || productForm.sku || editingProduct.id)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '7px',
                        padding: '10px 16px',
                        borderRadius: '8px',
                        backgroundColor: '#F0F6F3',
                        color: '#173F35',
                        border: '1px solid #D1E2D9',
                        fontSize: '13px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                      }}
                      title="Open live customer view in new tab"
                    >
                      <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '12px' }}></i>
                      <span>View on Live Store</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('products');
                      if (typeof window !== 'undefined') window.history.replaceState(null, '', '/?tab=products');
                    }}
                    style={{
                      padding: '10px 16px',
                      borderRadius: '8px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      color: '#475569',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    form="dedicated-product-form"
                    className="btn-primary-emerald"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 22px',
                      borderRadius: '8px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 4px 14px rgba(23, 63, 53, 0.25)',
                    }}
                  >
                    <i className="fa-solid fa-floppy-disk" style={{ color: '#C49A57' }}></i>
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>

              {/* Product Form Grid */}
              <form id="dedicated-product-form" onSubmit={handleSaveProduct}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1.88fr) minmax(320px, 1.12fr)',
                    gap: '24px',
                    alignItems: 'start',
                  }}
                  className="product-editor-grid"
                >
                  {/* LEFT COLUMN: Main Specifications & Descriptions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>

                    {/* CARD 1: Core Identification & SEO */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E9E7', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-cube" style={{ color: '#173F35', fontSize: '16px' }}></i>
                        <span>Core Identification & SEO Routing</span>
                      </h3>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-heading" style={{ color: '#C49A57', fontSize: '12px' }}></i>
                            <span>Product Title * (Printed prominently on Storefront)</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Home Decor Damri Ornate Scrollwork Sofa Cum Bed with Bolsters"
                            value={productForm.title}
                            onChange={(e) => {
                              const newTitle = e.target.value;
                              setProductForm((prev) => ({
                                ...prev,
                                title: newTitle,
                                slug: prev.slug ? prev.slug : newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
                              }));
                            }}
                            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', fontWeight: 600, color: '#0F172A', outline: 'none' }}
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: '14px' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                                <i className="fa-solid fa-link" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                                <span>SEO URL Slug</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  const generated = productForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                                  setProductForm((prev) => ({ ...prev, slug: generated }));
                                }}
                                style={{ fontSize: '11px', color: '#173F35', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                              >
                                <i className="fa-solid fa-rotate" style={{ marginRight: '3px' }}></i> Auto-generate
                              </button>
                            </div>
                            <input
                              type="text"
                              placeholder="e.g. home-decor-damri-sofa-bed"
                              value={productForm.slug}
                              onChange={(e) => setProductForm((prev) => ({ ...prev, slug: e.target.value }))}
                              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none' }}
                            />
                            <div style={{ fontSize: '11px', color: '#15803D', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <i className="fa-solid fa-globe"></i>
                              <span>Live URL: {LIVE_STORE_URL}/products/{productForm.slug || 'slug'}</span>
                            </div>
                          </div>

                          <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                              <i className="fa-solid fa-barcode" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                              <span>SKU Code *</span>
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. HDF-SS-CUMB-DAMRI"
                              value={productForm.sku}
                              onChange={(e) => setProductForm((prev) => ({ ...prev, sku: e.target.value }))}
                              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', fontFamily: 'monospace', fontWeight: 700, color: '#0F172A', outline: 'none' }}
                            />
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                              Monospace identifier used on invoices & tracking
                            </div>
                          </div>
                        </div>

                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-layer-group" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                            <span>Category Collection * (Zero-product categories hidden)</span>
                          </label>
                          <select
                            value={productForm.categoryId}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, categoryId: e.target.value }))}
                            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none', backgroundColor: '#FFFFFF' }}
                          >
                            {categories
                              .filter((c) => {
                                const count = products.filter((p) => p.categoryId === c.id || p.category?.name === c.name).length;
                                return count > 0 || c.id === productForm.categoryId;
                              })
                              .map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* CARD 2: Pricing, Workshop Rates & Live Discount Calculator */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E9E7', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-indian-rupee-sign" style={{ color: '#173F35', fontSize: '16px' }}></i>
                        <span>Pricing & Workshop Discount Rates</span>
                      </h3>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-tag" style={{ color: '#64748B', fontSize: '11px' }}></i>
                            <span>Regular MRP Base Price (₹) *</span>
                          </label>
                          <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#64748B', fontSize: '14px' }}>₹</span>
                            <input
                              type="number"
                              required
                              min="0"
                              step="1"
                              placeholder="e.g. 25500"
                              value={productForm.basePrice}
                              onChange={(e) => setProductForm((prev) => ({ ...prev, basePrice: e.target.value }))}
                              style={{ width: '100%', padding: '10px 14px 10px 28px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '15px', fontWeight: 700, color: '#0F172A', outline: 'none' }}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-percent" style={{ color: '#15803D', fontSize: '11px' }}></i>
                            <span>Workshop Offer / Sale Price (₹)</span>
                          </label>
                          <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#64748B', fontSize: '14px' }}>₹</span>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              placeholder="e.g. 23000 (triggers discount banner)"
                              value={productForm.salePrice}
                              onChange={(e) => setProductForm((prev) => ({ ...prev, salePrice: e.target.value }))}
                              style={{ width: '100%', padding: '10px 14px 10px 28px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '15px', fontWeight: 700, color: '#0F172A', outline: 'none' }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Live Discount Calculator Preview */}
                      {(() => {
                        const base = parseFloat(productForm.basePrice) || 0;
                        const sale = parseFloat(productForm.salePrice) || 0;
                        const hasSale = sale > 0 && sale < base;
                        const diff = base - sale;
                        const pct = base > 0 ? Math.round((diff / base) * 100) : 0;

                        return (
                          <div
                            style={{
                              backgroundColor: hasSale ? '#F0FDF4' : '#F8FAFC',
                              border: hasSale ? '1.5px solid #86EFAC' : '1px dashed #CBD5E1',
                              borderRadius: '10px',
                              padding: '12px 16px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: '12px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: hasSale ? '#DCFCE7' : '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <i className={`fa-solid ${hasSale ? 'fa-tag' : 'fa-calculator'}`} style={{ color: hasSale ? '#15803D' : '#64748B', fontSize: '14px' }}></i>
                              </div>
                              <div>
                                <div style={{ fontSize: '13px', fontWeight: 700, color: hasSale ? '#15803D' : '#475569' }}>
                                  {hasSale ? `Special Offer Active: Save ₹${diff.toLocaleString('en-IN')} (${pct}% OFF)` : 'Standard Pricing Active (Zero Discount Banner)'}
                                </div>
                                <div style={{ fontSize: '11px', color: '#64748B' }}>
                                  {hasSale
                                    ? 'Storefront displays the green savings tag and crossed-out regular MRP.'
                                    : 'Enter an Offer Price lower than MRP to trigger the customer discount banner.'}
                                </div>
                              </div>
                            </div>

                            {hasSale && (
                              <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#173F35', backgroundColor: '#DCFCE7', padding: '5px 12px', borderRadius: '6px', border: '1px solid #86EFAC' }}>
                                Client Price: ₹{sale.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {/* CARD 3: Architectural Specs & Materials (Printed in Specs Table) */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E9E7', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-ruler-combined" style={{ color: '#173F35', fontSize: '16px' }}></i>
                        <span>Architectural Specs & Materials (Storefront Specs Table)</span>
                      </h3>

                      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-tree" style={{ color: '#C49A57', fontSize: '12px' }}></i>
                            <span>Primary Timber / Specie * (Printed under "Primary Timber")</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 100% Solid Aged Saagwood / Jindal Steel Grade 304"
                            value={productForm.woodType}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, woodType: e.target.value }))}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-shapes" style={{ color: '#C49A57', fontSize: '12px' }}></i>
                            <span>Material Family *</span>
                          </label>
                          <select
                            value={productForm.material}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, material: e.target.value }))}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none', backgroundColor: '#FFFFFF' }}
                          >
                            <option value="SAAGWOOD">SAAGWOOD (Solid Teak)</option>
                            <option value="STEEL">STEEL (Grade 304 Stainless Steel)</option>
                            <option value="TEAK">TEAK WOOD</option>
                            <option value="SHEESHAM">SHEESHAM (Indian Rosewood)</option>
                            <option value="FABRIC">FABRIC / UPHOLSTERY</option>
                            <option value="BRASS">BRASS & METAL</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr 0.8fr', gap: '14px' }}>
                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-paintbrush" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                            <span>Finish & Polish *</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Warm Walnut Satin / Mirror Chrome with Jacquard"
                            value={productForm.finish}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, finish: e.target.value }))}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-arrows-up-down-left-right" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                            <span>Dimensions *</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 72in L x 36in W x 30in H"
                            value={productForm.dimensions}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, dimensions: e.target.value }))}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-weight-hanging" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                            <span>Weight (kg)</span>
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="0.5"
                            placeholder="e.g. 65"
                            value={productForm.weightKg}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, weightKg: e.target.value }))}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* CARD 4: Storefront Tabs & Descriptions */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E9E7', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-align-left" style={{ color: '#173F35', fontSize: '16px' }}></i>
                        <span>Storefront Tabs & Craftsmanship Descriptions</span>
                      </h3>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-quote-left" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                            <span>Short Overview (Printed right below price banner on storefront)</span>
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Handcrafted solid stainless steel frame with high-density foam cushions and ornate scrollwork."
                            value={productForm.shortDescription}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-file-lines" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                            <span>Craftsmanship Note & Description (Printed in "Specifications & Dimensions" tab)</span>
                          </label>
                          <textarea
                            rows={4}
                            placeholder="Detailed craftsmanship overview, joinery techniques, timber origin, and upholstery details..."
                            value={productForm.description}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, description: e.target.value }))}
                            style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none', lineHeight: 1.6 }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-hand-holding-heart" style={{ color: '#C49A57', fontSize: '11px' }}></i>
                            <span>Wood Care & Maintenance Guide (Printed under "Wood Care & Maintenance" tab)</span>
                          </label>
                          <textarea
                            rows={3}
                            placeholder="e.g. Dust weekly using a soft microfiber cloth. Avoid commercial silicone sprays. Apply natural beeswax conditioner once annually..."
                            value={productForm.careInstructions}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, careInstructions: e.target.value }))}
                            style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none', lineHeight: 1.6 }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* CARD 5: Workshop Logistics, Warranty & Bespoke Customization */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E9E7', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-handshake" style={{ color: '#173F35', fontSize: '16px' }}></i>
                        <span>Logistics, Warranty & Bespoke Customization</span>
                      </h3>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-award" style={{ color: '#C49A57', fontSize: '12px' }}></i>
                            <span>Framework Warranty (Years)</span>
                          </label>
                          <select
                            value={productForm.warrantyYears}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, warrantyYears: e.target.value }))}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none', backgroundColor: '#FFFFFF' }}
                          >
                            <option value="1">1 Year Framework Guarantee</option>
                            <option value="3">3 Years Framework Guarantee</option>
                            <option value="5">5 Years Comprehensive Guarantee</option>
                            <option value="10">10 Years Comprehensive Guarantee</option>
                            <option value="15">15 Years Lifetime Guarantee</option>
                          </select>
                        </div>

                        <div>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-truck-ramp-box" style={{ color: '#C49A57', fontSize: '12px' }}></i>
                            <span>Store Pickup & Loading Note (Printed in Specs Table)</span>
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Assisted vehicle loading & inspection at Rajkot workshop (No Delivery)"
                            value={productForm.assemblyNotes}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, assemblyNotes: e.target.value }))}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none' }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={productForm.isCustomizable}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, isCustomizable: e.target.checked }))}
                            style={{ width: '18px', height: '18px', accentColor: '#173F35' }}
                          />
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <i className="fa-solid fa-wand-magic-sparkles" style={{ color: '#C49A57', fontSize: '12px' }}></i>
                              <span>Allow Custom Size & Polish Quotes</span>
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Displays "Need Custom Size or Polish? Request Quote" on frontend</div>
                          </div>
                        </label>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={productForm.assemblyRequired}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, assemblyRequired: e.target.checked }))}
                            style={{ width: '18px', height: '18px', accentColor: '#173F35' }}
                          />
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <i className="fa-solid fa-screwdriver-wrench" style={{ color: '#173F35', fontSize: '12px' }}></i>
                              <span>Workshop Assisted Assembly</span>
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Assistance provided during workshop vehicle handover</div>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Media Gallery, Stock, Publishing Status & Quick Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>

                    {/* CARD 6: Catalog Status & Promotional Badges */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E9E7', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-eye" style={{ color: '#173F35', fontSize: '16px' }}></i>
                        <span>Catalog Visibility & Badges</span>
                      </h3>

                      {/* Published Toggle */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '14px 16px',
                          borderRadius: '10px',
                          backgroundColor: productForm.isActive ? '#F0FDF4' : '#F8FAFC',
                          border: productForm.isActive ? '1.5px solid #86EFAC' : '1px solid #CBD5E1',
                          marginBottom: '16px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <i className="fa-solid fa-globe" style={{ color: productForm.isActive ? '#15803D' : '#94A3B8', fontSize: '18px' }}></i>
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: productForm.isActive ? '#15803D' : '#475569' }}>
                              {productForm.isActive ? '● Live on Storefront' : '○ Draft Mode (Archived)'}
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B' }}>
                              {productForm.isActive ? 'Visible to all customers in catalog' : 'Hidden from public searches & catalog'}
                            </div>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={productForm.isActive}
                          onChange={(e) => setProductForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                          style={{ width: '20px', height: '20px', accentColor: '#173F35', cursor: 'pointer' }}
                        />
                      </div>

                      {/* Badges Checklist */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#334155', cursor: 'pointer', padding: '8px 10px', borderRadius: '6px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                          <input
                            type="checkbox"
                            checked={productForm.isFeatured}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, isFeatured: e.target.checked }))}
                            style={{ width: '16px', height: '16px', accentColor: '#173F35' }}
                          />
                          <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <i className="fa-solid fa-star" style={{ color: '#EAB308' }}></i> Featured Product (Homepage Showcase)
                          </span>
                        </label>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#334155', cursor: 'pointer', padding: '8px 10px', borderRadius: '6px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                          <input
                            type="checkbox"
                            checked={productForm.isBestseller}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, isBestseller: e.target.checked }))}
                            style={{ width: '16px', height: '16px', accentColor: '#173F35' }}
                          />
                          <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <i className="fa-solid fa-fire" style={{ color: '#F97316' }}></i> Bestseller Badge
                          </span>
                        </label>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#334155', cursor: 'pointer', padding: '8px 10px', borderRadius: '6px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                          <input
                            type="checkbox"
                            checked={productForm.isNewArrival}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, isNewArrival: e.target.checked }))}
                            style={{ width: '16px', height: '16px', accentColor: '#173F35' }}
                          />
                          <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <i className="fa-solid fa-certificate" style={{ color: '#10B981' }}></i> New Collection Arrival
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* CARD 7: Inventory & Stock Units */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E9E7', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-boxes-stacked" style={{ color: '#173F35', fontSize: '16px' }}></i>
                        <span>Inventory & Stock Units</span>
                      </h3>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
                        <div style={{ flex: 1 }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            <i className="fa-solid fa-warehouse" style={{ color: '#64748B', fontSize: '11px' }}></i>
                            <span>Available Workshop Units</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            required
                            value={productForm.stockQuantity}
                            onChange={(e) => setProductForm((prev) => ({ ...prev, stockQuantity: e.target.value }))}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '15px', fontWeight: 700, color: '#0F172A', outline: 'none' }}
                          />
                        </div>

                        <div style={{ paddingTop: '22px' }}>
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: 700,
                              padding: '9px 14px',
                              borderRadius: '8px',
                              backgroundColor: parseInt(productForm.stockQuantity || '0', 10) > 0 ? '#DCFCE7' : '#FEE2E2',
                              color: parseInt(productForm.stockQuantity || '0', 10) > 0 ? '#15803D' : '#DC2626',
                              border: parseInt(productForm.stockQuantity || '0', 10) > 0 ? '1px solid #86EFAC' : '1px solid #FECACA',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: parseInt(productForm.stockQuantity || '0', 10) > 0 ? '#16A34A' : '#DC2626' }}></span>
                            {parseInt(productForm.stockQuantity || '0', 10) > 0 ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </div>
                      </div>
                      <p style={{ fontSize: '11px', color: '#64748B', margin: 0 }}>
                        <i className="fa-solid fa-circle-info" style={{ marginRight: '4px' }}></i>
                        Synchronizes automatically with warehouse inventory levels and variant availability.
                      </p>
                    </div>

                    {/* CARD 8: High-Resolution Photo Gallery & Cover Manager */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E9E7', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <i className="fa-solid fa-images" style={{ color: '#173F35', fontSize: '16px' }}></i>
                          <span>Product Media Gallery</span>
                        </h3>
                        <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '3px 10px', borderRadius: '6px', backgroundColor: '#F1F5F9', color: '#475569', border: '1px solid #E2E8F0', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <i className="fa-regular fa-image"></i>
                          {productForm.images.length} {productForm.images.length === 1 ? 'Photo' : 'Photos'}
                        </span>
                      </div>

                      {/* Primary Cover Image Preview */}
                      <div
                        style={{
                          width: '100%',
                          height: '220px',
                          borderRadius: '12px',
                          border: '1.5px solid #E2E8F0',
                          backgroundColor: '#F8FAFC',
                          overflow: 'hidden',
                          position: 'relative',
                          marginBottom: '16px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {productForm.images.length > 0 ? (
                          <>
                            <img
                              src={productForm.images[0]}
                              alt="Cover Preview"
                              style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#FFFFFF' }}
                            />
                            <div
                              style={{
                                position: 'absolute',
                                top: '10px',
                                left: '10px',
                                backgroundColor: 'rgba(23, 63, 53, 0.92)',
                                backdropFilter: 'blur(4px)',
                                color: '#FFFFFF',
                                fontSize: '11px',
                                fontWeight: 700,
                                padding: '4px 10px',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                              }}
                            >
                              <i className="fa-solid fa-star" style={{ color: '#C49A57', fontSize: '11px' }}></i> Primary Cover Photo
                            </div>
                          </>
                        ) : (
                          <div style={{ textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-regular fa-image" style={{ fontSize: '36px', marginBottom: '8px' }}></i>
                            <div style={{ fontSize: '12.5px', fontWeight: 600 }}>No photos uploaded yet</div>
                          </div>
                        )}
                      </div>

                      {/* Upload Options */}
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                          <button
                            type="button"
                            onClick={() => setUploadTab('file')}
                            style={{
                              flex: 1,
                              padding: '9px',
                              borderRadius: '7px',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              backgroundColor: uploadTab === 'file' ? '#173F35' : '#F1F5F9',
                              color: uploadTab === 'file' ? '#FFFFFF' : '#475569',
                              border: uploadTab === 'file' ? '1px solid #173F35' : '1px solid #CBD5E1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                            }}
                          >
                            <i className="fa-solid fa-cloud-arrow-up"></i> Upload from PC
                          </button>
                          <button
                            type="button"
                            onClick={() => setUploadTab('url')}
                            style={{
                              flex: 1,
                              padding: '9px',
                              borderRadius: '7px',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              backgroundColor: uploadTab === 'url' ? '#173F35' : '#F1F5F9',
                              color: uploadTab === 'url' ? '#FFFFFF' : '#475569',
                              border: uploadTab === 'url' ? '1px solid #173F35' : '1px solid #CBD5E1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                            }}
                          >
                            <i className="fa-solid fa-link"></i> Add via URL
                          </button>
                        </div>

                        {uploadTab === 'file' ? (
                          <label
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '18px',
                              borderRadius: '8px',
                              border: '1.5px dashed #CBD5E1',
                              backgroundColor: '#F8FAFC',
                              cursor: uploadingFile ? 'wait' : 'pointer',
                              transition: 'border-color 0.15s ease',
                            }}
                          >
                            <i className={`fa-solid ${uploadingFile ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'}`} style={{ fontSize: '22px', color: '#173F35', marginBottom: '6px' }}></i>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                              {uploadingFile ? 'Uploading photo(s)...' : 'Choose Local File(s) to Upload'}
                            </span>
                            <span style={{ fontSize: '11px', color: '#94A3B8', marginTop: '3px' }}>Supports multiple JPG, PNG, WEBP files</span>
                            <input
                              type="file"
                              multiple
                              accept="image/*"
                              onChange={handleFilesUpload}
                              disabled={uploadingFile}
                              style={{ display: 'none' }}
                            />
                          </label>
                        ) : (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                              type="url"
                              placeholder="https://images.unsplash.com/..."
                              value={galleryUrlInput}
                              onChange={(e) => setGalleryUrlInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddGalleryUrl();
                                }
                              }}
                              style={{ flex: 1, padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', outline: 'none' }}
                            />
                            <button
                              type="button"
                              onClick={handleAddGalleryUrl}
                              style={{ padding: '10px 16px', borderRadius: '8px', backgroundColor: '#173F35', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                            >
                              <i className="fa-solid fa-plus"></i> Add
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Gallery Thumbnails List */}
                      {productForm.images.length > 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: '8px' }}>
                          {productForm.images.map((img, idx) => (
                            <div
                              key={idx}
                              style={{
                                position: 'relative',
                                width: '100%',
                                height: '68px',
                                borderRadius: '8px',
                                overflow: 'hidden',
                                border: idx === 0 ? '2px solid #173F35' : '1px solid #E2E8F0',
                                backgroundColor: '#FFFFFF',
                              }}
                            >
                              <img src={img} alt={`Thumb ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />

                              {/* Make Cover Button if not primary */}
                              {idx !== 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleSetPrimaryImage(idx)}
                                  style={{
                                    position: 'absolute',
                                    top: '2px',
                                    left: '2px',
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '4px',
                                    backgroundColor: 'rgba(23, 63, 53, 0.88)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '10px',
                                  }}
                                  title="Set as Cover Photo"
                                >
                                  <i className="fa-solid fa-star"></i>
                                </button>
                              )}

                              {/* Delete Thumbnail Button */}
                              <button
                                type="button"
                                onClick={() => handleRemoveGalleryImage(idx)}
                                style={{
                                  position: 'absolute',
                                  top: '2px',
                                  right: '2px',
                                  width: '20px',
                                  height: '20px',
                                  borderRadius: '4px',
                                  backgroundColor: 'rgba(220, 38, 38, 0.88)',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '10px',
                                }}
                                title="Remove Photo"
                              >
                                <i className="fa-solid fa-trash-can"></i>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* CARD 9: Final Actions Card */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E9E7', padding: '22px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <button
                        type="submit"
                        className="btn-primary-emerald"
                        style={{
                          width: '100%',
                          padding: '13px 20px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                          marginBottom: '10px',
                          boxShadow: '0 4px 14px rgba(23, 63, 53, 0.25)',
                        }}
                      >
                        <i className="fa-solid fa-check" style={{ color: '#C49A57' }}></i>
                        <span>Save & Publish Changes</span>
                      </button>

                      {editingProduct && (
                        <a
                          href={`${LIVE_STORE_URL}/products/${encodeURIComponent(productForm.slug || productForm.sku || editingProduct.id)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '8px',
                            backgroundColor: '#F0F6F3',
                            border: '1px solid #D1E2D9',
                            color: '#173F35',
                            fontSize: '13px',
                            fontWeight: 700,
                            textDecoration: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '7px',
                            marginBottom: '10px',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <i className="fa-solid fa-arrow-up-right-from-square"></i>
                          <span>View on Live Storefront</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('products');
                          if (typeof window !== 'undefined') window.history.replaceState(null, '', '/?tab=products');
                        }}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #CBD5E1',
                          color: '#475569',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Discard & Return to Catalog
                      </button>
                    </div>

                  </div>
                </div>
              </form>
            </div>
          )}
          
{/* =========================================================
              TAB: CATEGORIES (Full CRUD: Add, Update, Delete)
              ========================================================= */}
          {activeTab === 'categories' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
                    Catalog Categories
                  </h2>
                  <p style={{ fontSize: '13px', color: '#525866' }}>
                    Create, edit, or remove catalog categories synchronized with storefront navigation.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryForm({ name: '', slug: '', description: '', imageUrl: '' });
                    setShowCategoryModal(true);
                  }}
                  className="btn-primary-burgundy"
                >
                  <i className="fa-solid fa-plus"></i>
                  <span>Add Category</span>
                </button>
              </div>

              {/* Categories Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '16px',
                }}
              >
                {categories.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E9E7',
                      borderRadius: '12px',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '14px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '16px', fontWeight: 700, color: '#111827' }}>{c.name}</div>
                        <span style={{ fontSize: '11px', color: '#C49A57', fontWeight: 600 }}>
                          /{c.slug}
                        </span>
                      </div>
                      <p style={{ fontSize: '12px', color: '#525866', marginTop: '6px' }}>
                        {c.description || 'Solid wood furniture collection handcrafted in Jaipur.'}
                      </p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #E5E9E7', paddingTop: '10px' }}>
                      <button
                        onClick={() => handleEditCategoryClick(c)}
                        className="btn-action-icon"
                        style={{ backgroundColor: 'rgba(196, 164, 108, 0.15)', color: '#C49A57' }}
                        title="Edit Category"
                      >
                        <i className="fa-solid fa-pen-to-square"></i>
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(c.id, c.name)}
                        className="btn-action-icon"
                        style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#EF4444' }}
                        title="Delete Category"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =========================================================
              TAB: WEBSITE USERS / CUSTOMERS (Full CRUD: Add, Update, Delete)
              ========================================================= */}
          {activeTab === 'customers' && (
            <div>
              <div
                className="toolbar-responsive"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
                    Storefront Website Customers
                  </h2>
                  <p style={{ fontSize: '13px', color: '#525866' }}>
                    Registered shoppers and clients. View order count, total spend, edit details, or manage accounts.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                    <i
                      className="fa-solid fa-magnifying-glass"
                      style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#64748B',
                        fontSize: '13px',
                      }}
                    ></i>
                    <input
                      type="text"
                      placeholder="Search website users..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      className="mobile-w-full"
                      style={{
                        padding: '9px 12px 9px 34px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E5E9E7',
                        borderRadius: '8px',
                        color: '#111827',
                        fontSize: '13px',
                        width: '260px',
                      }}
                    />
                  </div>

                  <button
                    onClick={() => {
                      setEditingCustomer(null);
                      setCustomerForm({
                        name: '',
                        email: '',
                        phone: '',
                        password: 'Customer@123',
                        companyName: '',
                        gstNumber: '',
                        city: 'Rajkot',
                        state: 'Gujarat',
                        status: 'ACTIVE',
                      });
                      setShowCustomerModal(true);
                    }}
                    className="btn-primary-burgundy"
                  >
                    <i className="fa-solid fa-user-plus"></i>
                    <span>Register User</span>
                  </button>
                </div>
              </div>

              {/* Customers Table */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E9E7',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th className="table-header">Client Name</th>
                        <th className="table-header">Contact & Email</th>
                        <th className="table-header">Company / GSTIN</th>
                        <th className="table-header">Orders</th>
                        <th className="table-header">Total Spend</th>
                        <th className="table-header">Status</th>
                        <th className="table-header" style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCustomers.map((c) => (
                        <tr key={c.id} className="table-row">
                          <td className="table-cell">
                            <div style={{ fontWeight: 700, color: '#111827' }}>{c.name}</div>
                            <div style={{ fontSize: '11px', color: '#64748B' }}>
                              Joined: {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                          </td>
                          <td className="table-cell">
                            <div style={{ color: '#111827' }}>{c.email}</div>
                            <div style={{ fontSize: '11px', color: '#525866' }}>{c.phone || '—'}</div>
                          </td>
                          <td className="table-cell">
                            <div>{c.companyName || 'Individual Shopper'}</div>
                            {c.gstNumber && (
                              <div style={{ fontSize: '11px', color: '#C49A57', fontWeight: 600 }}>
                                GST: {c.gstNumber}
                              </div>
                            )}
                          </td>
                          <td className="table-cell" style={{ fontWeight: 700 }}>
                            {c.ordersCount || 0} Orders
                          </td>
                          <td className="table-cell" style={{ fontWeight: 800, color: '#22C55E' }}>
                            ₹{c.totalSpent?.toLocaleString('en-IN') || '0'}
                          </td>
                          <td className="table-cell">
                            <span
                              style={{
                                fontSize: '11px',
                                padding: '3px 8px',
                                borderRadius: '9999px',
                                backgroundColor:
                                  c.status === 'ACTIVE'
                                    ? '#DCFCE7'
                                    : '#FEE2E2',
                                color: c.status === 'ACTIVE' ? '#15803D' : '#DC2626',
                                border: c.status === 'ACTIVE' ? '1px solid #86EFAC' : '1px solid #FECACA',
                                fontWeight: 700,
                              }}
                            >
                              {c.status}
                            </span>
                          </td>
                          <td className="table-cell" style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button
                                onClick={() => handleToggleCustomerStatus(c)}
                                className="btn-action-icon"
                                style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', color: '#111827' }}
                                title={c.status === 'ACTIVE' ? 'Suspend User' : 'Activate User'}
                              >
                                <i className={c.status === 'ACTIVE' ? 'fa-solid fa-user-slash' : 'fa-solid fa-user-check'}></i>
                              </button>
                              <button
                                onClick={() => handleEditCustomerClick(c)}
                                className="btn-action-icon"
                                style={{ backgroundColor: 'rgba(196, 164, 108, 0.15)', color: '#C49A57' }}
                                title="Edit Customer"
                              >
                                <i className="fa-solid fa-pen-to-square"></i>
                              </button>
                              <button
                                onClick={() => handleDeleteCustomer(c.id, c.name)}
                                className="btn-action-icon"
                                style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#EF4444' }}
                                title="Delete Customer"
                              >
                                <i className="fa-solid fa-trash-can"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB: ORDERS & INVOICES (Full CRUD: Update, Delete, Invoice)
              ========================================================= */}
          {activeTab === 'orders' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
                    Orders & Fulfillment Pipeline
                  </h2>
                  <p style={{ fontSize: '13px', color: '#525866' }}>
                    Live orders placed on website. Update fulfillment stages, delete orders, or print GST invoices.
                  </p>
                </div>

                <div style={{ position: 'relative' }}>
                  <i
                    className="fa-solid fa-magnifying-glass"
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#64748B',
                      fontSize: '13px',
                    }}
                  ></i>
                  <input
                    type="text"
                    placeholder="Search by order #, customer, status..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    style={{
                      padding: '9px 12px 9px 34px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E9E7',
                      borderRadius: '8px',
                      color: '#111827',
                      fontSize: '13px',
                      width: '280px',
                    }}
                  />
                </div>
              </div>

              {/* Orders Table */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E9E7',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th className="table-header">Order Number</th>
                        <th className="table-header">Client Name</th>
                        <th className="table-header">Items</th>
                        <th className="table-header">Total Amount</th>
                        <th className="table-header">Fulfillment Status</th>
                        <th className="table-header">Payment</th>
                        <th className="table-header" style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((ord) => (
                        <tr key={ord.id} className="table-row">
                          <td className="table-cell">
                            <button
                              type="button"
                              onClick={() => handleOpenOrderDetail(ord)}
                              style={{
                                fontWeight: 700,
                                color: '#C49A57',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                textAlign: 'left',
                                padding: 0,
                                fontSize: '13px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                              }}
                              title="Click to view complete order details & products"
                            >
                              <span>{ord.orderNumber}</span>
                              <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '9px', opacity: 0.7 }}></i>
                            </button>
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                              {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </div>
                          </td>
                          <td className="table-cell">
                            {(() => {
                              const addr = parseShippingAddress(ord.shippingAddress);
                              const displayName = addr.fullName || ord.user?.name || 'Customer';
                              const displayPhone = addr.phone || ord.user?.phone;
                              return (
                                <div>
                                  <div style={{ fontWeight: 600, color: '#111827' }}>
                                    {displayName}
                                  </div>
                                  <div style={{ fontSize: '11px', color: '#525866' }}>
                                    {ord.user?.email || '—'}
                                    {displayPhone && <span style={{ color: '#C49A57' }}> • {displayPhone}</span>}
                                  </div>
                                  {addr.formattedText && (
                                    <div style={{ fontSize: '11px', color: '#525866', marginTop: '4px' }}>
                                      <i className="fa-solid fa-location-dot" style={{ fontSize: '10px', color: '#C49A57', marginRight: '4px' }}></i>
                                      {addr.formattedText}
                                    </div>
                                  )}
                                  {addr.deliveryNotes && (
                                    <div
                                      style={{
                                        display: 'inline-block',
                                        fontSize: '10px',
                                        fontWeight: 700,
                                        color: '#92400E',
                                        backgroundColor: '#FEF3C7',
                                        border: '1px solid #FCD34D',
                                        borderRadius: '4px',
                                        padding: '2px 6px',
                                        marginTop: '4px',
                                      }}
                                    >
                                      {addr.deliveryNotes}
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </td>
                          <td className="table-cell">
                            <div
                              onClick={() => handleOpenOrderDetail(ord)}
                              style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
                              title="Click to view ordered items and specifications"
                            >
                              {ord.items?.[0] ? (
                                <img
                                  src={getItemImageUrl(ord.items[0])}
                                  alt={ord.items[0].title || 'Product'}
                                  style={{
                                    width: '42px',
                                    height: '42px',
                                    objectFit: 'cover',
                                    borderRadius: '8px',
                                    border: '1px solid #E5E9E7',
                                    flexShrink: 0,
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.06)',
                                  }}
                                />
                              ) : (
                                <div
                                  style={{
                                    width: '42px',
                                    height: '42px',
                                    borderRadius: '8px',
                                    backgroundColor: '#F1F5F9',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#64748B',
                                    flexShrink: 0,
                                  }}
                                >
                                  <i className="fa-solid fa-couch"></i>
                                </div>
                              )}
                              <div>
                                <div style={{ fontWeight: 700, fontSize: '13px', color: '#111827', lineHeight: 1.3 }}>
                                  {ord.items?.[0]?.title
                                    ? ord.items[0].title.length > 26
                                      ? ord.items[0].title.slice(0, 26) + '...'
                                      : ord.items[0].title
                                    : 'Handcrafted Item'}
                                </div>
                                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                                  {ord.items?.length || 1} {(ord.items?.length || 1) === 1 ? 'Product' : 'Products'}
                                  {ord.items?.[0]?.sku && <span style={{ color: '#C49A57' }}> • {ord.items[0].sku}</span>}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="table-cell">
                            <div style={{ fontWeight: 700, fontSize: '14px', color: '#111827' }}>
                              ₹{ord.totalAmount?.toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td className="table-cell">
                            <select
                              value={ord.status}
                              onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: 700,
                                backgroundColor: '#F8FAF9',
                                border: '1px solid #E5E9E7',
                                color:
                                  ord.status === 'DELIVERED'
                                    ? '#15803D'
                                    : ord.status === 'CONFIRMED'
                                    ? '#1D4ED8'
                                    : '#B45309',
                              }}
                            >
                              <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
                              <option value="CONFIRMED">CONFIRMED</option>
                              <option value="PROCESSING">PROCESSING</option>
                              <option value="READY_FOR_DISPATCH">READY_FOR_DISPATCH</option>
                              <option value="SHIPPED">SHIPPED</option>
                              <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                              <option value="DELIVERED">DELIVERED</option>
                              <option value="CANCELLED">CANCELLED</option>
                            </select>
                          </td>
                          <td className="table-cell">
                            <span
                              style={{
                                fontSize: '11px',
                                padding: '3px 8px',
                                borderRadius: '9999px',
                                backgroundColor:
                                  ord.paymentStatus === 'PAID'
                                    ? '#DCFCE7'
                                    : '#FEF3C7',
                                color: ord.paymentStatus === 'PAID' ? '#15803D' : '#B45309',
                                border: ord.paymentStatus === 'PAID' ? '1px solid #86EFAC' : '1px solid #FCD34D',
                                fontWeight: 700,
                              }}
                            >
                              {ord.paymentStatus || 'PAID'}
                            </span>
                          </td>
                          <td className="table-cell" style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => handleOpenOrderDetail(ord)}
                                className="btn-primary-emerald"
                                style={{ padding: '6px 12px', fontSize: '12px' }}
                                title="View Order Details, Product Specs & Customer Info"
                              >
                                <i className="fa-solid fa-eye"></i>
                                <span>Details</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleViewInvoice(ord)}
                                className="btn-primary-burgundy"
                                style={{ padding: '6px 12px', fontSize: '12px' }}
                                title="Print GST Invoice"
                              >
                                <i className="fa-solid fa-print"></i>
                                <span>Invoice</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(ord.id, ord.orderNumber)}
                                className="btn-action-icon"
                                style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#EF4444' }}
                                title="Delete Order"
                              >
                                <i className="fa-solid fa-trash-can"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB: TAX INVOICES (Printable Records)
              ========================================================= */}
          {activeTab === 'invoices' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
                    GST Tax Invoices & Records
                  </h2>
                  <p style={{ fontSize: '13px', color: '#525866' }}>
                    Tax-compliant invoices with GSTIN, HSN codes, and Home Decor Furniture branding.
                  </p>
                </div>

                <div style={{ position: 'relative' }}>
                  <i
                    className="fa-solid fa-magnifying-glass"
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#64748B',
                      fontSize: '13px',
                    }}
                  ></i>
                  <input
                    type="text"
                    placeholder="Search invoices by order or client..."
                    value={invoiceSearch}
                    onChange={(e) => setInvoiceSearch(e.target.value)}
                    style={{
                      padding: '9px 12px 9px 34px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E9E7',
                      borderRadius: '8px',
                      color: '#111827',
                      fontSize: '13px',
                      width: '280px',
                    }}
                  />
                </div>
              </div>

              {/* Invoices List */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E9E7',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th className="table-header">Invoice Number</th>
                        <th className="table-header">Order Reference</th>
                        <th className="table-header">Client Name</th>
                        <th className="table-header">Date</th>
                        <th className="table-header">Taxable Amount</th>
                        <th className="table-header">GST (18%)</th>
                        <th className="table-header">Grand Total</th>
                        <th className="table-header" style={{ textAlign: 'right' }}>Print Invoice</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInvoices.map((ord) => {
                        const rawDigits = ord.orderNumber.replace(/[^0-9]/g, '');
                        const invoiceNo = `INV-2026-${rawDigits ? rawDigits.slice(-4).padStart(4, '0') : '1001'}`;
                        const tax = ord.taxAmount || parseFloat((ord.subtotal * 0.18).toFixed(2));
                        return (
                          <tr key={ord.id} className="table-row">
                            <td className="table-cell" style={{ fontWeight: 700, color: '#C49A57' }}>
                              <i className="fa-solid fa-file-invoice" style={{ marginRight: '6px' }}></i>
                              {invoiceNo}
                            </td>
                            <td className="table-cell">{ord.orderNumber}</td>
                            <td className="table-cell" style={{ fontWeight: 600 }}>
                              {parseShippingAddress(ord.shippingAddress).fullName || ord.user?.name || 'Client'}
                            </td>
                            <td className="table-cell" style={{ color: '#525866' }}>
                              {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </td>
                            <td className="table-cell">₹{ord.subtotal?.toLocaleString('en-IN')}</td>
                            <td className="table-cell" style={{ color: '#22C55E' }}>
                              ₹{tax?.toLocaleString('en-IN')}
                            </td>
                            <td className="table-cell" style={{ fontWeight: 700, color: '#111827' }}>
                              ₹{ord.totalAmount?.toLocaleString('en-IN')}
                            </td>
                            <td className="table-cell" style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '8px', justifyContent: 'flex-end' }}>
                                <button
                                  type="button"
                                  onClick={() => handleOpenOrderDetail(ord)}
                                  className="btn-primary-emerald"
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                  title="View Order Details & Products"
                                >
                                  <i className="fa-solid fa-eye"></i>
                                  <span>Details</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleViewInvoice(ord)}
                                  className="btn-primary-burgundy"
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                >
                                  <i className="fa-solid fa-print"></i>
                                  <span>Print Invoice</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB: CUSTOM ORDERS (Full CRUD: Add, Update, Delete)
              ========================================================= */}
          {activeTab === 'quotations' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
                    Custom Bespoke Orders & Quotations
                  </h2>
                  <p style={{ fontSize: '13px', color: '#525866' }}>
                    Inquiries submitted from the Storefront Bespoke Studio. Review, estimate prices, convert to orders, or delete.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingQuote(null);
                    setQuoteForm({
                      customerName: '',
                      customerEmail: '',
                      customerPhone: '',
                      roomType: 'Living Room',
                      woodType: 'SAAGWOOD',
                      finish: 'Natural Honey Matte',
                      dimensions: '84in L x 42in W x 30in H',
                      estimatedBudget: '',
                      estimatedPrice: '',
                      notes: '',
                      referenceImageUrl: '',
                      status: 'SUBMITTED',
                    });
                    setShowQuoteModal(true);
                  }}
                  className="btn-primary-burgundy"
                >
                  <i className="fa-solid fa-plus"></i>
                  <span>Add Custom Inquiry</span>
                </button>
              </div>

              {/* Quotations Table */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E9E7',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th className="table-header">Quote Number</th>
                        <th className="table-header">Design / Photo</th>
                        <th className="table-header">Customer</th>
                        <th className="table-header">Room & Wood</th>
                        <th className="table-header">Dimensions</th>
                        <th className="table-header">Est. Price</th>
                        <th className="table-header">Status</th>
                        <th className="table-header" style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quotations.map((q) => (
                        <tr key={q.id} className="table-row">
                          <td className="table-cell">
                            <button
                              type="button"
                              onClick={() => setSelectedQuoteDetail(q)}
                              style={{
                                fontWeight: 700,
                                color: '#C49A57',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                textAlign: 'left',
                                padding: 0,
                                fontSize: '13px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                              title="Click to view full custom order details & blueprint"
                            >
                              <span>{q.quoteNumber}</span>
                              <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '9px', opacity: 0.7 }}></i>
                            </button>
                          </td>
                          <td className="table-cell">
                            {q.referenceImageUrl ? (
                              <a
                                href={q.referenceImageUrl.startsWith('/') ? `${LIVE_STORE_URL}${q.referenceImageUrl}` : q.referenceImageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Click to view reference image full size"
                              >
                                <img
                                  src={q.referenceImageUrl.startsWith('/') ? `${LIVE_STORE_URL}${q.referenceImageUrl}` : q.referenceImageUrl}
                                  alt="Design Blueprint"
                                  style={{
                                    width: '44px',
                                    height: '44px',
                                    objectFit: 'cover',
                                    borderRadius: '6px',
                                    border: '1px solid #CBD5E1',
                                    backgroundColor: '#FFFFFF',
                                    display: 'block',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                                  }}
                                />
                              </a>
                            ) : (
                              <div
                                style={{
                                  width: '44px',
                                  height: '44px',
                                  borderRadius: '6px',
                                  backgroundColor: '#F1F5F9',
                                  border: '1px dashed #CBD5E1',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: '#94A3B8',
                                  fontSize: '13px',
                                }}
                                title="No photo attached"
                              >
                                <i className="fa-solid fa-camera"></i>
                              </div>
                            )}
                          </td>
                          <td className="table-cell">
                            <div style={{ fontWeight: 600, color: '#111827' }}>{q.customerName}</div>
                            <div style={{ fontSize: '11px', color: '#525866' }}>{q.customerEmail}</div>
                          </td>
                          <td className="table-cell">
                            <div>{q.roomType}</div>
                            <div style={{ fontSize: '11px', color: '#C49A57' }}>
                              {q.woodType} • {q.finish || 'Matte Wax'}
                            </div>
                          </td>
                          <td className="table-cell">{q.dimensions}</td>
                          <td className="table-cell">
                            {q.estimatedPrice ? (
                              <div style={{ fontWeight: 700, color: '#22C55E' }}>
                                ₹{q.estimatedPrice.toLocaleString('en-IN')}
                              </div>
                            ) : (
                              <div style={{ color: '#525866' }}>
                                Budget: ₹{q.estimatedBudget?.toLocaleString('en-IN') || 'Pending'}
                              </div>
                            )}
                          </td>
                          <td className="table-cell">
                            <span
                              style={{
                                fontSize: '11px',
                                padding: '3px 8px',
                                borderRadius: '9999px',
                                backgroundColor:
                                  q.status === 'CONVERTED_TO_ORDER'
                                    ? '#DCFCE7'
                                    : '#EFF6FF',
                                color: q.status === 'CONVERTED_TO_ORDER' ? '#15803D' : '#1D4ED8',
                                border: q.status === 'CONVERTED_TO_ORDER' ? '1px solid #86EFAC' : '1px solid #BFDBFE',
                                fontWeight: 700,
                              }}
                            >
                              {q.status}
                            </span>
                          </td>
                          <td className="table-cell" style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '6px', justifyContent: 'flex-end' }}>
                              <button
                                type="button"
                                onClick={() => setSelectedQuoteDetail(q)}
                                className="btn-primary-emerald"
                                style={{ padding: '5px 10px', fontSize: '11px' }}
                                title="View Custom Order Details & Blueprint"
                              >
                                <i className="fa-solid fa-eye"></i>
                                <span>Details</span>
                              </button>
                              {q.status !== 'CONVERTED_TO_ORDER' && (
                                <button
                                  type="button"
                                  onClick={() => handleConvertQuoteToOrder(q.id)}
                                  className="btn-gold"
                                  style={{ padding: '5px 10px', fontSize: '11px' }}
                                >
                                  Convert
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleEditQuoteClick(q)}
                                className="btn-action-icon"
                                style={{ backgroundColor: 'rgba(196, 164, 108, 0.15)', color: '#C49A57' }}
                                title="Edit Quotation & Image"
                              >
                                <i className="fa-solid fa-pen-to-square"></i>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteQuotation(q.id, q.quoteNumber)}
                                className="btn-action-icon"
                                style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#EF4444' }}
                                title="Delete Quotation"
                              >
                                <i className="fa-solid fa-trash-can"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB: INVENTORY & STOCK
              ========================================================= */}
          {activeTab === 'inventory' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
                    Artisan Inventory & Warehouses
                  </h2>
                  <p style={{ fontSize: '13px', color: '#525866' }}>
                    Stock levels at Jaipur Central Atelier and distribution hubs.
                  </p>
                </div>

                <button
                  onClick={() => setShowStockModal(true)}
                  className="btn-primary-burgundy"
                >
                  <i className="fa-solid fa-dolly"></i>
                  <span>Record Stock Inward</span>
                </button>
              </div>

              {/* Inventory Table */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E9E7',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th className="table-header">Product & Specie</th>
                        <th className="table-header">SKU</th>
                        <th className="table-header">Warehouse Hub</th>
                        <th className="table-header">Quantity Available</th>
                        <th className="table-header">Reserved</th>
                        <th className="table-header">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventory.map((inv) => (
                        <tr key={inv.id} className="table-row">
                          <td className="table-cell" style={{ fontWeight: 600 }}>{inv.productTitle}</td>
                          <td className="table-cell" style={{ color: '#C49A57' }}>{inv.sku}</td>
                          <td className="table-cell">{inv.warehouseName}</td>
                          <td className="table-cell" style={{ fontWeight: 800, fontSize: '14px' }}>
                            {inv.quantityAvailable} Units
                          </td>
                          <td className="table-cell" style={{ color: '#525866' }}>
                            {inv.quantityReserved} Units
                          </td>
                          <td className="table-cell">
                            <span
                              style={{
                                fontSize: '11px',
                                padding: '3px 8px',
                                borderRadius: '9999px',
                                backgroundColor:
                                  inv.quantityAvailable > 3
                                    ? '#DCFCE7'
                                    : '#FEE2E2',
                                color: inv.quantityAvailable > 3 ? '#15803D' : '#DC2626',
                                border: inv.quantityAvailable > 3 ? '1px solid #86EFAC' : '1px solid #FECACA',
                                fontWeight: 700,
                              }}
                            >
                              {inv.quantityAvailable > 3 ? 'Healthy Stock' : 'Low Stock Alert'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB: INTERNAL STAFF
              ========================================================= */}
          {activeTab === 'members' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
                    Internal Staff & Management Access
                  </h2>
                  <p style={{ fontSize: '13px', color: '#525866' }}>
                    Primary Super Admin is static and permanent. Editors manage orders, catalog, and invoices.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingMember(null);
                    setMemberForm({
                      name: '',
                      email: '',
                      phone: '',
                      password: '',
                      roleId: '',
                      department: 'Store Operations',
                      branchId: 'Jaipur HQ',
                    });
                    setShowMemberModal(true);
                  }}
                  className="btn-primary-burgundy"
                >
                  <i className="fa-solid fa-user-shield"></i>
                  <span>Create Staff Account</span>
                </button>
              </div>

              {/* Members Table */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E9E7',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th className="table-header">Staff Member</th>
                        <th className="table-header">Role & Authority</th>
                        <th className="table-header">Department</th>
                        <th className="table-header">Status</th>
                        <th className="table-header" style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {members.map((m) => {
                        const isMemberSuperAdmin =
                          m.roleName === 'SUPER_ADMIN' || m.email === 'admin@homedecorfurniture.in' || m.email === 'admin@varinafurniture.in';
                        return (
                          <tr key={m.id} className="table-row">
                            <td className="table-cell">
                              <div style={{ fontWeight: 700, color: '#111827' }}>{m.name}</div>
                              <div style={{ fontSize: '11px', color: '#525866' }}>{m.email}</div>
                            </td>
                            <td className="table-cell">
                              {isMemberSuperAdmin ? (
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    backgroundColor: '#FEF3C7',
                                    color: '#92400E',
                                    border: '1px solid #FCD34D',
                                    padding: '3px 10px',
                                    borderRadius: '6px',
                                    fontSize: '11px',
                                    fontWeight: 800,
                                  }}
                                >
                                  <i className="fa-solid fa-crown" style={{ fontSize: '10px' }}></i>
                                  <span>Static Super Admin</span>
                                </span>
                              ) : (
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    backgroundColor: 'rgba(196, 164, 108, 0.15)',
                                    color: '#C49A57',
                                    border: '1px solid rgba(196, 164, 108, 0.35)',
                                    padding: '3px 10px',
                                    borderRadius: '6px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                  }}
                                >
                                  <i className="fa-solid fa-pen-nib" style={{ fontSize: '10px' }}></i>
                                  <span>{m.roleTitle || m.roleName}</span>
                                </span>
                              )}
                            </td>
                            <td className="table-cell">{m.department || 'Operations'}</td>
                            <td className="table-cell">
                              <span
                                style={{
                                  fontSize: '11px',
                                  padding: '3px 8px',
                                  borderRadius: '9999px',
                                  backgroundColor:
                                      m.status === 'ACTIVE'
                                        ? '#DCFCE7'
                                        : '#FEE2E2',
                                    color: m.status === 'ACTIVE' ? '#15803D' : '#DC2626',
                                    border: m.status === 'ACTIVE' ? '1px solid #86EFAC' : '1px solid #FECACA',
                                  fontWeight: 700,
                                }}
                              >
                                {m.status}
                              </span>
                            </td>
                            <td className="table-cell" style={{ textAlign: 'right' }}>
                              {isMemberSuperAdmin ? (
                                <span style={{ fontSize: '11px', color: '#64748B', fontStyle: 'italic' }}>
                                  Immutable System Owner
                                </span>
                              ) : (
                                <div style={{ display: 'inline-flex', gap: '8px' }}>
                                  <button
                                    onClick={() => handleDeleteMember(m.id, m.name)}
                                    className="btn-action-icon"
                                    style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#EF4444' }}
                                    title="Delete Staff"
                                  >
                                    <i className="fa-solid fa-trash-can"></i>
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* =========================================================
          MODAL 1: PRODUCT ADD / UPDATE
          ========================================================= */}
      {showProductModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.78)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <div
            className="modal-content-responsive"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '680px',
              padding: '30px',
              maxHeight: '92vh',
              overflowY: 'auto',
              boxShadow: '0 25px 60px rgba(0,0,0,0.8)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                  {editingProduct ? 'Update Catalog Product' : 'Upload New Luxury Product'}
                </h3>
                <p style={{ fontSize: '12px', color: '#525866' }}>
                  {editingProduct ? 'Modify product specifications and pricing' : 'Upload photo from computer or URL to publish in luxury catalog'}
                </p>
              </div>
              <button onClick={() => setShowProductModal(false)} style={{ color: '#525866' }}>
                <i className="fa-solid fa-xmark" style={{ fontSize: '18px' }}></i>
              </button>
            </div>

            <form onSubmit={handleSaveProduct}>
              {/* Product Photo Upload & Multi-Image Gallery Section */}
              <div
                style={{
                  marginBottom: '20px',
                  padding: '18px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid #E5E9E7',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#173F35', textTransform: 'uppercase' }}>
                      Product Media & Image Gallery *
                    </label>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        backgroundColor: productForm.images.length > 0 ? '#DCFCE7' : '#F1F5F9',
                        color: productForm.images.length > 0 ? '#15803D' : '#64748B',
                        border: productForm.images.length > 0 ? '1px solid #86EFAC' : '1px solid #CBD5E1',
                        fontWeight: 600,
                      }}
                    >
                      {productForm.images.length} {productForm.images.length === 1 ? 'Photo' : 'Photos'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setUploadTab('file')}
                      style={{
                        fontSize: '11px',
                        padding: '5px 12px',
                        borderRadius: '4px',
                        backgroundColor: uploadTab === 'file' ? '#173F35' : '#1A1D24',
                        color: uploadTab === 'file' ? '#FFFFFF' : '#9CA3AF',
                        fontWeight: 600,
                        border: '1px solid #E5E9E7',
                        cursor: 'pointer',
                      }}
                    >
                      <i className="fa-solid fa-cloud-arrow-up"></i> Upload Photos
                    </button>
                    <button
                      type="button"
                      onClick={() => setUploadTab('url')}
                      style={{
                        fontSize: '11px',
                        padding: '5px 12px',
                        borderRadius: '4px',
                        backgroundColor: uploadTab === 'url' ? '#173F35' : '#1A1D24',
                        color: uploadTab === 'url' ? '#FFFFFF' : '#9CA3AF',
                        fontWeight: 600,
                        border: '1px solid #E5E9E7',
                        cursor: 'pointer',
                      }}
                    >
                      <i className="fa-solid fa-link"></i> Add via URL
                    </button>
                  </div>
                </div>

                {uploadTab === 'file' ? (
                  <div
                    style={{
                      border: '2px dashed #3A4152',
                      borderRadius: '10px',
                      padding: '20px',
                      textAlign: 'center',
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    }}
                  >
                    <input
                      type="file"
                      id="product-gallery-input"
                      accept="image/*"
                      multiple
                      onChange={handleFilesUpload}
                      style={{ display: 'none' }}
                    />
                    <label
                      htmlFor="product-gallery-input"
                      style={{
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <div
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '50%',
                          backgroundColor: '#ECFDF5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#173F35',
                          border: '1px solid #A7F3D0',
                        }}
                      >
                        <i className={`fa-solid ${uploadingFile ? 'fa-spinner fa-spin' : 'fa-images'}`} style={{ fontSize: '20px' }}></i>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                        {uploadingFile ? 'Uploading Photos...' : 'Click to select multiple photos from computer'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#525866' }}>
                        Hold Ctrl/Shift to pick multiple PNG, JPG, or WEBP photos (up to 10MB each)
                      </div>
                    </label>
                  </div>
                ) : (
                  <div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="url"
                        placeholder="Paste image URL (e.g. https://images.unsplash.com/...)"
                        value={galleryUrlInput}
                        onChange={(e) => setGalleryUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddGalleryUrl();
                          }
                        }}
                        style={{
                          flex: 1,
                          padding: '10px',
                          backgroundColor: '#F5F7F6',
                          border: '1px solid #E5E9E7',
                          color: '#111827',
                          borderRadius: '6px',
                          fontSize: '13px',
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleAddGalleryUrl}
                        className="btn-primary-burgundy"
                        style={{ padding: '0 16px', fontSize: '13px', whiteSpace: 'nowrap' }}
                      >
                        <i className="fa-solid fa-plus"></i>
                        <span>Add to Gallery</span>
                      </button>
                    </div>
                    <div style={{ fontSize: '11px', color: '#525866', marginTop: '6px' }}>
                      You can paste and add multiple web image URLs one by one.
                    </div>
                  </div>
                )}

                {/* Gallery Visual Grid */}
                {productForm.images.length > 0 && (
                  <div style={{ marginTop: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', color: '#525866', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Gallery Photos (First photo is Primary Cover)
                      </span>
                      <span style={{ fontSize: '11px', color: '#C49A57' }}>
                        Click "★ Cover" to change the main storefront photo
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
                        gap: '10px',
                      }}
                    >
                      {productForm.images.map((imgUrl, idx) => {
                        const isPrimary = idx === 0;
                        return (
                          <div
                            key={idx}
                            style={{
                              position: 'relative',
                              borderRadius: '8px',
                              overflow: 'hidden',
                              backgroundColor: '#FFFFFF',
                              border: isPrimary ? '2px solid #C49A57' : '1px solid #E5E9E7',
                              boxShadow: isPrimary ? '0 0 12px rgba(196, 164, 108, 0.3)' : 'none',
                              aspectRatio: '1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <img
                              src={imgUrl}
                              alt={`Gallery photo ${idx + 1}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => {
                                const target = e.currentTarget as HTMLImageElement;
                                target.src = '/admin/images/furniture-placeholder.jpg';
                              }}
                            />

                            {/* Cover Badge or Set as Cover Button */}
                            {isPrimary ? (
                              <span
                                style={{
                                  position: 'absolute',
                                  top: '4px',
                                  left: '4px',
                                  backgroundColor: '#173F35',
                                  color: '#FDE047',
                                  fontSize: '9px',
                                  fontWeight: 800,
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.04em',
                                  boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                }}
                              >
                                ★ Cover
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryImage(idx)}
                                title="Set as primary cover"
                                style={{
                                  position: 'absolute',
                                  top: '4px',
                                  left: '4px',
                                  backgroundColor: 'rgba(0,0,0,0.7)',
                                  border: '1px solid rgba(255,255,255,0.2)',
                                  color: '#111827',
                                  fontSize: '10px',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                <i className="fa-regular fa-star"></i> Cover
                              </button>
                            )}

                            {/* Delete/Remove Button */}
                            <button
                              type="button"
                              onClick={() => handleRemoveGalleryImage(idx)}
                              title="Remove photo"
                              style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                backgroundColor: 'rgba(239, 68, 68, 0.85)',
                                border: 'none',
                                color: '#FFFFFF',
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                fontSize: '10px',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
                              }}
                            >
                              <i className="fa-solid fa-trash-can"></i>
                            </button>

                            {/* Index indicator */}
                            <span
                              style={{
                                position: 'absolute',
                                bottom: '4px',
                                right: '4px',
                                backgroundColor: 'rgba(0,0,0,0.65)',
                                color: '#111827',
                                fontSize: '9px',
                                padding: '1px 5px',
                                borderRadius: '3px',
                                fontWeight: 700,
                              }}
                            >
                              #{idx + 1}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Form Fields */}
              <div className="grid-responsive-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.title}
                    onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                    placeholder="e.g. Royal Maharaja Saagwood Carved Dining Table"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Base Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={productForm.basePrice}
                    onChange={(e) => setProductForm({ ...productForm, basePrice: e.target.value })}
                    placeholder="75000"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Sale Price (Optional)
                  </label>
                  <input
                    type="number"
                    value={productForm.salePrice}
                    onChange={(e) => setProductForm({ ...productForm, salePrice: e.target.value })}
                    placeholder="68000"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Category *
                  </label>
                  <select
                    required
                    value={productForm.categoryId || (categories.length > 0 ? categories[0].id : '')}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories available</option>
                    ) : (
                      categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Material Specie
                  </label>
                  <select
                    value={productForm.material}
                    onChange={(e) => setProductForm({ ...productForm, material: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  >
                    <option value="SAAGWOOD">Saagwood (Signature Solid Wood)</option>
                    <option value="TEAK">Authentic CP Teakwood</option>
                    <option value="SHEESHAM">Indian Rosewood / Sheesham</option>
                    <option value="FABRIC">Fabric & Velvet Upholstery</option>
                    <option value="BRASS">Brass & Wood Inlay</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Wood Specie Note
                  </label>
                  <input
                    type="text"
                    value={productForm.woodType}
                    onChange={(e) => setProductForm({ ...productForm, woodType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Finish & Polish
                  </label>
                  <input
                    type="text"
                    value={productForm.finish}
                    onChange={(e) => setProductForm({ ...productForm, finish: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Dimensions (LxWxH)
                  </label>
                  <input
                    type="text"
                    value={productForm.dimensions}
                    onChange={(e) => setProductForm({ ...productForm, dimensions: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Warranty (Years)
                  </label>
                  <input
                    type="number"
                    value={productForm.warrantyYears}
                    onChange={(e) => setProductForm({ ...productForm, warrantyYears: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  style={{ padding: '10px 18px', color: '#525866' }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-burgundy">
                  <i className="fa-solid fa-floppy-disk"></i>
                  <span>{editingProduct ? 'Save Changes' : 'Publish Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 2: CATEGORY ADD / UPDATE
          ========================================================= */}
      {showCategoryModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <div
            className="modal-content-responsive"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '500px',
              padding: '28px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                {editingCategory ? 'Update Category' : 'Create Category'}
              </h3>
              <button onClick={() => setShowCategoryModal(false)} style={{ color: '#525866' }}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveCategory}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    placeholder="e.g. Royal Living Room"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Slug (Optional)
                  </label>
                  <input
                    type="text"
                    value={categoryForm.slug}
                    onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                    placeholder="royal-living-room"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={categoryForm.description}
                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  style={{ padding: '8px 16px', color: '#525866' }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-burgundy">
                  <i className="fa-solid fa-check"></i>
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 3: WEBSITE USER ADD / UPDATE
          ========================================================= */}
      {showCustomerModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <div
            className="modal-content-responsive"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '560px',
              padding: '28px',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                {editingCustomer ? 'Update Website User Details' : 'Register New Website User'}
              </h3>
              <button onClick={() => setShowCustomerModal(false)} style={{ color: '#525866' }}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveCustomer}>
              <div className="grid-responsive-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Client Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerForm.name}
                    onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                    placeholder="e.g. Harshil Singhania"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                {!editingCustomer && (
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                      placeholder="client@example.com"
                      style={{
                        width: '100%',
                        padding: '10px',
                        backgroundColor: '#F5F7F6',
                        border: '1px solid #E5E9E7',
                        color: '#111827',
                        borderRadius: '6px',
                        fontSize: '13px',
                      }}
                    />
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={customerForm.phone}
                    onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    placeholder="+91 98250 XXXXX"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Company Name (If B2B)
                  </label>
                  <input
                    type="text"
                    value={customerForm.companyName}
                    onChange={(e) => setCustomerForm({ ...customerForm, companyName: e.target.value })}
                    placeholder="Heritage Living Pvt. Ltd."
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    GSTIN (If Corporate)
                  </label>
                  <input
                    type="text"
                    value={customerForm.gstNumber}
                    onChange={(e) => setCustomerForm({ ...customerForm, gstNumber: e.target.value })}
                    placeholder="24ABCDE1234F1Z9"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    City
                  </label>
                  <input
                    type="text"
                    value={customerForm.city}
                    onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                    placeholder="Rajkot"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Account Status
                  </label>
                  <select
                    value={customerForm.status}
                    onChange={(e) => setCustomerForm({ ...customerForm, status: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowCustomerModal(false)}
                  style={{ padding: '8px 16px', color: '#525866' }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-burgundy">
                  <i className="fa-solid fa-floppy-disk"></i>
                  <span>Save User</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 4: CUSTOM QUOTE ADD / UPDATE
          ========================================================= */}
      {showQuoteModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <div
            className="modal-content-responsive"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '580px',
              padding: '28px',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                {editingQuote ? 'Update Bespoke Commission' : 'Create Custom Quote Request'}
              </h3>
              <button onClick={() => setShowQuoteModal(false)} style={{ color: '#525866' }}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveQuotation}>
              <div className="grid-responsive-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={quoteForm.customerName}
                    onChange={(e) => setQuoteForm({ ...quoteForm, customerName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Client Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={quoteForm.customerEmail}
                    onChange={(e) => setQuoteForm({ ...quoteForm, customerEmail: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Client Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={quoteForm.customerPhone}
                    onChange={(e) => setQuoteForm({ ...quoteForm, customerPhone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Room Type
                  </label>
                  <input
                    type="text"
                    value={quoteForm.roomType}
                    onChange={(e) => setQuoteForm({ ...quoteForm, roomType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Timber Specie
                  </label>
                  <input
                    type="text"
                    value={quoteForm.woodType}
                    onChange={(e) => setQuoteForm({ ...quoteForm, woodType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Dimensions
                  </label>
                  <input
                    type="text"
                    value={quoteForm.dimensions}
                    onChange={(e) => setQuoteForm({ ...quoteForm, dimensions: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Estimated Price (₹)
                  </label>
                  <input
                    type="number"
                    value={quoteForm.estimatedPrice}
                    onChange={(e) => setQuoteForm({ ...quoteForm, estimatedPrice: e.target.value })}
                    placeholder="95000"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Status
                  </label>
                  <select
                    value={quoteForm.status}
                    onChange={(e) => setQuoteForm({ ...quoteForm, status: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  >
                    <option value="SUBMITTED">SUBMITTED</option>
                    <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                    <option value="ESTIMATED">ESTIMATED</option>
                    <option value="ACCEPTED">ACCEPTED</option>
                    <option value="CONVERTED_TO_ORDER">CONVERTED_TO_ORDER</option>
                  </select>
                </div>
              </div>

              {/* Reference Design Image Upload / URL */}
              <div style={{ marginBottom: '20px', backgroundColor: '#F8FAF9', padding: '14px', borderRadius: '8px', border: '1px solid #E5E9E7' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '12px', color: '#C49A57', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    <i className="fa-solid fa-camera" style={{ marginRight: '6px' }}></i>
                    Design Photo / Blueprint Image
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setQuoteImageMode('upload')}
                      style={{
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer',
                        backgroundColor: quoteImageMode === 'upload' ? '#173F35' : '#E2E8F0',
                        color: quoteImageMode === 'upload' ? '#FFFFFF' : '#475569',
                      }}
                    >
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteImageMode('url')}
                      style={{
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer',
                        backgroundColor: quoteImageMode === 'url' ? '#173F35' : '#E2E8F0',
                        color: quoteImageMode === 'url' ? '#FFFFFF' : '#475569',
                      }}
                    >
                      Image URL
                    </button>
                  </div>
                </div>

                {quoteImageMode === 'upload' ? (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      id="quote-image-file-input"
                      onChange={handleQuoteImageFile}
                      style={{ display: 'none' }}
                    />
                    {!quoteForm.referenceImageUrl ? (
                      <div
                        onClick={() => document.getElementById('quote-image-file-input')?.click()}
                        style={{
                          border: '2px dashed #CBD5E1',
                          borderRadius: '8px',
                          padding: '18px',
                          textAlign: 'center',
                          backgroundColor: '#FFFFFF',
                          cursor: 'pointer',
                        }}
                      >
                        <i className="fa-solid fa-cloud-arrow-up" style={{ fontSize: '22px', color: '#C49A57', marginBottom: '4px' }}></i>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>
                          Click to select a design blueprint or reference photo
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>
                          PNG, JPG, WebP up to 10MB
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#FFFFFF', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1' }}>
                        <img
                          src={quoteForm.referenceImageUrl.startsWith('/') ? `${LIVE_STORE_URL}${quoteForm.referenceImageUrl}` : quoteForm.referenceImageUrl}
                          alt="Design Preview"
                          style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #E2E8F0' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: '#15803D' }}>
                            <i className="fa-solid fa-circle-check" style={{ marginRight: '4px' }}></i>
                            Photo Attached
                          </div>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                            <button
                              type="button"
                              onClick={() => document.getElementById('quote-image-file-input')?.click()}
                              style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAF9', cursor: 'pointer' }}
                            >
                              Change
                            </button>
                            <button
                              type="button"
                              onClick={() => setQuoteForm({ ...quoteForm, referenceImageUrl: '' })}
                              style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', border: '1px solid #FECACA', backgroundColor: '#FEE2E2', color: '#B91C1C', cursor: 'pointer' }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <input
                      type="url"
                      value={quoteForm.referenceImageUrl}
                      onChange={(e) => setQuoteForm({ ...quoteForm, referenceImageUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/... or cloud blueprint link"
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    {quoteForm.referenceImageUrl && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={quoteForm.referenceImageUrl.startsWith('/') ? `${LIVE_STORE_URL}${quoteForm.referenceImageUrl}` : quoteForm.referenceImageUrl}
                          alt="Preview"
                          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                          style={{ width: '54px', height: '54px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #CBD5E1' }}
                        />
                        <button
                          type="button"
                          onClick={() => setQuoteForm({ ...quoteForm, referenceImageUrl: '' })}
                          style={{ fontSize: '11px', color: '#B91C1C', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                          Clear Image
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowQuoteModal(false)}
                  style={{ padding: '8px 16px', color: '#525866' }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-burgundy">
                  <i className="fa-solid fa-check"></i>
                  <span>Save Quotation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL: CUSTOM ORDER & QUOTATION DETAILS VIEWER
          ========================================================= */}
      {selectedQuoteDetail && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 110,
            padding: '16px',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedQuoteDetail(null);
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '820px',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
              overflow: 'hidden',
              border: '1px solid #E5E9E7',
            }}
          >
            {/* Header */}
            <div
              style={{
                backgroundColor: '#173F35',
                padding: '18px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '2px solid #C49A57',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#C49A57',
                    fontSize: '18px',
                  }}
                >
                  <i className="fa-solid fa-compass-drafting"></i>
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#FFFFFF', margin: 0 }}>
                    Custom Inquiry {selectedQuoteDetail.quoteNumber}
                  </h3>
                  <div style={{ fontSize: '11px', color: '#D1D5DB', marginTop: '2px' }}>
                    Received on {new Date(selectedQuoteDetail.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuoteDetail(null)}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  borderRadius: '6px',
                  width: '32px',
                  height: '32px',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* Scrollable Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px', backgroundColor: '#F8FAF9' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                {/* Reference Photo Card */}
                {selectedQuoteDetail.referenceImageUrl ? (
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E5E9E7',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: 800, color: '#173F35', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        <i className="fa-solid fa-image" style={{ color: '#C49A57', marginRight: '6px' }}></i>
                        Attached Design Reference / Blueprint
                      </span>
                      <a
                        href={selectedQuoteDetail.referenceImageUrl.startsWith('/') ? `${LIVE_STORE_URL}${selectedQuoteDetail.referenceImageUrl}` : selectedQuoteDetail.referenceImageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: '11px', color: '#15803D', fontWeight: 700, textDecoration: 'none' }}
                      >
                        Open Full Size <i className="fa-solid fa-arrow-up-right-from-square"></i>
                      </a>
                    </div>
                    <img
                      src={selectedQuoteDetail.referenceImageUrl.startsWith('/') ? `${LIVE_STORE_URL}${selectedQuoteDetail.referenceImageUrl}` : selectedQuoteDetail.referenceImageUrl}
                      alt="Custom Reference"
                      style={{
                        maxHeight: '260px',
                        maxWidth: '100%',
                        objectFit: 'contain',
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#FAFAF9',
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px dashed #CBD5E1',
                      padding: '20px',
                      textAlign: 'center',
                      color: '#64748B',
                      fontSize: '12px',
                    }}
                  >
                    <i className="fa-solid fa-camera-slash" style={{ fontSize: '20px', marginBottom: '6px', color: '#94A3B8' }}></i>
                    <div>No design reference photo attached to this inquiry.</div>
                  </div>
                )}

                {/* Details Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                  {/* Customer Card */}
                  <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E5E9E7', padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#173F35', textTransform: 'uppercase', marginBottom: '10px' }}>
                      <i className="fa-solid fa-user" style={{ color: '#C49A57', marginRight: '6px' }}></i>
                      Customer Contact
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>
                      {selectedQuoteDetail.customerName}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                      {selectedQuoteDetail.customerEmail}
                    </div>
                    {selectedQuoteDetail.customerPhone && (
                      <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                        <a href={`tel:${selectedQuoteDetail.customerPhone}`} className="btn-phone-call">
                          <i className="fa-solid fa-phone"></i> Call
                        </a>
                        <a
                          href={`https://wa.me/91${selectedQuoteDetail.customerPhone.replace(/[^0-9]/g, '').slice(-10)}?text=Hello ${encodeURIComponent(selectedQuoteDetail.customerName)}, this is Home Decor Furniture regarding your custom order inquiry %23${selectedQuoteDetail.quoteNumber}.`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-whatsapp-chat"
                        >
                          <i className="fa-brands fa-whatsapp"></i> WhatsApp
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Specifications Card */}
                  <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E5E9E7', padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#173F35', textTransform: 'uppercase', marginBottom: '10px' }}>
                      <i className="fa-solid fa-sliders" style={{ color: '#C49A57', marginRight: '6px' }}></i>
                      Furniture Specifications
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#475569' }}>
                      <div><strong>Room:</strong> {selectedQuoteDetail.roomType}</div>
                      <div><strong>Timber:</strong> {selectedQuoteDetail.woodType}</div>
                      <div><strong>Finish:</strong> {selectedQuoteDetail.finish || 'Standard'}</div>
                      <div><strong>Dimensions:</strong> {selectedQuoteDetail.dimensions}</div>
                      {selectedQuoteDetail.estimatedBudget && (
                        <div><strong>Customer Budget:</strong> ₹{selectedQuoteDetail.estimatedBudget?.toLocaleString('en-IN')}</div>
                      )}
                      {selectedQuoteDetail.estimatedPrice && (
                        <div style={{ color: '#15803D', fontWeight: 700, fontSize: '13px' }}>
                          Quoted Price: ₹{selectedQuoteDetail.estimatedPrice?.toLocaleString('en-IN')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {selectedQuoteDetail.notes && (
                  <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E5E9E7', padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#173F35', textTransform: 'uppercase', marginBottom: '6px' }}>
                      <i className="fa-solid fa-note-sticky" style={{ color: '#C49A57', marginRight: '6px' }}></i>
                      Client Notes & Carving Requests
                    </div>
                    <p style={{ fontSize: '12.5px', color: '#334155', margin: 0, lineHeight: 1.5 }}>
                      {selectedQuoteDetail.notes}
                    </p>
                  </div>
                )}

              </div>
            </div>

            {/* Footer */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                padding: '14px 24px',
                borderTop: '1px solid #E5E9E7',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedQuoteDetail(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#475569',
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => {
                    handleEditQuoteClick(selectedQuoteDetail);
                    setSelectedQuoteDetail(null);
                  }}
                  className="btn-primary-burgundy"
                  style={{ padding: '8px 16px', fontSize: '12px' }}
                >
                  <i className="fa-solid fa-pen-to-square"></i>
                  <span>Edit / Update Image</span>
                </button>
                {selectedQuoteDetail.status !== 'CONVERTED_TO_ORDER' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleConvertQuoteToOrder(selectedQuoteDetail.id);
                      setSelectedQuoteDetail(null);
                    }}
                    className="btn-gold"
                    style={{ padding: '8px 16px', fontSize: '12px' }}
                  >
                    <i className="fa-solid fa-check"></i>
                    <span>Convert to Order</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 5: STAFF MEMBER ADD
          ========================================================= */}
      {showMemberModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '520px',
              padding: '28px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                Create Internal Staff Member
              </h3>
              <button onClick={() => setShowMemberModal(false)} style={{ color: '#525866' }}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveMember}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    placeholder="Staff Member Name"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={memberForm.email}
                    onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    placeholder="editor@homedecorfurniture.in"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={memberForm.password}
                    onChange={(e) => setMemberForm({ ...memberForm, password: e.target.value })}
                    placeholder="••••••••"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Role *
                  </label>
                  <select
                    required
                    value={memberForm.roleId}
                    onChange={(e) => setMemberForm({ ...memberForm, roleId: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  >
                    <option value="">Select Staff Role</option>
                    {roles
                      .filter((r) => r.name !== 'CUSTOMER' && r.name !== 'SUPER_ADMIN')
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title} ({r.name})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowMemberModal(false)}
                  style={{ padding: '8px 16px', color: '#525866' }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-burgundy">
                  <i className="fa-solid fa-check"></i>
                  <span>Create Account</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 6: STOCK INWARD
          ========================================================= */}
      {showStockModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '480px',
              padding: '28px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                Record Stock Inward Movement
              </h3>
              <button onClick={() => setShowStockModal(false)} style={{ color: '#525866' }}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const token = localStorage.getItem('hdf_admin_token');
                try {
                  const res = await fetch(`${API_BASE}/api/v1/inventory/adjust`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(stockForm),
                  });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.message || 'Stock adjust failed');
                  setShowStockModal(false);
                  await loadAllData(token!);
                  showSuccessAlert('Inventory Adjusted!', 'Stock movement logged and inventory counts updated.');
                } catch (err: any) {
                  showErrorAlert('Adjustment Failed', err.message);
                }
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Select Inventory Item *
                  </label>
                  <select
                    required
                    value={stockForm.inventoryId}
                    onChange={(e) => setStockForm({ ...stockForm, inventoryId: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  >
                    <option value="">Select Item</option>
                    {inventory.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.productTitle} (Available: {inv.quantityAvailable})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={stockForm.quantity}
                    onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#C49A57', marginBottom: '4px', fontWeight: 600 }}>
                    Reason *
                  </label>
                  <input
                    type="text"
                    required
                    value={stockForm.reason}
                    onChange={(e) => setStockForm({ ...stockForm, reason: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#F5F7F6',
                      border: '1px solid #E5E9E7',
                      color: '#111827',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowStockModal(false)}
                  style={{ padding: '8px 16px', color: '#525866' }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-burgundy">
                  <i className="fa-solid fa-check"></i>
                  <span>Commit Stock</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL: COMPREHENSIVE ORDER DETAILS & PRODUCT SPECIFICATIONS
          ========================================================= */}
      {selectedOrderDetail && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 110,
            padding: '16px',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedOrderDetail(null);
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '960px',
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
              overflow: 'hidden',
              border: '1px solid #E5E9E7',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                backgroundColor: '#173F35',
                padding: '18px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '2px solid #C49A57',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#C49A57',
                    fontSize: '20px',
                    border: '1px solid rgba(196, 154, 87, 0.3)',
                  }}
                >
                  <i className="fa-solid fa-box-open"></i>
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#FFFFFF', margin: 0 }}>
                      Order {selectedOrderDetail.orderNumber}
                    </h3>
                    {(() => {
                      const badge = getOrderStatusBadge(selectedOrderDetail.status);
                      return (
                        <span
                          style={{
                            fontSize: '11px',
                            padding: '3px 10px',
                            borderRadius: '9999px',
                            backgroundColor: badge.bg,
                            color: badge.color,
                            border: badge.border,
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <i className={`fa-solid ${badge.icon}`} style={{ fontSize: '10px' }}></i>
                          {selectedOrderDetail.status}
                        </span>
                      );
                    })()}
                  </div>
                  <div style={{ fontSize: '12px', color: '#D1D5DB', marginTop: '3px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <span>
                      <i className="fa-solid fa-calendar-day" style={{ color: '#C49A57', marginRight: '5px' }}></i>
                      {new Date(selectedOrderDetail.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span>
                      <i className="fa-solid fa-credit-card" style={{ color: '#C49A57', marginRight: '5px' }}></i>
                      {selectedOrderDetail.paymentMethod || 'RAZORPAY'} ({selectedOrderDetail.paymentStatus || 'PAID'})
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => handleViewInvoice(selectedOrderDetail)}
                  className="btn-primary-burgundy"
                  style={{
                    padding: '8px 14px',
                    fontSize: '12px',
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <i className="fa-solid fa-print"></i>
                  <span>Print GST Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrderDetail(null)}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: 'none',
                    borderRadius: '8px',
                    width: '34px',
                    height: '34px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    fontSize: '16px',
                  }}
                  title="Close"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>

            {/* Quick Status Bar */}
            <div
              style={{
                backgroundColor: '#F1F5F9',
                padding: '12px 24px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                  <i className="fa-solid fa-arrows-spin" style={{ color: '#C49A57', marginRight: '6px' }}></i>
                  Fulfillment Status:
                </span>
                <select
                  value={selectedOrderDetail.status}
                  onChange={(e) => handleUpdateOrderStatus(selectedOrderDetail.id, e.target.value)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    color: '#0F172A',
                    cursor: 'pointer',
                  }}
                >
                  <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="PROCESSING">PROCESSING (In Workshop)</option>
                  <option value="READY_FOR_DISPATCH">READY_FOR_DISPATCH</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div style={{ fontSize: '12px', color: '#64748B' }}>
                Total Items: <strong>{selectedOrderDetail.items?.length || 1}</strong> | Grand Total: <strong style={{ color: '#15803D', fontSize: '13px' }}>₹{selectedOrderDetail.totalAmount?.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            {/* Scrollable Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px', backgroundColor: '#F8FAF9' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {/* SECTION 1: ORDERED PRODUCTS WITH IMAGES & FULL SPECS */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E5E9E7',
                    padding: '20px',
                    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '16px',
                      borderBottom: '1px solid #F1F5F9',
                      paddingBottom: '10px',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#173F35', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fa-solid fa-couch" style={{ color: '#C49A57', marginRight: '8px' }}></i>
                      Ordered Products & Workshop Specifications ({selectedOrderDetail.items?.length || 0})
                    </div>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>
                      Photos & dimensions for artisan craft & workshop fulfillment
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {(selectedOrderDetail.items || []).map((it: any, idx: number) => {
                      const imgUrl = getItemImageUrl(it);
                      const storeProductUrl = `${LIVE_STORE_URL}/products/${it.product?.slug || it.productId}`;
                      return (
                        <div
                          key={it.id || idx}
                          style={{
                            display: 'flex',
                            gap: '16px',
                            padding: '14px',
                            backgroundColor: '#FAFAF9',
                            borderRadius: '10px',
                            border: '1px solid #E5E9E7',
                            alignItems: 'flex-start',
                            flexWrap: 'wrap',
                          }}
                        >
                          {/* Product Thumbnail */}
                          <div style={{ position: 'relative', flexShrink: 0 }}>
                            <a href={storeProductUrl} target="_blank" rel="noopener noreferrer" title="Click to view live on storefront">
                              <img
                                src={imgUrl}
                                alt={it.title}
                                style={{
                                  width: '88px',
                                  height: '88px',
                                  objectFit: 'cover',
                                  borderRadius: '8px',
                                  border: '1px solid #CBD5E1',
                                  backgroundColor: '#FFFFFF',
                                  display: 'block',
                                }}
                              />
                            </a>
                            <div
                              style={{
                                position: 'absolute',
                                bottom: '4px',
                                right: '4px',
                                backgroundColor: 'rgba(23, 63, 53, 0.9)',
                                color: '#FFFFFF',
                                fontSize: '10px',
                                fontWeight: 700,
                                padding: '1px 6px',
                                borderRadius: '4px',
                              }}
                            >
                              Qty: {it.quantity}
                            </div>
                          </div>

                          {/* Product Details & Specs */}
                          <div style={{ flex: 1, minWidth: '260px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                              <div>
                                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: 0, lineHeight: 1.3 }}>
                                  {it.title}
                                </h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                                  <span style={{ fontSize: '11px', backgroundColor: '#F1F5F9', color: '#475569', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                                    SKU: {it.sku || it.product?.sku || 'HDF-PROD'}
                                  </span>
                                  {it.product?.category?.name && (
                                    <span style={{ fontSize: '11px', backgroundColor: '#FEF3C7', color: '#92400E', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                                      {it.product.category.name}
                                    </span>
                                  )}
                                  <a
                                    href={storeProductUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                      fontSize: '11px',
                                      color: '#15803D',
                                      fontWeight: 700,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      textDecoration: 'none',
                                    }}
                                  >
                                    <span>View on Store</span>
                                    <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '9px' }}></i>
                                  </a>
                                </div>
                              </div>

                              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                <div style={{ fontSize: '16px', fontWeight: 800, color: '#173F35' }}>
                                  ₹{it.totalPrice?.toLocaleString('en-IN')}
                                </div>
                                <div style={{ fontSize: '11px', color: '#64748B' }}>
                                  ₹{it.unitPrice?.toLocaleString('en-IN')} × {it.quantity}
                                </div>
                              </div>
                            </div>

                            {/* Specifications Grid */}
                            <div
                              style={{
                                marginTop: '10px',
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                gap: '8px',
                                padding: '10px 12px',
                                backgroundColor: '#FFFFFF',
                                borderRadius: '6px',
                                border: '1px solid #E2E8F0',
                                fontSize: '11.5px',
                              }}
                            >
                              <div>
                                <span style={{ color: '#64748B' }}>
                                  <i className="fa-solid fa-tree" style={{ color: '#C49A57', marginRight: '5px' }}></i>
                                  Timber / Specie:
                                </span>{' '}
                                <strong style={{ color: '#111827' }}>{it.product?.woodType || 'Solid Saagwood'}</strong>
                              </div>
                              <div>
                                <span style={{ color: '#64748B' }}>
                                  <i className="fa-solid fa-brush" style={{ color: '#C49A57', marginRight: '5px' }}></i>
                                  Finish / Polish:
                                </span>{' '}
                                <strong style={{ color: '#111827' }}>{it.product?.finish || 'Natural Saag Polish'}</strong>
                              </div>
                              <div>
                                <span style={{ color: '#64748B' }}>
                                  <i className="fa-solid fa-layer-group" style={{ color: '#C49A57', marginRight: '5px' }}></i>
                                  Material:
                                </span>{' '}
                                <strong style={{ color: '#111827' }}>{it.product?.material || 'Handcrafted Solid Wood'}</strong>
                              </div>
                              <div>
                                <span style={{ color: '#64748B' }}>
                                  <i className="fa-solid fa-ruler-combined" style={{ color: '#C49A57', marginRight: '5px' }}></i>
                                  Dimensions:
                                </span>{' '}
                                <strong style={{ color: '#111827' }}>{it.product?.dimensions || 'Standard Dimensions'}</strong>
                              </div>
                              {it.variant?.title && (
                                <div style={{ gridColumn: '1 / -1' }}>
                                  <span style={{ color: '#2563EB' }}>
                                    <i className="fa-solid fa-sliders" style={{ marginRight: '5px' }}></i>
                                    Configuration:
                                  </span>{' '}
                                  <strong style={{ color: '#1E40AF' }}>{it.variant.title}</strong>
                                </div>
                              )}
                              {it.customNotes && (
                                <div style={{ gridColumn: '1 / -1', color: '#92400E' }}>
                                  <i className="fa-solid fa-note-sticky" style={{ marginRight: '5px' }}></i>
                                  Custom Order Note: <em>{it.customNotes}</em>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* SECTION 2: 2-COLUMN SPLIT (CUSTOMER & SHIPPING VS LOGISTICS & BILLING) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>

                  {/* Card A: Customer & Delivery Address */}
                  {(() => {
                    const addr = parseShippingAddress(selectedOrderDetail.shippingAddress);
                    const clientName = addr.fullName || selectedOrderDetail.user?.name || 'Valued Customer';
                    const clientPhone = addr.phone || selectedOrderDetail.user?.phone || '';
                    const cleanPhone = clientPhone.replace(/[^0-9]/g, '').slice(-10);

                    return (
                      <div
                        style={{
                          backgroundColor: '#FFFFFF',
                          borderRadius: '12px',
                          border: '1px solid #E5E9E7',
                          padding: '18px',
                        }}
                      >
                        <div style={{ fontSize: '13px', fontWeight: 800, color: '#173F35', textTransform: 'uppercase', marginBottom: '14px', borderBottom: '1px solid #F1F5F9', paddingBottom: '8px' }}>
                          <i className="fa-solid fa-user-check" style={{ color: '#C49A57', marginRight: '8px' }}></i>
                          Customer & Delivery Destination
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ fontSize: '15px', fontWeight: 700, color: '#111827' }}>{clientName}</div>
                          <div style={{ fontSize: '12px', color: '#64748B' }}>{selectedOrderDetail.user?.email || '—'}</div>
                        </div>

                        {/* Direct Communication Buttons */}
                        {clientPhone && (
                          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
                            <a href={`tel:${clientPhone}`} className="btn-phone-call">
                              <i className="fa-solid fa-phone"></i>
                              <span>Call {clientPhone}</span>
                            </a>
                            {cleanPhone && (
                              <a
                                href={`https://wa.me/91${cleanPhone}?text=Hello ${encodeURIComponent(clientName)}, this is Home Decor Furniture regarding your order %23${selectedOrderDetail.orderNumber}.`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-whatsapp-chat"
                              >
                                <i className="fa-brands fa-whatsapp" style={{ fontSize: '14px' }}></i>
                                <span>WhatsApp</span>
                              </a>
                            )}
                          </div>
                        )}

                        {/* Destination Badge */}
                        <div style={{ marginTop: '8px', marginBottom: '8px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '4px 10px',
                              borderRadius: '4px',
                              backgroundColor: addr.isStorePickup ? '#FEF3C7' : '#DCFCE7',
                              color: addr.isStorePickup ? '#92400E' : '#15803D',
                              border: addr.isStorePickup ? '1px solid #FCD34D' : '1px solid #86EFAC',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <i className={addr.isStorePickup ? 'fa-solid fa-store' : 'fa-solid fa-truck-ramp-box'}></i>
                            {addr.isStorePickup ? 'Workshop / Store Pickup (Rajkot)' : 'White-Glove Doorstep Delivery'}
                          </span>
                        </div>

                        {/* Delivery Address */}
                        <div style={{ fontSize: '12px', color: '#4B5563', lineHeight: 1.5, backgroundColor: '#F8FAF9', padding: '10px 12px', borderRadius: '6px', border: '1px solid #E5E7EB' }}>
                          <div style={{ fontWeight: 600, color: '#111827', marginBottom: '2px' }}>Destination Address:</div>
                          <div>{addr.formattedText}</div>
                          {addr.deliveryNotes && (
                            <div style={{ marginTop: '6px', color: '#92400E', fontWeight: 600 }}>
                              <i className="fa-solid fa-circle-info" style={{ marginRight: '4px' }}></i>
                              Customer Note: {addr.deliveryNotes}
                            </div>
                          )}
                        </div>

                        {/* B2B Entity Profile if present */}
                        {selectedOrderDetail.user?.customerProfile?.companyName && (
                          <div style={{ marginTop: '10px', fontSize: '11.5px', color: '#334155', backgroundColor: '#EFF6FF', padding: '8px 10px', borderRadius: '6px', border: '1px solid #BFDBFE' }}>
                            <strong>Registered B2B Entity:</strong> {selectedOrderDetail.user.customerProfile.companyName}<br />
                            <strong>GSTIN:</strong> {selectedOrderDetail.user.customerProfile.gstNumber || 'Unregistered'}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Card B: Logistics Tracking & Financial Breakdown */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E5E9E7',
                      padding: '18px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#173F35', textTransform: 'uppercase', marginBottom: '14px', borderBottom: '1px solid #F1F5F9', paddingBottom: '8px' }}>
                        <i className="fa-solid fa-file-invoice-dollar" style={{ color: '#C49A57', marginRight: '8px' }}></i>
                        Logistics & Billing Breakdown
                      </div>

                      {/* Logistics Carrier & Tracking */}
                      <div style={{ marginBottom: '16px', backgroundColor: '#F8FAF9', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E5E9E7' }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#525866', textTransform: 'uppercase', marginBottom: '6px' }}>
                          Logistics & Courier Tracking
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <input
                            type="text"
                            placeholder="Courier (e.g. Delhivery)"
                            value={orderCarrierInput}
                            onChange={(e) => setOrderCarrierInput(e.target.value)}
                            style={{
                              flex: 1,
                              padding: '6px 8px',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              fontSize: '11.5px',
                            }}
                          />
                          <input
                            type="text"
                            placeholder="AWB / Tracking #"
                            value={orderTrackingInput}
                            onChange={(e) => setOrderTrackingInput(e.target.value)}
                            style={{
                              flex: 1.5,
                              padding: '6px 8px',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              fontSize: '11.5px',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveOrderTracking(selectedOrderDetail.id)}
                            disabled={isUpdatingTracking}
                            style={{
                              backgroundColor: '#173F35',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '6px',
                              padding: '6px 12px',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <i className="fa-solid fa-floppy-disk"></i>
                            <span>Save</span>
                          </button>
                        </div>
                      </div>

                      {/* Pricing Line Items */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
                          <span>Items Subtotal:</span>
                          <strong>₹{(selectedOrderDetail.subtotal || selectedOrderDetail.totalAmount || 0).toLocaleString('en-IN')}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
                          <span>GST (18% Included):</span>
                          <span>₹{(selectedOrderDetail.taxAmount || Math.round((selectedOrderDetail.totalAmount || 0) * 0.18)).toLocaleString('en-IN')}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
                          <span>White-Glove Delivery & Installation:</span>
                          <span style={{ color: '#16A34A', fontWeight: 600 }}>Complimentary (Free)</span>
                        </div>
                        {selectedOrderDetail.discountAmount > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#B91C1C' }}>
                            <span>Promotional Discount:</span>
                            <span>-₹{selectedOrderDetail.discountAmount.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ borderTop: '2px solid #E5E7EB', paddingTop: '12px', marginTop: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>Grand Total Paid:</span>
                        <span style={{ fontSize: '20px', fontWeight: 900, color: '#173F35' }}>
                          ₹{selectedOrderDetail.totalAmount?.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Payment Mode: <strong>{selectedOrderDetail.paymentMethod || 'Razorpay'}</strong></span>
                        <span>Status: <strong style={{ color: '#15803D' }}>{selectedOrderDetail.paymentStatus || 'PAID'}</strong></span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            </div>

            {/* Modal Footer */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                padding: '14px 24px',
                borderTop: '1px solid #E5E9E7',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ fontSize: '12px', color: '#64748B' }}>
                Order Ref ID: <code style={{ backgroundColor: '#F1F5F9', padding: '2px 6px', borderRadius: '4px', color: '#0F172A' }}>{selectedOrderDetail.id}</code>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedOrderDetail(null)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: '#475569',
                    fontWeight: 600,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                  }}
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleViewInvoice(selectedOrderDetail)}
                  className="btn-primary-burgundy"
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    cursor: 'pointer',
                  }}
                >
                  <i className="fa-solid fa-print"></i>
                  <span>Print GST Tax Invoice</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 7: OFFICIAL PRINTABLE GST TAX INVOICE
          ========================================================= */}
      {invoiceOrder && (
        <div
          className="invoice-modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 120,
            padding: '20px',
          }}
        >
          <div
            className="modal-content-responsive invoice-modal-container"
            style={{
              backgroundColor: '#FFFFFF',
              color: '#121316',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '820px',
              maxHeight: '94vh',
              overflowY: 'auto',
              boxShadow: '0 25px 60px rgba(0,0,0,0.9)',
              position: 'relative',
            }}
          >
            {/* Top Toolbar (Non-printable) */}
            <div
              className="no-print"
              style={{
                padding: '16px 24px',
                backgroundColor: '#102D27',
                backgroundImage: 'linear-gradient(135deg, #102D27 0%, #173F35 100%)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTopLeftRadius: '16px',
                borderTopRightRadius: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#FFFFFF', fontSize: '14px', fontWeight: 700 }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(196, 154, 87, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#C49A57',
                  }}
                >
                  <i className="fa-solid fa-file-invoice" style={{ fontSize: '14px' }}></i>
                </div>
                <span style={{ color: '#FFFFFF', letterSpacing: '0.02em', fontSize: '14px', fontWeight: 700 }}>
                  GST Tax Invoice Viewer
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  onClick={() => window.print()}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 700,
                    backgroundColor: '#C49A57',
                    color: '#102D27',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    transition: 'all 0.18s ease',
                  }}
                >
                  <i className="fa-solid fa-print"></i>
                  <span>Print Invoice / Save PDF</span>
                </button>
                <button
                  onClick={() => setInvoiceOrder(null)}
                  style={{
                    color: '#FFFFFF',
                    padding: '6px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    opacity: 0.85,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="Close Invoice Viewer"
                >
                  <i className="fa-solid fa-xmark" style={{ fontSize: '18px' }}></i>
                </button>
              </div>
            </div>

            {/* Printable Document Sheet */}
            <div
              className="invoice-printable-container"
              style={{
                padding: '36px',
                backgroundColor: '#FFFFFF',
                color: '#1A1D24',
              }}
            >
              {/* Header with Home Decor Furniture Logo */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderBottom: '2px solid #173F35',
                  paddingBottom: '20px',
                  marginBottom: '24px',
                }}
              >
                <div>
                  <img
                    src={logoDark.src}
                    alt="Home Decor Furniture"
                    style={{ height: '52px', width: 'auto', marginBottom: '8px' }}
                  />
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#173F35' }}>
                    Home Decor Furniture Atelier Pvt. Ltd.
                  </div>
                  <div style={{ fontSize: '11px', color: '#4B5563', lineHeight: 1.4 }}>
                    Plot 45-48, Sitapura Industrial Area, Phase III, Jaipur, Rajasthan - 302022<br />
                    <strong>GSTIN:</strong> 08AAACV1234F1Z0 | <strong>CIN:</strong> U36100RJ1977PTC012345<br />
                    <strong>Email:</strong> billing@homedecorfurniture.in | <strong>Phone:</strong> +91 76003 20003
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: '18px',
                      fontWeight: 800,
                      color: '#173F35',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    TAX INVOICE
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 700, marginTop: '4px', color: '#111827' }}>
                    Invoice No: {invoiceData?.invoiceNumber || `INV-2026-${invoiceOrder.orderNumber.replace(/[^0-9]/g, '').slice(-4).padStart(4, '0')}`}
                  </div>
                  <div style={{ fontSize: '11px', color: '#4B5563' }}>
                    Date: {new Date(invoiceOrder.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                  <div style={{ fontSize: '11px', color: '#4B5563' }}>
                    Order No: {invoiceOrder.orderNumber}
                  </div>
                  <div style={{ fontSize: '11px', color: '#4B5563' }}>
                    Place of Supply: Rajasthan (State Code: 08)
                  </div>
                </div>
              </div>

              {/* Bill To & Ship To Details */}
              <div
                className="grid-responsive-2col"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '24px',
                  backgroundColor: '#F9FAFB',
                  padding: '16px',
                  borderRadius: '8px',
                  marginBottom: '24px',
                  border: '1px solid #E5E7EB',
                }}
              >
                {(() => {
                  const addr = parseShippingAddress(invoiceOrder.shippingAddress);
                  const clientName = addr.fullName || invoiceOrder.user?.name || 'Valued Client';
                  const clientPhone = addr.phone || invoiceOrder.user?.phone || '—';
                  return (
                    <>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#173F35', textTransform: 'uppercase', marginBottom: '4px' }}>
                          Billed To:
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
                          {clientName}
                        </div>
                        <div style={{ fontSize: '12px', color: '#4B5563', lineHeight: 1.5 }}>
                          {invoiceOrder.user?.email || '—'}<br />
                          Phone: <strong>{clientPhone}</strong>
                        </div>
                        {invoiceOrder.user?.customerProfile?.companyName && (
                          <div style={{ fontSize: '11px', color: '#111827', marginTop: '4px' }}>
                            <strong>Entity:</strong> {invoiceOrder.user.customerProfile.companyName}<br />
                            <strong>GSTIN:</strong> {invoiceOrder.user.customerProfile.gstNumber || 'Unregistered'}
                          </div>
                        )}
                      </div>

                      <div>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#173F35', textTransform: 'uppercase', marginBottom: '4px' }}>
                          {addr.isStorePickup ? 'Collection / Pickup Point:' : 'Delivered To / Destination:'}
                        </div>
                        <div style={{ fontSize: '12px', color: '#4B5563', lineHeight: 1.5 }}>
                          <div style={{ fontWeight: 600, color: '#111827' }}>{clientName}</div>
                          <div>{addr.formattedText}</div>
                          {addr.phone && <div>Contact: <strong>{addr.phone}</strong></div>}
                          {addr.deliveryNotes && (
                            <div
                              style={{
                                marginTop: '6px',
                                display: 'inline-block',
                                backgroundColor: '#FEF3C7',
                                border: '1px solid #F59E0B',
                                borderRadius: '4px',
                                padding: '3px 8px',
                                fontSize: '11px',
                                fontWeight: 700,
                                color: '#92400E',
                              }}
                            >
                              <i className="fa-solid fa-store" style={{ marginRight: '4px' }}></i>
                              {addr.deliveryNotes}
                            </div>
                          )}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '6px' }}>
                          Payment Mode: <strong>{invoiceOrder.paymentMethod}</strong> (Status: <strong>{invoiceOrder.paymentStatus}</strong>)
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Line Items Table */}
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  marginBottom: '24px',
                  fontSize: '12px',
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: '#173F35', color: '#FFFFFF' }}>
                    <th style={{ padding: '8px 10px', textAlign: 'left' }}>#</th>
                    <th style={{ padding: '8px 10px', textAlign: 'left' }}>Description of Goods</th>
                    <th style={{ padding: '8px 10px', textAlign: 'center' }}>HSN</th>
                    <th style={{ padding: '8px 10px', textAlign: 'center' }}>Qty</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right' }}>Rate (₹)</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right' }}>Taxable Value</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right' }}>GST Rate</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right' }}>Total (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {(invoiceOrder.items || []).map((it: any, idx: number) => (
                    <tr
                      key={it.id || idx}
                      style={{
                        borderBottom: '1px solid #E5E7EB',
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F9FAFB',
                      }}
                    >
                      <td style={{ padding: '10px' }}>{idx + 1}</td>
                      <td style={{ padding: '10px', fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img
                            src={getItemImageUrl(it)}
                            alt={it.title}
                            className="invoice-thumb-img"
                            style={{
                              width: '38px',
                              height: '38px',
                              objectFit: 'cover',
                              borderRadius: '4px',
                              border: '1px solid #E5E7EB',
                              flexShrink: 0,
                            }}
                          />
                          <div>
                            <div>{it.title}</div>
                            <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 400 }}>
                              {it.product?.woodType || 'Solid Saagwood'} • {it.sku}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '10px', textAlign: 'center' }}>9403</td>
                      <td style={{ padding: '10px', textAlign: 'center', fontWeight: 700 }}>
                        {it.quantity}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>
                        ₹{it.unitPrice?.toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>
                        ₹{it.totalPrice?.toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>18%</td>
                      <td style={{ padding: '10px', textAlign: 'right', fontWeight: 700 }}>
                        ₹{it.totalPrice?.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Tax Summary & Totals */}
              <div
                className="invoice-tax-summary"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '2px solid #E5E7EB',
                  paddingTop: '16px',
                }}
              >
                <div style={{ width: '55%', fontSize: '11px', color: '#4B5563' }}>
                  <div style={{ fontWeight: 700, color: '#173F35', marginBottom: '4px' }}>
                    Warranty & Terms of Sale:
                  </div>
                  <div>• Authentic solid aged timber inspected under kiln moisture testing.</div>
                  <div>• Includes 5-Year Comprehensive Artisan Warranty covering structural integrity.</div>
                  <div>• White-glove assembly and delivery covered under Home Decor Furniture Support.</div>
                </div>

                <div style={{ width: '40%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '12px' }}>
                    <span style={{ color: '#4B5563' }}>Subtotal:</span>
                    <span style={{ fontWeight: 600 }}>₹{invoiceOrder.subtotal?.toLocaleString('en-IN')}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '12px' }}>
                    <span style={{ color: '#4B5563' }}>CGST (9%):</span>
                    <span>₹{((invoiceOrder.taxAmount || invoiceOrder.subtotal * 0.18) / 2).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '12px' }}>
                    <span style={{ color: '#4B5563' }}>SGST (9%):</span>
                    <span>₹{((invoiceOrder.taxAmount || invoiceOrder.subtotal * 0.18) / 2).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: '2px solid #173F35',
                      marginTop: '8px',
                      paddingTop: '8px',
                      fontSize: '15px',
                      fontWeight: 800,
                      color: '#173F35',
                    }}
                  >
                    <span>Grand Total:</span>
                    <span>₹{invoiceOrder.totalAmount?.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Authorized Signatory */}
              <div
                className="invoice-signatory-row"
                style={{
                  marginTop: '36px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                }}
              >
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  Electronic Computer Generated Tax Invoice.
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: '120px',
                      borderBottom: '1px solid #111827',
                      marginBottom: '4px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#173F35',
                    }}
                  >
                    Home Decor Furniture
                  </div>
                  <div style={{ fontSize: '10px', color: '#4B5563', fontWeight: 600 }}>
                    Authorized Signatory
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
