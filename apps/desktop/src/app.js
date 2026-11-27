// Varina Furniture Desktop Client
(function () {
  'use strict';

  // Config: Defaults to live cloud backend connected to https://varina-admin.vercel.app/
  const DEFAULT_API_BASE = 'https://varina-api.onrender.com/api/v1';
  const LOCAL_API_BASE = 'http://localhost:5000/api/v1';
  let API_BASE = localStorage.getItem('varina_desktop_api_base') || DEFAULT_API_BASE;

  // State
  let allProducts = [];
  let filteredProducts = [];
  let activeCategory = 'all';
  let cart = [];
  let currentUser = null;
  let authMode = 'login'; // 'login' or 'register'

  // DOM Elements
  const productsGrid = document.getElementById('productsGrid');
  const searchInput = document.getElementById('searchInput');
  const categoryNav = document.getElementById('categoryNav');
  const activeCategoryTitle = document.getElementById('activeCategoryTitle');
  const productCountLabel = document.getElementById('productCountLabel');
  const cartBadge = document.getElementById('cartBadge');
  const statusPill = document.getElementById('statusPill');
  const statusLabel = document.getElementById('statusLabel');
  const apiEndpointLabel = document.getElementById('apiEndpointLabel');
  const accountLabel = document.getElementById('accountLabel');

  // Modals & Drawers
  const cartDrawerOverlay = document.getElementById('cartDrawerOverlay');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const cartSubtotalAmount = document.getElementById('cartSubtotalAmount');
  const checkoutModal = document.getElementById('checkoutModal');
  const customQuoteModal = document.getElementById('customQuoteModal');
  const authModal = document.getElementById('authModal');
  const ordersModal = document.getElementById('ordersModal');
  const productDetailModal = document.getElementById('productDetailModal');

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    setupTitlebarControls();
    loadStoredSession();
    loadStoredCart();
    updateApiStatusDisplay();
    fetchCatalog();
    setupEventListeners();
  });

  // --- Electron Titlebar Controls ---
  function setupTitlebarControls() {
    const btnMin = document.getElementById('btnMinimize');
    const btnMax = document.getElementById('btnMaximize');
    const btnClose = document.getElementById('btnClose');

    if (window.electronDesktop) {
      if (btnMin) btnMin.addEventListener('click', () => window.electronDesktop.minimizeWindow());
      if (btnMax) btnMax.addEventListener('click', () => window.electronDesktop.maximizeWindow());
      if (btnClose) btnClose.addEventListener('click', () => window.electronDesktop.closeWindow());
    } else {
      // In browser testing
      if (btnMin) btnMin.style.display = 'none';
      if (btnMax) btnMax.style.display = 'none';
      if (btnClose) btnClose.style.display = 'none';
    }
  }

  // --- Session & Cart Storage ---
  function loadStoredSession() {
    try {
      const userStr = localStorage.getItem('varina_user');
      const token = localStorage.getItem('varina_token');
      if (userStr && token) {
        currentUser = JSON.parse(userStr);
        if (accountLabel) accountLabel.textContent = currentUser.name.split(' ')[0] || 'Account';
      }
    } catch (e) {
      console.warn('Session load error', e);
    }
  }

  function loadStoredCart() {
    try {
      const cartStr = localStorage.getItem('varina_cart');
      if (cartStr) {
        cart = JSON.parse(cartStr);
      }
    } catch (e) {
      cart = [];
    }
    updateCartBadge();
  }

  function saveCart() {
    localStorage.setItem('varina_cart', JSON.stringify(cart));
    updateCartBadge();
  }

  function updateCartBadge() {
    const totalCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    if (cartBadge) cartBadge.textContent = totalCount.toString();
  }

  // --- API Base & Health Status ---
  function updateApiStatusDisplay() {
    const isCloud = API_BASE.includes('onrender.com');
    if (apiEndpointLabel) apiEndpointLabel.textContent = API_BASE;
    if (statusLabel) {
      statusLabel.textContent = isCloud ? 'Cloud Backend: Online' : 'Local Backend: Active';
    }
    if (statusPill) {
      statusPill.className = 'status-pill online';
    }
  }

  async function checkBackendHealth() {
    try {
      const res = await fetch(`${API_BASE}/cms/banners`, { cache: 'no-store' });
      if (res.ok) {
        showToast('Connected to Backend API (' + (API_BASE.includes('render') ? 'Cloud' : 'Local') + ')', 'success');
        if (statusPill) statusPill.className = 'status-pill online';
      } else {
        throw new Error('HTTP ' + res.status);
      }
    } catch (err) {
      if (statusPill) statusPill.className = 'status-pill offline';
      if (statusLabel) statusLabel.textContent = 'Backend Offline';
      showToast('Could not reach backend: ' + err.message, 'error');
    }
  }

  function toggleApiEndpoint() {
    const isCloud = API_BASE.includes('onrender.com');
    API_BASE = isCloud ? LOCAL_API_BASE : DEFAULT_API_BASE;
    localStorage.setItem('varina_desktop_api_base', API_BASE);
    updateApiStatusDisplay();
    showToast(`Switched API endpoint to: ${API_BASE}`, 'success');
    fetchCatalog();
  }

  // --- Image Normalization ---
  function normalizeImageUrl(url) {
    if (!url || typeof url !== 'string' || !url.trim()) {
      return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';
    }
    const clean = url.trim();
    const host = API_BASE.replace('/api/v1', '');
    if (clean.startsWith('http://localhost:5000')) {
      return clean.replace('http://localhost:5000', host);
    }
    if (clean.startsWith('/')) {
      return `${host}${clean}`;
    }
    return clean;
  }

  // --- Catalog Data Fetching ---
  async function fetchCatalog() {
    if (productCountLabel) productCountLabel.textContent = '(Loading catalog...)';
    productsGrid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 60px 20px; text-align: center; color: #8C827A;">
        <i class="fa-solid fa-spinner fa-spin" style="font-size: 28px; color: var(--primary); margin-bottom: 12px;"></i>
        <p style="font-size: 14px; font-weight: 600;">Fetching heirloom furniture collection from workshop API...</p>
      </div>
    `;

    try {
      const res = await fetch(`${API_BASE}/products?limit=100`, { cache: 'no-store' });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        allProducts = json.data;
      } else if (Array.isArray(json)) {
        allProducts = json;
      } else {
        allProducts = [];
      }
      filterAndRenderProducts();
    } catch (err) {
      console.error('Fetch error:', err);
      productsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 40px; text-align: center; background: #FFF; border-radius: 12px; border: 1px dashed var(--error);">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 32px; color: var(--error); margin-bottom: 12px;"></i>
          <h4 style="font-size: 16px; margin-bottom: 6px;">Unable to Connect to Backend</h4>
          <p style="font-size: 13px; color: #6B7280; max-width: 480px; margin: 0 auto 16px;">
            Target Endpoint: <code>${API_BASE}</code><br>
            Error: ${err.message}. Please check your connection or switch to the Cloud Backend.
          </p>
          <div style="display: flex; gap: 12px; justify-content: center;">
            <button class="action-btn action-btn-primary" onclick="window.varinaDesktop.retryCatalog()">
              <i class="fa-solid fa-rotate-right"></i> Retry Connection
            </button>
            <button class="action-btn action-btn-outline" onclick="window.varinaDesktop.toggleEndpoint()">
              <i class="fa-solid fa-network-wired"></i> Switch Endpoint
            </button>
          </div>
        </div>
      `;
      if (productCountLabel) productCountLabel.textContent = '(Offline)';
    }
  }

  function filterAndRenderProducts() {
    const query = (searchInput.value || '').trim().toLowerCase();

    filteredProducts = allProducts.filter((product) => {
      // Category Match
      let catMatch = true;
      if (activeCategory !== 'all') {
        const pCat = (product.category?.slug || product.category?.name || product.categoryId || '').toLowerCase();
        catMatch = pCat.includes(activeCategory.replace(/-/g, ' ')) || pCat.includes(activeCategory);
      }

      // Search Query Match
      let searchMatch = true;
      if (query) {
        const name = (product.name || '').toLowerCase();
        const desc = (product.description || '').toLowerCase();
        const wood = (product.woodType || '').toLowerCase();
        searchMatch = name.includes(query) || desc.includes(query) || wood.includes(query);
      }

      return catMatch && searchMatch;
    });

    renderProductGrid(filteredProducts);
  }

  function renderProductGrid(items) {
    if (productCountLabel) {
      productCountLabel.textContent = `(${items.length} designs available)`;
    }

    if (items.length === 0) {
      productsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 60px 20px; text-align: center; color: #8C827A;">
          <i class="fa-solid fa-couch" style="font-size: 32px; color: #D1C7BD; margin-bottom: 12px;"></i>
          <h4 style="font-size: 16px; color: var(--text-main); margin-bottom: 6px;">No Matching Furniture Designs Found</h4>
          <p style="font-size: 13px;">Try adjusting your category filter or keyword search, or request a custom quotation.</p>
        </div>
      `;
      return;
    }

    productsGrid.innerHTML = items
      .map((p) => {
        const imgUrl = normalizeImageUrl(p.images?.[0] || p.image);
        const priceFormatted = Number(p.price || 0).toLocaleString('en-IN');
        const woodLabel = p.woodType || 'Solid Saagwood';

        return `
          <div class="product-card" data-id="${p.id}">
            <div class="product-thumb-wrap" onclick="window.varinaDesktop.openProductDetail('${p.id}')">
              <span class="badge-wood">${woodLabel}</span>
              <img src="${imgUrl}" alt="${p.name}" class="product-thumb" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'">
            </div>
            <div class="product-info">
              <div class="product-category">${p.category?.name || 'Artisanal Collection'}</div>
              <h3 class="product-name" onclick="window.varinaDesktop.openProductDetail('${p.id}')">${p.name}</h3>
              <p class="product-desc">${p.description || 'Authentic handcrafted solid wood furniture engineered in Rajkot.'}</p>
              <div class="product-footer">
                <div class="product-price">₹${priceFormatted}</div>
                <button class="btn-add-cart" onclick="window.varinaDesktop.addToCart('${p.id}')">
                  <i class="fa-solid fa-plus"></i> Add to Bag
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // --- Product Detail Modal ---
  function openProductDetail(productId) {
    const product = allProducts.find((p) => p.id === productId);
    if (!product) return;

    const modalTitle = document.getElementById('modalProductTitle');
    const modalBody = document.getElementById('modalProductBody');
    const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : [product.image];
    const mainImg = normalizeImageUrl(images[0]);
    const priceFormatted = Number(product.price || 0).toLocaleString('en-IN');

    modalTitle.innerHTML = `<i class="fa-solid fa-couch" style="color: var(--accent-gold);"></i> ${product.name}`;

    modalBody.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
        <div>
          <div style="border-radius: 12px; overflow: hidden; background: #EDE8E1; height: 280px; margin-bottom: 12px; border: 1px solid var(--border-subtle);">
            <img id="detailMainImg" src="${mainImg}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          ${
            images.length > 1
              ? `
            <div style="display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px;">
              ${images
                .map(
                  (img) => `
                <img src="${normalizeImageUrl(img)}" style="width: 58px; height: 58px; object-fit: cover; border-radius: 6px; cursor: pointer; border: 2px solid transparent;" 
                     onclick="document.getElementById('detailMainImg').src='${normalizeImageUrl(img)}'"
                     onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='transparent'">
              `
                )
                .join('')}
            </div>
          `
              : ''
          }
        </div>

        <div style="display: flex; flex-direction: column;">
          <div style="font-size: 12px; color: var(--primary); font-weight: 700; text-transform: uppercase; margin-bottom: 4px;">
            ${product.category?.name || 'Varina Collection'}
          </div>
          <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 8px;">${product.name}</h2>
          <div style="font-size: 22px; font-weight: 800; color: var(--primary); margin-bottom: 14px;">
            ₹${priceFormatted}
          </div>

          <p style="font-size: 13px; color: #4B5563; line-height: 1.6; margin-bottom: 16px;">
            ${product.description || 'Artisanal furniture piece crafted from seasoned hardwood in Rajkot.'}
          </p>

          <div style="background: #FAF8F5; border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px; font-size: 12px; display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px;">
            <div><strong>Wood Species:</strong> ${product.woodType || 'Solid Seasoned Saagwood'}</div>
            <div><strong>Finish:</strong> ${product.finish || 'Hand-buffed Matte Lacquer'}</div>
            <div><strong>Fulfillment:</strong> <span style="color: var(--primary); font-weight: 700;">Workshop Store Pickup in Rajkot</span></div>
            <div><strong>Authenticity:</strong> Certified 100% Solid Timber (Since 1977)</div>
          </div>

          <div style="margin-top: auto; display: flex; gap: 12px;">
            <button class="action-btn action-btn-primary" style="flex: 1; justify-content: center; padding: 12px;" onclick="window.varinaDesktop.addToCart('${product.id}'); window.varinaDesktop.closeProductDetail();">
              <i class="fa-solid fa-bag-shopping"></i> Add to Bag
            </button>
          </div>
        </div>
      </div>
    `;

    productDetailModal.classList.add('open');
  }

  function closeProductDetail() {
    productDetailModal.classList.remove('open');
  }

  // --- Cart Operations ---
  function addToCart(productId) {
    const product = allProducts.find((p) => p.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.quantity = (existing.quantity || 1) + 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price || 0),
        image: normalizeImageUrl(product.images?.[0] || product.image),
        woodType: product.woodType || 'Solid Saagwood',
        quantity: 1,
      });
    }

    saveCart();
    showToast(`Added "${product.name}" to Bag`, 'success');
  }

  function updateQuantity(productId, delta) {
    const item = cart.find((it) => it.id === productId);
    if (!item) return;

    item.quantity = (item.quantity || 1) + delta;
    if (item.quantity <= 0) {
      cart = cart.filter((it) => it.id !== productId);
    }
    saveCart();
    renderCartDrawer();
  }

  function removeFromCart(productId) {
    cart = cart.filter((it) => it.id !== productId);
    saveCart();
    renderCartDrawer();
    showToast('Item removed from bag');
  }

  function openCartDrawer() {
    renderCartDrawer();
    cartDrawerOverlay.classList.add('open');
  }

  function closeCartDrawer() {
    cartDrawerOverlay.classList.remove('open');
  }

  function renderCartDrawer() {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div style="text-align: center; padding: 50px 20px; color: #8C827A;">
          <i class="fa-solid fa-bag-shopping" style="font-size: 36px; color: #D5CCC0; margin-bottom: 12px;"></i>
          <h4 style="font-size: 15px; color: var(--text-main); margin-bottom: 4px;">Your Shopping Bag is Empty</h4>
          <p style="font-size: 12px;">Browse our master dining and living collections to add items.</p>
        </div>
      `;
      cartSubtotalAmount.textContent = '₹0';
      return;
    }

    let subtotal = 0;
    cartItemsContainer.innerHTML = cart
      .map((item) => {
        const itemTotal = (item.price || 0) * (item.quantity || 1);
        subtotal += itemTotal;
        return `
          <div class="cart-item-card">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
              <div class="cart-item-title">${item.name}</div>
              <div style="font-size: 11px; color: #8C827A; margin-bottom: 4px;">${item.woodType}</div>
              <div class="cart-item-price">₹${itemTotal.toLocaleString('en-IN')}</div>
              <div class="cart-item-qty">
                <button class="qty-btn" onclick="window.varinaDesktop.updateQuantity('${item.id}', -1)">-</button>
                <span style="font-size: 13px; font-weight: 700; width: 20px; text-align: center;">${item.quantity}</span>
                <button class="qty-btn" onclick="window.varinaDesktop.updateQuantity('${item.id}', 1)">+</button>
              </div>
            </div>
            <button class="cart-item-remove" onclick="window.varinaDesktop.removeFromCart('${item.id}')" title="Remove">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        `;
      })
      .join('');

    cartSubtotalAmount.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
  }

  // --- Checkout / COD Order Submission ---
  function openCheckout() {
    if (cart.length === 0) {
      showToast('Your shopping bag is empty', 'error');
      return;
    }
    closeCartDrawer();

    const subtotal = cart.reduce((sum, it) => sum + (it.price || 0) * (it.quantity || 1), 0);
    document.getElementById('checkoutTotalPayable').textContent = `₹${subtotal.toLocaleString('en-IN')}`;

    // Autofill user details if logged in
    if (currentUser) {
      document.getElementById('orderName').value = currentUser.name || '';
      document.getElementById('orderEmail').value = currentUser.email || '';
      document.getElementById('orderPhone').value = currentUser.phone || '';
      if (currentUser.companyName) document.getElementById('orderCompany').value = currentUser.companyName;
    }

    checkoutModal.classList.add('open');
  }

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btnPlaceOrder');
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Submitting Order...`;

    const payload = {
      customerName: document.getElementById('orderName').value.trim(),
      customerEmail: document.getElementById('orderEmail').value.trim(),
      customerPhone: document.getElementById('orderPhone').value.trim(),
      companyName: document.getElementById('orderCompany').value.trim() || undefined,
      street: document.getElementById('orderAddress').value.trim(),
      city: document.getElementById('orderCity').value.trim(),
      state: document.getElementById('orderState').value.trim(),
      paymentMethod: 'CASH_ON_DELIVERY',
      items: cart.map((it) => ({
        productId: it.id,
        quantity: it.quantity,
        price: it.price,
      })),
    };

    try {
      const headers = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('varina_token');
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Failed to submit order');
      }

      const orderNumber = data.data?.orderNumber || `VAR-ORD-${Date.now().toString().slice(-4)}`;

      // Clear cart
      cart = [];
      saveCart();
      checkoutModal.classList.remove('open');

      showToast(`Order Confirmed! Ref: #${orderNumber}`, 'success');
      alert(
        `🎉 Workshop Store Pickup Order Confirmed!\n\nOrder Number: ${orderNumber}\nPayment Method: Cash on Delivery / Store Pickup Payment\n\nYour order is now live and synchronized on the Admin Dashboard at https://varina-admin.vercel.app/!`
      );
    } catch (err) {
      showToast('Order failed: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i class="fa-solid fa-check"></i> <span>Confirm & Place Order</span>`;
    }
  }

  // --- Custom Bespoke Quotation Submission ---
  function openCustomQuoteModal() {
    if (currentUser) {
      document.getElementById('quoteName').value = currentUser.name || '';
      document.getElementById('quoteEmail').value = currentUser.email || '';
      document.getElementById('quotePhone').value = currentUser.phone || '';
    }
    customQuoteModal.classList.add('open');
  }

  async function handleQuoteSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSubmitQuote');
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Submitting...`;

    const payload = {
      customerName: document.getElementById('quoteName').value.trim(),
      customerEmail: document.getElementById('quoteEmail').value.trim(),
      customerPhone: document.getElementById('quotePhone').value.trim(),
      roomType: document.getElementById('quoteRoom').value,
      woodType: document.getElementById('quoteWood').value,
      dimensions: document.getElementById('quoteDimensions').value.trim(),
      finish: document.getElementById('quoteFinish').value.trim() || undefined,
      notes: document.getElementById('quoteNotes').value.trim() || undefined,
    };

    try {
      const res = await fetch(`${API_BASE}/quotations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Quotation submission failed');
      }

      const quoteNumber = data.data?.quoteNumber || `QUOTE-2026-${Date.now().toString().slice(-4)}`;
      customQuoteModal.classList.remove('open');
      document.getElementById('quoteForm').reset();

      showToast(`Quotation Received! Ref: #${quoteNumber}`, 'success');
      alert(
        `✍️ Custom Furniture Quotation Submitted Successfully!\n\nQuotation Reference: ${quoteNumber}\n\nYour bespoke request has been sent to the Varina Furniture workshop atelier and is now visible on the Admin Dashboard at https://varina-admin.vercel.app/!`
      );
    } catch (err) {
      showToast('Submission error: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> <span>Submit Quotation Inquiry</span>`;
    }
  }

  // --- Authentication Modal ---
  function openAuthModal() {
    if (currentUser) {
      document.getElementById('authProfileView').style.display = 'block';
      document.getElementById('authFormView').style.display = 'none';
      document.getElementById('profileName').textContent = currentUser.name;
      document.getElementById('profileEmail').textContent = currentUser.email;
    } else {
      document.getElementById('authProfileView').style.display = 'none';
      document.getElementById('authFormView').style.display = 'block';
      setAuthMode('login');
    }
    authModal.classList.add('open');
  }

  function setAuthMode(mode) {
    authMode = mode;
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const regNameGroup = document.getElementById('regNameGroup');
    const regPhoneGroup = document.getElementById('regPhoneGroup');
    const btnSubmitAuth = document.getElementById('btnSubmitAuth');

    if (mode === 'login') {
      tabLogin.classList.add('active');
      tabLogin.style.borderBottom = '2px solid var(--primary)';
      tabLogin.style.color = 'var(--primary)';
      tabRegister.classList.remove('active');
      tabRegister.style.borderBottom = 'none';
      tabRegister.style.color = '#6B7280';
      regNameGroup.style.display = 'none';
      regPhoneGroup.style.display = 'none';
      btnSubmitAuth.innerHTML = `<span>Sign In</span>`;
    } else {
      tabRegister.classList.add('active');
      tabRegister.style.borderBottom = '2px solid var(--primary)';
      tabRegister.style.color = 'var(--primary)';
      tabLogin.classList.remove('active');
      tabLogin.style.borderBottom = 'none';
      tabLogin.style.color = '#6B7280';
      regNameGroup.style.display = 'block';
      regPhoneGroup.style.display = 'block';
      btnSubmitAuth.innerHTML = `<span>Create Client Account</span>`;
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value;
    const btn = document.getElementById('btnSubmitAuth');
    btn.disabled = true;

    try {
      if (authMode === 'login') {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok || data.success === false) {
          throw new Error(data.message || 'Login failed');
        }

        currentUser = data.data.user;
        localStorage.setItem('varina_token', data.data.token);
        localStorage.setItem('varina_user', JSON.stringify(currentUser));
        accountLabel.textContent = currentUser.name.split(' ')[0];
        showToast(`Welcome back, ${currentUser.name}!`, 'success');
        authModal.classList.remove('open');
      } else {
        const name = document.getElementById('authName').value.trim();
        const phone = document.getElementById('authPhone').value.trim();
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone }),
        });
        const data = await res.json();
        if (!res.ok || data.success === false) {
          throw new Error(data.message || 'Registration failed');
        }

        currentUser = data.data.user;
        localStorage.setItem('varina_token', data.data.token);
        localStorage.setItem('varina_user', JSON.stringify(currentUser));
        accountLabel.textContent = currentUser.name.split(' ')[0];
        showToast(`Account created for ${currentUser.name}! Synchronized with Admin.`, 'success');
        authModal.classList.remove('open');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  }

  function handleLogout() {
    currentUser = null;
    localStorage.removeItem('varina_token');
    localStorage.removeItem('varina_user');
    accountLabel.textContent = 'Sign In';
    authModal.classList.remove('open');
    showToast('Signed out successfully');
  }

  // --- Order History Modal ---
  async function openOrdersModal() {
    const ordersBody = document.getElementById('ordersModalBody');
    ordersModal.classList.add('open');

    ordersBody.innerHTML = `
      <div style="text-align: center; padding: 40px; color: #8C827A;">
        <i class="fa-solid fa-spinner fa-spin" style="font-size: 24px; color: var(--primary); margin-bottom: 10px;"></i>
        <p style="font-size: 13px;">Fetching orders from workshop backend...</p>
      </div>
    `;

    try {
      const token = localStorage.getItem('varina_token');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/orders`, { headers });
      const data = await res.json();

      let orders = [];
      if (data.success && Array.isArray(data.data)) {
        orders = data.data;
      } else if (Array.isArray(data)) {
        orders = data;
      }

      if (orders.length === 0) {
        ordersBody.innerHTML = `
          <div style="text-align: center; padding: 40px; color: #8C827A;">
            <i class="fa-solid fa-clock-rotate-left" style="font-size: 32px; color: #D5CCC0; margin-bottom: 10px;"></i>
            <h4 style="font-size: 15px; color: var(--text-main); margin-bottom: 4px;">No Orders Recorded Yet</h4>
            <p style="font-size: 12px;">Place an order from your bag to see real-time updates.</p>
          </div>
        `;
        return;
      }

      ordersBody.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          ${orders
            .slice(0, 10)
            .map(
              (o) => `
            <div style="border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px; background: #FAF8F5;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-weight: 700; font-size: 14px;">Order #${o.orderNumber || o.id.slice(0, 8)}</span>
                <span style="background: rgba(36, 122, 80, 0.15); color: #247A50; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 4px;">
                  ${o.status || 'CONFIRMED'}
                </span>
              </div>
              <div style="font-size: 12px; color: #6B7280; margin-bottom: 6px;">
                Customer: ${o.customerName || 'Client'} • Payment: Cash on Delivery / Workshop Store Pickup
              </div>
              <div style="font-size: 13px; font-weight: 800; color: var(--primary);">
                Total: ₹${Number(o.total || o.totalAmount || 0).toLocaleString('en-IN')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    } catch (err) {
      ordersBody.innerHTML = `
        <div style="text-align: center; padding: 30px; color: var(--error);">
          <i class="fa-solid fa-circle-exclamation" style="font-size: 24px; margin-bottom: 8px;"></i>
          <p style="font-size: 13px;">Failed to fetch orders: ${err.message}</p>
        </div>
      `;
    }
  }

  // --- Toast Notification ---
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 250);
    }, 3500);
  }

  // --- Event Listeners Setup ---
  function setupEventListeners() {
    // Search
    let searchTimeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(filterAndRenderProducts, 200);
    });

    // Category Tabs
    categoryNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.cat-pill');
      if (!btn) return;

      document.querySelectorAll('.cat-pill').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');

      activeCategory = btn.dataset.category;
      activeCategoryTitle.textContent = btn.textContent;
      filterAndRenderProducts();
    });

    // Header buttons
    document.getElementById('btnLogoHome')?.addEventListener('click', () => {
      activeCategory = 'all';
      document.querySelectorAll('.cat-pill').forEach((p) => p.classList.remove('active'));
      document.querySelector('.cat-pill[data-category="all"]')?.classList.add('active');
      activeCategoryTitle.textContent = 'Master Collection';
      searchInput.value = '';
      filterAndRenderProducts();
    });

    document.getElementById('btnCart')?.addEventListener('click', openCartDrawer);
    document.getElementById('btnCloseCart')?.addEventListener('click', closeCartDrawer);
    document.getElementById('cartDrawerOverlay')?.addEventListener('click', (e) => {
      if (e.target === cartDrawerOverlay) closeCartDrawer();
    });

    document.getElementById('btnProceedCheckout')?.addEventListener('click', openCheckout);
    document.getElementById('btnCloseCheckout')?.addEventListener('click', () => checkoutModal.classList.remove('open'));
    document.getElementById('btnCancelCheckout')?.addEventListener('click', () => checkoutModal.classList.remove('open'));
    document.getElementById('checkoutForm')?.addEventListener('submit', handleCheckoutSubmit);

    document.getElementById('btnCustomQuote')?.addEventListener('click', openCustomQuoteModal);
    document.getElementById('btnCloseCustomQuote')?.addEventListener('click', () => customQuoteModal.classList.remove('open'));
    document.getElementById('btnCancelQuote')?.addEventListener('click', () => customQuoteModal.classList.remove('open'));
    document.getElementById('quoteForm')?.addEventListener('submit', handleQuoteSubmit);

    document.getElementById('btnAccount')?.addEventListener('click', openAuthModal);
    document.getElementById('btnCloseAuth')?.addEventListener('click', () => authModal.classList.remove('open'));
    document.getElementById('tabLogin')?.addEventListener('click', () => setAuthMode('login'));
    document.getElementById('tabRegister')?.addEventListener('click', () => setAuthMode('register'));
    document.getElementById('authForm')?.addEventListener('submit', handleAuthSubmit);
    document.getElementById('btnLogout')?.addEventListener('click', handleLogout);

    document.getElementById('btnOrderHistory')?.addEventListener('click', openOrdersModal);
    document.getElementById('btnCloseOrders')?.addEventListener('click', () => ordersModal.classList.remove('open'));

    document.getElementById('btnCloseProductDetail')?.addEventListener('click', closeProductDetail);
    productDetailModal.addEventListener('click', (e) => {
      if (e.target === productDetailModal) closeProductDetail();
    });

    // Status Pill click toggles or checks backend
    statusPill?.addEventListener('click', () => {
      if (confirm(`Active Backend: ${API_BASE}\n\nClick OK to test connection, or Cancel to toggle between Cloud and Local backend.`)) {
        checkBackendHealth();
      } else {
        toggleApiEndpoint();
      }
    });
  }

  // Expose methods for inline onclicks
  window.varinaDesktop = {
    addToCart,
    updateQuantity,
    removeFromCart,
    openProductDetail,
    closeProductDetail,
    retryCatalog: fetchCatalog,
    toggleEndpoint: toggleApiEndpoint,
  };
})();
