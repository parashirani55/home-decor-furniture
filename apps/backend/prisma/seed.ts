import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌿 Seeding Varina Furniture Database...');

  // 1. Roles
  const rolesData = [
    { name: 'SUPER_ADMIN', title: 'Super Admin', description: 'Complete system access, user management, and financial control' },
    { name: 'EDITOR', title: 'Content & Order Editor', description: 'Catalog products, image uploads, customer orders, custom quotes, invoices, and stock inventory' },
    { name: 'ADMIN', title: 'System Administrator', description: 'Administrative operations across all departments' },
    { name: 'STORE_MANAGER', title: 'Store Manager', description: 'Products, catalog, inventory, and order operations' },
    { name: 'SALES_EXECUTIVE', title: 'Sales Executive', description: 'Customer custom inquiries, quotations, and sales deals' },
    { name: 'INVENTORY_MANAGER', title: 'Inventory Manager', description: 'Warehouse stock, stock adjustments, and goods inward' },
    { name: 'FULFILLMENT_STAFF', title: 'Order Fulfillment Staff', description: 'Picking, packing, dispatch, and delivery updates' },
    { name: 'ACCOUNTANT', title: 'Accountant', description: 'Payments, invoices, refunds, and financial reports' },
    { name: 'MARKETING_MANAGER', title: 'Marketing Manager', description: 'Banners, coupons, discounts, and promotional campaigns' },
    { name: 'CUSTOMER_SUPPORT', title: 'Customer Support', description: 'Customer tickets, inquiries, and warranty service requests' },
    { name: 'DELIVERY_MANAGER', title: 'Delivery Manager', description: 'Delivery scheduling, vehicle tracking, and driver assignment' },
    { name: 'CUSTOMER', title: 'Customer', description: 'Storefront shopper and customer account access' },
  ];

  const roleMap: Record<string, string> = {};
  for (const r of rolesData) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { title: r.title, description: r.description },
      create: r,
    });
    roleMap[r.name] = role.id;
  }

  // 2. Permissions
  const permissionsList = [
    { name: 'products:view', module: 'products', action: 'view', description: 'View products and catalog' },
    { name: 'products:create', module: 'products', action: 'create', description: 'Create new products and variants' },
    { name: 'products:edit', module: 'products', action: 'edit', description: 'Edit existing products' },
    { name: 'products:delete', module: 'products', action: 'delete', description: 'Delete or archive products' },
    { name: 'categories:manage', module: 'categories', action: 'edit', description: 'Manage product categories' },
    { name: 'inventory:view', module: 'inventory', action: 'view', description: 'View inventory and stock' },
    { name: 'inventory:adjust', module: 'inventory', action: 'edit', description: 'Make stock adjustments and inward movements' },
    { name: 'orders:view', module: 'orders', action: 'view', description: 'View orders and order history' },
    { name: 'orders:edit', module: 'orders', action: 'edit', description: 'Update order status and fulfillment details' },
    { name: 'orders:refund', module: 'orders', action: 'refund', description: 'Issue refunds and process order cancellations' },
    { name: 'quotations:view', module: 'quotations', action: 'view', description: 'View custom furniture quote requests' },
    { name: 'quotations:manage', module: 'quotations', action: 'edit', description: 'Prepare quotes and update pricing' },
    { name: 'members:view', module: 'members', action: 'view', description: 'View internal members and employees' },
    { name: 'members:create', module: 'members', action: 'create', description: 'Create internal members and assign roles' },
    { name: 'members:edit', module: 'members', action: 'edit', description: 'Edit member details, roles and permissions' },
    { name: 'delivery:manage', module: 'delivery', action: 'edit', description: 'Manage delivery assignments and status' },
    { name: 'warranty:manage', module: 'warranty', action: 'edit', description: 'Manage warranty and repair tickets' },
    { name: 'coupons:manage', module: 'coupons', action: 'edit', description: 'Manage discount coupons' },
    { name: 'cms:manage', module: 'cms', action: 'edit', description: 'Manage banners, pages, and website content' },
    { name: 'reports:view', module: 'reports', action: 'view', description: 'View sales, financial, and analytics reports' },
    { name: 'settings:manage', module: 'settings', action: 'edit', description: 'Manage store settings and configurations' },
  ];

  const permMap: Record<string, string> = {};
  for (const p of permissionsList) {
    const perm = await prisma.permission.upsert({
      where: { name: p.name },
      update: { description: p.description },
      create: p,
    });
    permMap[p.name] = perm.id;
  }

  // Assign all permissions to SUPER_ADMIN and ADMIN
  for (const permId of Object.values(permMap)) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roleMap['SUPER_ADMIN'], permissionId: permId } },
      update: {},
      create: { roleId: roleMap['SUPER_ADMIN'], permissionId: permId },
    });
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roleMap['ADMIN'], permissionId: permId } },
      update: {},
      create: { roleId: roleMap['ADMIN'], permissionId: permId },
    });
  }

  // Store Manager permissions
  const storeMgrPerms = ['products:view', 'products:create', 'products:edit', 'categories:manage', 'inventory:view', 'orders:view', 'orders:edit', 'quotations:view', 'quotations:manage', 'reports:view'];
  for (const pName of storeMgrPerms) {
    if (permMap[pName]) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: roleMap['STORE_MANAGER'], permissionId: permMap[pName] } },
        update: {},
        create: { roleId: roleMap['STORE_MANAGER'], permissionId: permMap[pName] },
      });
    }
  }

  // Editor permissions (products, categories, orders, quotations, inventory, coupons)
  const editorPerms = [
    'products:view',
    'products:create',
    'products:edit',
    'products:delete',
    'categories:manage',
    'orders:view',
    'orders:edit',
    'quotations:view',
    'quotations:manage',
    'inventory:view',
    'inventory:adjust',
    'coupons:manage',
  ];
  for (const pName of editorPerms) {
    if (permMap[pName]) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: roleMap['EDITOR'], permissionId: permMap[pName] } },
        update: {},
        create: { roleId: roleMap['EDITOR'], permissionId: permMap[pName] },
      });
    }
  }

  // 3. System Users
  const passwordHash = await bcrypt.hash('Admin@123456', 10);
  const editorHash = await bcrypt.hash('Editor@123456', 10);
  const staffHash = await bcrypt.hash('Staff@123456', 10);
  const custHash = await bcrypt.hash('Customer@123456', 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@varinafurniture.in' },
    update: { passwordHash, status: 'ACTIVE' },
    create: {
      email: 'admin@varinafurniture.in',
      passwordHash,
      name: 'Varina Executive Admin',
      phone: '+91 98290 12345',
      roleId: roleMap['SUPER_ADMIN'],
      department: 'Executive Management',
      status: 'ACTIVE',
    },
  });

  await prisma.user.upsert({
    where: { email: 'editor@varinafurniture.in' },
    update: { passwordHash: editorHash, status: 'ACTIVE' },
    create: {
      email: 'editor@varinafurniture.in',
      passwordHash: editorHash,
      name: 'Varina Store Editor',
      phone: '+91 98290 99888',
      roleId: roleMap['EDITOR'],
      department: 'Product & Order Management',
      status: 'ACTIVE',
    },
  });

  await prisma.user.upsert({
    where: { email: 'manager@varinafurniture.in' },
    update: { passwordHash: staffHash, status: 'ACTIVE' },
    create: {
      email: 'manager@varinafurniture.in',
      passwordHash: staffHash,
      name: 'Rajesh Sharma',
      phone: '+91 98290 23456',
      roleId: roleMap['STORE_MANAGER'],
      department: 'Store Operations',
      status: 'ACTIVE',
    },
  });

  await prisma.user.upsert({
    where: { email: 'sales@varinafurniture.in' },
    update: { passwordHash: staffHash, status: 'ACTIVE' },
    create: {
      email: 'sales@varinafurniture.in',
      passwordHash: staffHash,
      name: 'Pooja Verma',
      phone: '+91 98290 34567',
      roleId: roleMap['SALES_EXECUTIVE'],
      department: 'Bespoke Sales & Inquiries',
      status: 'ACTIVE',
    },
  });

  const demoCustomer = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: { passwordHash: custHash, status: 'ACTIVE' },
    create: {
      email: 'customer@example.com',
      passwordHash: custHash,
      name: 'Vikramaditya Singhania',
      phone: '+91 98765 43210',
      roleId: roleMap['CUSTOMER'],
      status: 'ACTIVE',
      addresses: {
        create: {
          type: 'SHIPPING',
          fullName: 'Vikramaditya Singhania',
          phone: '+91 98765 43210',
          street: 'Bunglow 14, Royal Palms Estate, Golf Course Road',
          landmark: 'Opposite DLF Club',
          city: 'Gurugram',
          state: 'Haryana',
          postalCode: '122002',
          isDefault: true,
        },
      },
      customerProfile: {
        create: {
          loyaltyPoints: 350,
          notes: 'Prefers Teak finish with matte wax polish',
        },
      },
    },
  });

  // 4. Warehouses
  const centralWarehouse = await prisma.warehouse.upsert({
    where: { code: 'WH-JPR' },
    update: {},
    create: {
      name: 'Jaipur Master Atelier & Central Warehouse',
      code: 'WH-JPR',
      street: 'Plot 45-48, Sitapura Industrial Area, Phase III',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302022',
      phone: '+91 141 277 8899',
    },
  });

  await prisma.warehouse.upsert({
    where: { code: 'WH-BOM' },
    update: {},
    create: {
      name: 'Mumbai Distribution Hub',
      code: 'WH-BOM',
      street: 'Logistics Park Sector 8, Bhiwandi',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '421302',
      phone: '+91 22 2840 5500',
    },
  });

  // 5. Categories
  const categoriesData = [
    { name: 'Dining Tables', slug: 'dining-tables', description: 'Masterfully carved solid Saagwood and teak dining tables for heirloom dining spaces.', imageUrl: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=800&q=80', displayOrder: 1 },
    { name: 'Dining Chairs', slug: 'dining-chairs', description: 'Ergonomically engineered solid wood dining chairs with upholstered luxury cushioning.', imageUrl: 'https://images.unsplash.com/photo-1506439015707-c88c75dd9b36?auto=format&fit=crop&w=800&q=80', displayOrder: 2 },
    { name: 'Dining Sets', slug: 'dining-sets', description: 'Harmonious 4-seater and 6-seater solid wood dining ensembles crafted from aged teak.', imageUrl: 'https://images.unsplash.com/photo-1604578762246-41134e37f9cc?auto=format&fit=crop&w=800&q=80', displayOrder: 3 },
    { name: 'Jhullas & Swings', slug: 'jhullas', description: 'Traditional and royal handcrafted wooden swings (Jhullas) with brass chains and ornate carving.', imageUrl: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80', displayOrder: 4 },
    { name: 'Center & Coffee Tables', slug: 'center-tables', description: 'Statement living room centerpieces with natural wood grains and brass inlays.', imageUrl: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=800&q=80', displayOrder: 5 },
    { name: 'Benches', slug: 'benches', description: 'Handcrafted solid wood dining benches and foyer seating with refined joinery.', imageUrl: 'https://images.unsplash.com/photo-1567225557594-88d73e55f2cb?auto=format&fit=crop&w=800&q=80', displayOrder: 6 },
    { name: 'Sofas & Sectionals', slug: 'sofas', description: 'Sumptuous linen and velvet sofas built on solid hardwood frames for supreme longevity.', imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80', displayOrder: 7 },
    { name: 'Beds & Bedroom', slug: 'beds', description: 'Stately King and Queen size beds crafted in solid Saagwood with upholstered headboards.', imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80', displayOrder: 8 },
    { name: 'Wardrobes & Storage', slug: 'wardrobes', description: 'Architectural wardrobes and credenzas with fluted wood facades and concealed soft-close hinges.', imageUrl: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80', displayOrder: 9 },
    { name: 'Custom Furniture', slug: 'custom-furniture', description: 'Made-to-order bespoke furniture handcrafted to your exact architectural blueprints.', imageUrl: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80', displayOrder: 10 },
  ];

  const catMap: Record<string, string> = {};
  for (const c of categoriesData) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, imageUrl: c.imageUrl, displayOrder: c.displayOrder },
      create: c,
    });
    catMap[c.slug] = cat.id;
  }

  // 6. Luxury Products
  const products = [
    {
      title: 'The Regent Royal Saagwood Dining Table',
      slug: 'regent-royal-saagwood-dining-table',
      sku: 'VAR-DT-7001',
      shortDescription: 'Solid 100% aged Saagwood dining table featuring classical chamfered edges and hand-rubbed oil finish.',
      description: 'The Regent Dining Table is an architectural statement designed to anchor the modern luxury home. Sourced from sustainably managed aged Saagwood forests, each table top showcases uninterrupted organic grain patterns and butterfly tenon joinery. Sealed with organic matte oil to preserve the tactile warmth of natural wood.',
      basePrice: 58000,
      salePrice: 52000,
      material: 'SAAGWOOD',
      woodType: '100% Aged Solid Saagwood',
      finish: 'Warm Walnut Matte',
      dimensions: '72in L x 36in W x 30in H',
      weightKg: 65,
      assemblyRequired: true,
      warrantyYears: 10,
      careInstructions: 'Dust with soft micro-fiber cloth. Avoid harsh chemicals. Polish with natural beeswax annually.',
      isFeatured: true,
      isBestseller: true,
      isNewArrival: false,
      categorySlug: 'dining-tables',
      images: [
        'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1604578762246-41134e37f9cc?auto=format&fit=crop&w=1000&q=80',
      ],
      variants: [
        { sku: 'VAR-DT-7001-6S', title: '6-Seater (72" x 36")', size: '6-Seater', finish: 'Warm Walnut Matte', price: 58000, salePrice: 52000, stock: 12 },
        { sku: 'VAR-DT-7001-8S', title: '8-Seater (96" x 42")', size: '8-Seater', finish: 'Warm Walnut Matte', price: 74000, salePrice: 68000, stock: 6 },
        { sku: 'VAR-DT-7001-NT', title: '6-Seater Natural Teak', size: '6-Seater', finish: 'Natural Raw Teak', price: 60000, salePrice: 54000, stock: 8 },
      ],
    },
    {
      title: 'Aethelgard Hand-Carved Saagwood Dining Chair',
      slug: 'aethelgard-saagwood-dining-chair',
      sku: 'VAR-DC-5001',
      shortDescription: 'Heirloom dining chair crafted from seasoned Saagwood with Belgian linen upholstered seat.',
      description: 'The Aethelgard dining chair represents the pinnacle of artisanal joinery. With contoured lumbar support and hand-shaped spindles, it pairs timeless silhouette with supreme dining comfort. Reinforced with traditional mortise-and-tenon joints.',
      basePrice: 9500,
      salePrice: 8200,
      material: 'SAAGWOOD',
      woodType: 'Seasoned Saagwood & Belgian Linen',
      finish: 'Antique Honey Finish',
      dimensions: '21in W x 22in D x 38in H',
      weightKg: 8.5,
      assemblyRequired: false,
      warrantyYears: 5,
      careInstructions: 'Spot clean linen fabric with mild foam cleaner. Wipe wooden frame with dry lint-free cloth.',
      isFeatured: true,
      isBestseller: true,
      isNewArrival: false,
      categorySlug: 'dining-chairs',
      images: [
        'https://images.unsplash.com/photo-1506439015707-c88c75dd9b36?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=80',
      ],
      variants: [
        { sku: 'VAR-DC-5001-OAT', title: 'Oatmeal Linen / Honey Wood', color: 'Oatmeal', finish: 'Antique Honey', price: 9500, salePrice: 8200, stock: 35 },
        { sku: 'VAR-DC-5001-CHAR', title: 'Charcoal Linen / Walnut Wood', color: 'Charcoal', finish: 'Dark Walnut', price: 9800, salePrice: 8500, stock: 24 },
      ],
    },
    {
      title: 'Maharaja Heritage Wooden Jhulla (Swing)',
      slug: 'maharaja-heritage-wooden-jhulla',
      sku: 'VAR-JH-1001',
      shortDescription: 'Royal hand-carved Saagwood swing with cast-brass hanging links and plush velvet bolster cushion.',
      description: 'Inspired by the grand havelis of Rajasthan, the Maharaja Heritage Jhulla is handcrafted by master woodcarvers over 180 man-hours. Built from solid high-density Saagwood with traditional floral rosettes and accompanied by heavy pure-brass interlocking chains tested to support over 450 kilograms.',
      basePrice: 98000,
      salePrice: 88000,
      material: 'SAAGWOOD',
      woodType: 'Aged Solid Saagwood & Pure Brass Hardware',
      finish: 'Royal Rosewood Polish',
      dimensions: '60in W x 28in D x 24in H (Chain: 7ft)',
      weightKg: 52,
      assemblyRequired: true,
      warrantyYears: 10,
      careInstructions: 'Protect from direct monsoon rain. Polish brass links with brasso periodically.',
      isFeatured: true,
      isBestseller: true,
      isNewArrival: true,
      categorySlug: 'jhullas',
      images: [
        'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1000&q=80',
      ],
      variants: [
        { sku: 'VAR-JH-1001-4FT', title: '4.5 Foot Plank (Cushion Included)', size: '4.5 Foot', finish: 'Royal Rosewood', price: 98000, salePrice: 88000, stock: 5 },
        { sku: 'VAR-JH-1001-5FT', title: '5.5 Foot Grand Plank with Armrests', size: '5.5 Foot', finish: 'Royal Rosewood', price: 125000, salePrice: 115000, stock: 3 },
      ],
    },
    {
      title: 'Verona Sculptural Saagwood Center Table',
      slug: 'verona-sculptural-saagwood-center-table',
      sku: 'VAR-CT-4001',
      shortDescription: 'Low-slung minimalist coffee table crafted with thick-slab solid wood and rounded pebble corners.',
      description: 'The Verona Center Table is a study in organic minimalism. Boasting a massive 2.5-inch thick solid Saagwood tabletop and pillared cylindrical legs, this piece brings serene Japanese-Scandinavian luxury into refined living rooms.',
      basePrice: 28000,
      salePrice: 24500,
      material: 'SAAGWOOD',
      woodType: 'Kiln-Dried Solid Saagwood',
      finish: 'Nordic Smoked Oak',
      dimensions: '48in L x 28in W x 16in H',
      weightKg: 34,
      assemblyRequired: false,
      warrantyYears: 5,
      careInstructions: 'Use coasters under hot beverages. Wipe spills immediately.',
      isFeatured: false,
      isBestseller: true,
      isNewArrival: true,
      categorySlug: 'center-tables',
      images: [
        'https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1581428982868-e410dd98fc29?auto=format&fit=crop&w=1000&q=80',
      ],
      variants: [
        { sku: 'VAR-CT-4001-STD', title: 'Standard (48" x 28")', size: '48x28', finish: 'Smoked Oak', price: 28000, salePrice: 24500, stock: 15 },
        { sku: 'VAR-CT-4001-LRG', title: 'Grand (60" x 32")', size: '60x32', finish: 'Smoked Oak', price: 36000, salePrice: 32000, stock: 7 },
      ],
    },
    {
      title: 'Somerset 6-Seater Complete Dining Ensemble',
      slug: 'somerset-6-seater-complete-dining-ensemble',
      sku: 'VAR-DS-9001',
      shortDescription: 'Harmonious suite including a 72-inch solid Saagwood table, 4 upholstered chairs, and 1 dining bench.',
      description: 'The Somerset suite solves luxury dining in one cohesive commission. Comprising an expansive dining table, four Aethelgard chairs, and a matching cushioned bench, every component is carved from the same batch of timber to guarantee consistent grain tonality.',
      basePrice: 86000,
      salePrice: 76500,
      material: 'SAAGWOOD',
      woodType: 'Matched Grain Saagwood & Bouclé',
      finish: 'Caramel Teak Satin',
      dimensions: 'Table: 72x36x30, Bench: 54x16x18, Chairs: 21x22x38',
      weightKg: 110,
      assemblyRequired: true,
      warrantyYears: 10,
      careInstructions: 'White-glove care instructions included with delivery certificate.',
      isFeatured: true,
      isBestseller: false,
      isNewArrival: true,
      categorySlug: 'dining-sets',
      images: [
        'https://images.unsplash.com/photo-1617806118233-18e1c0945594?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1604578762246-41134e37f9cc?auto=format&fit=crop&w=1000&q=80',
      ],
      variants: [
        { sku: 'VAR-DS-9001-6S', title: '6-Seater Ensemble with Bench', size: '6-Seater', finish: 'Caramel Teak', price: 86000, salePrice: 76500, stock: 8 },
        { sku: 'VAR-DS-9001-8S', title: '8-Seater Ensemble (Table + 8 Chairs)', size: '8-Seater', finish: 'Caramel Teak', price: 115000, salePrice: 102000, stock: 4 },
      ],
    },
    {
      title: 'Kensington Solid Wood Platform King Bed',
      slug: 'kensington-solid-wood-platform-king-bed',
      sku: 'VAR-BD-3001',
      shortDescription: 'Low platform bed with floating cantilever side shelves and fluted timber headboard.',
      description: 'Handcrafted in Jaipur, the Kensington King Bed combines architectural grandeur with ergonomic serenity. Features internal acoustic dampers, heavy solid wood support slats, and two seamlessly integrated bedside nightstands with concealed wire grommets.',
      basePrice: 78000,
      salePrice: 69000,
      material: 'SAAGWOOD',
      woodType: 'Solid CP Teak & Saagwood',
      finish: 'Deep Walnut Satin',
      dimensions: '82in W x 86in L x 44in H (King Mattress: 72x78)',
      weightKg: 95,
      assemblyRequired: true,
      warrantyYears: 10,
      careInstructions: 'Vacuum fluted headboard gently. Wipe slats with dry microfiber.',
      isFeatured: true,
      isBestseller: true,
      isNewArrival: false,
      categorySlug: 'beds',
      images: [
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1540518614846-7ede433c4b69?auto=format&fit=crop&w=1000&q=80',
      ],
      variants: [
        { sku: 'VAR-BD-3001-KNG', title: 'King Size (72" x 78")', size: 'King Size', finish: 'Deep Walnut', price: 78000, salePrice: 69000, stock: 9 },
        { sku: 'VAR-BD-3001-QEN', title: 'Queen Size (60" x 78")', size: 'Queen Size', finish: 'Deep Walnut', price: 68000, salePrice: 59900, stock: 11 },
      ],
    },
  ];

  for (const p of products) {
    const categoryId = catMap[p.categorySlug];
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        basePrice: p.basePrice,
        salePrice: p.salePrice,
        material: p.material,
        woodType: p.woodType,
        finish: p.finish,
        dimensions: p.dimensions,
        shortDescription: p.shortDescription,
        description: p.description,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isNewArrival: p.isNewArrival,
        categoryId,
      },
      create: {
        title: p.title,
        slug: p.slug,
        sku: p.sku,
        shortDescription: p.shortDescription,
        description: p.description,
        basePrice: p.basePrice,
        salePrice: p.salePrice,
        material: p.material,
        woodType: p.woodType,
        finish: p.finish,
        dimensions: p.dimensions,
        weightKg: p.weightKg,
        assemblyRequired: p.assemblyRequired,
        warrantyYears: p.warrantyYears,
        careInstructions: p.careInstructions,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isNewArrival: p.isNewArrival,
        categoryId,
        images: {
          create: p.images.map((url, idx) => ({
            url,
            isPrimary: idx === 0,
            displayOrder: idx,
            altText: `${p.title} - View ${idx + 1}`,
          })),
        },
      },
    });

    // Variants & Inventory
    for (const v of p.variants) {
      const variant = await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: { price: v.price, salePrice: v.salePrice, stockQuantity: v.stock },
        create: {
          productId: product.id,
          sku: v.sku,
          title: v.title,
          size: v.size,
          color: v.color,
          finish: v.finish,
          price: v.price,
          salePrice: v.salePrice,
          stockQuantity: v.stock,
          imageUrl: p.images[0],
        },
      });

      await prisma.inventoryItem.upsert({
        where: {
          productId_variantId_warehouseId: {
            productId: product.id,
            variantId: variant.id,
            warehouseId: centralWarehouse.id,
          },
        },
        update: { quantityAvailable: v.stock },
        create: {
          productId: product.id,
          variantId: variant.id,
          warehouseId: centralWarehouse.id,
          quantityAvailable: v.stock,
          quantityReserved: 0,
          lowStockThreshold: 3,
        },
      });
    }

    // Seed 1-2 glowing reviews
    await prisma.productReview.createMany({
      data: [
        {
          productId: product.id,
          userId: demoCustomer.id,
          rating: 5,
          title: 'Heirloom craftsmanship at its finest',
          comment: 'We commissioned this piece for our primary home. The grain of the Saagwood and the velvety smooth tactile polish exceeded our highest expectations. White glove delivery was timely and professional.',
          isApproved: true,
        },
      ],
    });
  }

  // 7. Coupons
  await prisma.coupon.upsert({
    where: { code: 'LUXURY10' },
    update: {},
    create: {
      code: 'LUXURY10',
      description: '10% privilege discount on bespoke orders above ₹25,000',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderAmount: 25000,
      maxDiscount: 10000,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: 'VARINAWELCOME' },
    update: {},
    create: {
      code: 'VARINAWELCOME',
      description: 'Flat ₹2,500 inaugural welcome discount on your initial commission',
      discountType: 'FIXED',
      discountValue: 2500,
      minOrderAmount: 20000,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });

  // 8. Sample Order with lifecycle history
  const sampleProduct = await prisma.product.findFirst({ include: { variants: true } });
  if (sampleProduct && sampleProduct.variants[0]) {
    const order = await prisma.order.upsert({
      where: { orderNumber: 'VAR-2026-1001' },
      update: {},
      create: {
        orderNumber: 'VAR-2026-1001',
        userId: demoCustomer.id,
        status: 'DELIVERED',
        subtotal: sampleProduct.variants[0].price,
        discountAmount: 2500,
        taxAmount: (sampleProduct.variants[0].price - 2500) * 0.18,
        shippingFee: 0,
        totalAmount: (sampleProduct.variants[0].price - 2500) * 1.18,
        paymentMethod: 'TEST_PAY',
        paymentStatus: 'PAID',
        transactionId: 'TXN_TEST_9921049281',
        shippingAddress: JSON.stringify({
          fullName: 'Vikramaditya Singhania',
          street: 'Bunglow 14, Royal Palms Estate',
          city: 'Gurugram',
          state: 'Haryana',
          postalCode: '122002',
          phone: '+91 98765 43210',
        }),
        trackingNumber: 'VRN-DEL-882194',
        carrier: 'Varina White-Glove Fleet',
        estimatedDelivery: new Date(),
        items: {
          create: {
            productId: sampleProduct.id,
            variantId: sampleProduct.variants[0].id,
            title: sampleProduct.title,
            sku: sampleProduct.variants[0].sku,
            unitPrice: sampleProduct.variants[0].price,
            quantity: 1,
            totalPrice: sampleProduct.variants[0].price,
          },
        },
        statusHistory: {
          create: [
            { status: 'CONFIRMED', comment: 'Order placed & payment verified' },
            { status: 'PROCESSING', comment: 'Artisan crafting and finishing inspection passed' },
            { status: 'SHIPPED', comment: 'Dispatched via White-Glove temperature controlled vehicle' },
            { status: 'DELIVERED', comment: 'Delivered and assembled at client residence' },
          ],
        },
        delivery: {
          create: {
            deliveryStaffName: 'Mohan Lal & Team',
            deliveryStaffPhone: '+91 98299 11223',
            vehicleNumber: 'RJ 14 GA 8841',
            status: 'DELIVERED',
            notes: 'Client signed delivery receipt and inspected wood grain finish.',
          },
        },
      },
    });

    // Sample Warranty Ticket for Order
    await prisma.warrantyTicket.upsert({
      where: { ticketNumber: 'WAR-2026-881' },
      update: {},
      create: {
        ticketNumber: 'WAR-2026-881',
        orderId: order.id,
        productId: sampleProduct.id,
        userId: demoCustomer.id,
        issueType: 'POLISH_WEAR',
        issueDescription: 'Requesting annual complimentary beeswax replenishment & polish touchup.',
        status: 'IN_PROGRESS',
        resolutionNotes: 'Technician scheduled for inspection visit next Tuesday.',
      },
    });
  }

  // 9. Sample Custom Furniture Quotation
  await prisma.quotation.upsert({
    where: { quoteNumber: 'QUOTE-2026-0042' },
    update: {},
    create: {
      quoteNumber: 'QUOTE-2026-0042',
      userId: demoCustomer.id,
      customerName: 'Vikramaditya Singhania',
      customerEmail: 'customer@example.com',
      customerPhone: '+91 98765 43210',
      roomType: 'Executive Study / Library',
      woodType: 'SAAGWOOD',
      finish: 'Antique Dark Walnut Matte',
      dimensions: '9ft L x 3.5ft D x 30in H',
      fabricChoice: 'Full Grain Cognac Leather',
      estimatedBudget: 150000,
      estimatedPrice: 142000,
      notes: 'Custom executive partner desk with fluted side drawers, wire channels for Mac Studio, and hand-carved lion paw brass feet.',
      status: 'SENT',
      validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            title: 'Custom Partner Desk Solid Saagwood Core',
            description: '9ft double-sided executive desk with 6 soft-close dovetail drawers',
            dimensions: '9ft x 3.5ft x 30in',
            material: 'Solid Seasoned Saagwood',
            quantity: 1,
            unitPrice: 122000,
            totalPrice: 122000,
          },
          {
            title: 'Inlaid Cognac Leather Writing Blotter & Brass Feet',
            description: 'Italian full grain leather central pad and 4 cast brass ornamental feet',
            dimensions: '42in x 24in',
            material: 'Full Grain Leather & Solid Brass',
            quantity: 1,
            unitPrice: 20000,
            totalPrice: 20000,
          },
        ],
      },
    },
  });

  // 10. Homepage Banners & CMS
  await prisma.banner.createMany({
    data: [
      {
        title: 'Heirloom Solid Saagwood Craftsmanship',
        subtitle: 'Hand-carved dining and living masterpieces engineered to endure across generations.',
        ctaText: 'Explore Dining Atelier',
        ctaLink: '/products?category=dining-tables',
        imageUrl: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1600&q=85',
        displayOrder: 1,
        isActive: true,
      },
      {
        title: 'Bespoke Custom Furniture Atelier',
        subtitle: 'Bring your vision to life. Commission custom dimensions, timbers, and finishes tailored to your home.',
        ctaText: 'Request Custom Quotation',
        ctaLink: '/custom-quote',
        imageUrl: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1600&q=85',
        displayOrder: 2,
        isActive: true,
      },
    ],
  });

  // 11. Store Settings
  const defaultSettings = [
    { key: 'STORE_NAME', value: 'Varina Furniture', category: 'GENERAL', description: 'Store trading name' },
    { key: 'STORE_CURRENCY', value: 'INR', category: 'GENERAL', description: 'Standard currency' },
    { key: 'STORE_CURRENCY_SYMBOL', value: '₹', category: 'GENERAL', description: 'Currency symbol' },
    { key: 'GST_RATE', value: '18', category: 'TAX', description: 'Goods and Services Tax percentage' },
    { key: 'FREE_SHIPPING_THRESHOLD', value: '50000', category: 'SHIPPING', description: 'Free white-glove delivery above this order amount' },
    { key: 'STANDARD_SHIPPING_FEE', value: '2500', category: 'SHIPPING', description: 'Flat shipping fee for heavy furniture orders' },
    { key: 'CONTACT_PHONE', value: '+91 98290 12345', category: 'GENERAL', description: 'Concierge contact phone' },
    { key: 'CONTACT_EMAIL', value: 'concierge@varinafurniture.in', category: 'GENERAL', description: 'Concierge support email' },
  ];

  for (const s of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  console.log('✅ Seed completed successfully!');
  console.log('👑 Super Admin: admin@varinafurniture.in / Admin@123456');
  console.log('👔 Store Manager: manager@varinafurniture.in / Staff@123456');
  console.log('🛍️ Customer: customer@example.com / Customer@123456');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
