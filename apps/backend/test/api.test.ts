async function runTests() {
  console.log('🧪 Starting Automated Backend API Integration Tests...');

  const baseUrl = process.env.TEST_URL || 'http://localhost:5000';

  let passed = 0;
  let failed = 0;

  async function test(name: string, fn: () => Promise<void>) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (e: any) {
      console.error(`  ❌ FAIL: ${name}`, e.message);
      failed++;
    }
  }

  // 1. Health check
  await test('Health check returns status healthy', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const data = await res.json();
    if (data.status !== 'healthy') throw new Error('Expected status healthy');
  });

  // 2. Public product listing
  await test('GET /api/v1/products returns seeded luxury products', async () => {
    const res = await fetch(`${baseUrl}/api/v1/products`);
    const data = await res.json();
    if (!data.success || data.data.length === 0) throw new Error('No products returned');
    if (!data.data[0].title || !data.data[0].basePrice) throw new Error('Product structure invalid');
  });

  // 3. Category listing
  await test('GET /api/v1/categories returns categories with product count', async () => {
    const res = await fetch(`${baseUrl}/api/v1/categories`);
    const data = await res.json();
    if (!data.success || data.data.length === 0) throw new Error('No categories returned');
  });

  // 4. Admin login
  let adminToken = '';
  await test('POST /api/v1/auth/login authenticates Super Admin', async () => {
    const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@varinafurniture.in', password: 'Admin@123456' }),
    });
    const data = await res.json();
    if (!data.success || !data.data.token) throw new Error(data.message || 'Login failed');
    adminToken = data.data.token;
    if (data.data.user.role !== 'SUPER_ADMIN') throw new Error('User role is not SUPER_ADMIN');
  });

  // 5. Member management RBAC
  await test('GET /api/v1/members retrieves internal staff under RBAC permission', async () => {
    const res = await fetch(`${baseUrl}/api/v1/members`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data)) throw new Error('Failed to retrieve members');
    if (!data.data.some((m: any) => m.email === 'admin@varinafurniture.in')) throw new Error('Admin missing from members list');
  });

  // 6. Coupon validation
  await test('POST /api/v1/coupons/validate verifies LUXURY10 voucher', async () => {
    const res = await fetch(`${baseUrl}/api/v1/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'LUXURY10', cartTotal: 50000 }),
    });
    const data = await res.json();
    if (!data.success || data.data.discountAmount !== 5000) {
      throw new Error(`Expected 5000 discount, got ${data.data?.discountAmount}`);
    }
  });

  // 7. Checkout and Order placement
  let placedOrderId = '';
  await test('POST /api/v1/checkout/place-order places and persists customer order', async () => {
    const productsRes = await fetch(`${baseUrl}/api/v1/products?limit=1`);
    const productsData = await productsRes.json();
    const product = productsData.data[0];

    const res = await fetch(`${baseUrl}/api/v1/checkout/place-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Kavita Rathore',
        customerEmail: 'kavita@example.com',
        customerPhone: '+91 99887 76655',
        shippingAddress: {
          fullName: 'Kavita Rathore',
          phone: '+91 99887 76655',
          street: '42, C-Scheme Heritage Enclave',
          city: 'Jaipur',
          state: 'Rajasthan',
          postalCode: '302001',
        },
        paymentMethod: 'TEST_PAY',
        items: [{ productId: product.id, quantity: 1 }],
      }),
    });
    const data = await res.json();
    if (!data.success || !data.data.orderNumber) throw new Error(data.message || 'Order creation failed');
    placedOrderId = data.data.id;
    if (data.data.paymentStatus !== 'PAID') throw new Error('Order not marked paid in test mode');
  });

  // 8. Custom quotation workflow
  await test('POST /api/v1/quotations submits bespoke furniture commission inquiry', async () => {
    const res = await fetch(`${baseUrl}/api/v1/quotations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Maharaja Digvijay Singh',
        customerEmail: 'digvijay@example.com',
        customerPhone: '+91 91234 56789',
        roomType: 'Durbar Banquet Hall',
        woodType: 'SAAGWOOD',
        dimensions: '14ft Length x 4ft Width, Carved Royal Lion Pedestals',
        notes: 'Hand-carved solid Saagwood royal banquet table with antique brass hardware.',
      }),
    });
    const data = await res.json();
    if (!data.success || !data.data.quoteNumber) throw new Error('Quotation submission failed');
  });

  // 9. Dashboard reporting
  await test('GET /api/v1/reports/dashboard returns verified metrics for Admin', async () => {
    const res = await fetch(`${baseUrl}/api/v1/reports/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await res.json();
    if (!data.success || !data.data.metrics) throw new Error('Dashboard stats missing');
    if (typeof data.data.metrics.totalOrders !== 'number') throw new Error('Invalid metrics');
  });

  // 10. Order Status Transition
  await test('PATCH /api/v1/orders/:id/status transitions order through fulfillment lifecycle', async () => {
    if (!placedOrderId) throw new Error('No order id from previous test');
    const res = await fetch(`${baseUrl}/api/v1/orders/${placedOrderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        status: 'PROCESSING',
        notes: 'Assigned to Master Artisan Jaipur workshop for fine carving and polishing',
      }),
    });
    const data = await res.json();
    if (!data.success || data.data.status !== 'PROCESSING') {
      throw new Error(`Expected status PROCESSING, got ${data.data?.status}`);
    }
  });

  console.log(`\n🎉 Results: ${passed} Passed, ${failed} Failed`);
  if (failed > 0) process.exit(1);
}

runTests().catch((e) => {
  console.error('Test runner failure:', e);
  process.exit(1);
});
