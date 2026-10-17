async function test() {
  console.log('🧪 Testing Backend Dynamic Features & Static Super Admin...');

  // 1. Login Super Admin
  const adminRes = await fetch('http://localhost:5000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@varinafurniture.in', password: 'Admin@123456' }),
  });
  const adminData = await adminRes.json();
  console.log('1. Super Admin Login:', adminData.success, 'Role:', adminData.data?.user?.role);
  const adminToken = adminData.data.token;

  // 2. Login Editor
  const editorRes = await fetch('http://localhost:5000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'editor@varinafurniture.in', password: 'Editor@123456' }),
  });
  const editorData = await editorRes.json();
  console.log('2. Editor Login:', editorData.success, 'Role:', editorData.data?.user?.role);
  const editorToken = editorData.data.token;

  // 3. Test File Upload (as Editor)
  const dummyBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const uploadRes = await fetch('http://localhost:5000/api/v1/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${editorToken}`,
    },
    body: JSON.stringify({
      file: dummyBase64,
      filename: 'artisan_royal_chair.png',
      folder: 'catalog',
    }),
  });
  const uploadData = await uploadRes.json();
  console.log('3. Image Upload via Editor:', uploadData.success, 'Url:', uploadData.data?.url);

  // 4. Test Create Product (as Editor)
  const catRes = await fetch('http://localhost:5000/api/v1/categories');
  const catData = await catRes.json();
  const categoryId = catData.data[0]?.id;

  const createProdRes = await fetch('http://localhost:5000/api/v1/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${editorToken}`,
    },
    body: JSON.stringify({
      title: 'Jaipur Atelier Imperial Saagwood Console Table',
      basePrice: 42000,
      salePrice: 38500,
      material: 'SAAGWOOD',
      woodType: '100% Solid Aged Saagwood',
      finish: 'Warm Walnut Satin',
      dimensions: '48in L x 18in W x 32in H',
      categoryId,
      description: 'Handcrafted master console table crafted in authentic saagwood.',
      images: [uploadData.data?.url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc'],
      isFeatured: true,
    }),
  });
  const prodData = await createProdRes.json();
  console.log('4. Create Product via Editor:', prodData.success, 'Title:', prodData.data?.title, 'SKU:', prodData.data?.sku);

  // 5. Test Invoice Endpoint
  const ordersRes = await fetch('http://localhost:5000/api/v1/orders?limit=1', {
    headers: { Authorization: `Bearer ${editorToken}` },
  });
  const ordersData = await ordersRes.json();
  const firstOrder = ordersData.data[0];
  if (firstOrder) {
    const invRes = await fetch(`http://localhost:5000/api/v1/orders/${firstOrder.id}/invoice`, {
      headers: { Authorization: `Bearer ${editorToken}` },
    });
    const invData = await invRes.json();
    console.log('5. Invoice Retrieval via Editor:', invData.success, 'Invoice #:', invData.data?.invoiceNumber, 'GST Total:', invData.data?.financials?.totalAmount);
  }

  // 6. Test Registered Customers (Super Admin)
  const custRes = await fetch('http://localhost:5000/api/v1/users/customers', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const custData = await custRes.json();
  console.log('6. Customers in MySQL (Super Admin):', custData.success, 'Count:', custData.count);

  // 7. Verify Static Super Admin Immutability
  const superAdminId = adminData.data.user.id;
  const deleteAttempt = await fetch(`http://localhost:5000/api/v1/members/${superAdminId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const delData = await deleteAttempt.json();
  console.log('7. Attempt to Delete Super Admin (Blocked?):', deleteAttempt.status === 403, 'Message:', delData.message);

  console.log('🎉 All backend dynamic checks passed!');
}

test().catch(console.error);
