import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function importAllCatalogProducts() {
  console.log('🚀 Starting Full Force Catalog Product Ingestion...');

  // 1. Get warehouse
  const warehouse = await prisma.warehouse.findFirst({
    where: { code: 'WH-JPR' },
  });
  const warehouseId = warehouse?.id;

  // 2. Map existing categories by slug
  const categories = await prisma.category.findMany();
  const catMap: Record<string, string> = {};
  for (const c of categories) {
    catMap[c.slug] = c.id;
  }

  // Helper to ensure category exists
  async function getCategory(slug: string, name: string) {
    if (catMap[slug]) return catMap[slug];
    const created = await prisma.category.create({
      data: {
        name,
        slug,
        description: `Premium ${name} handcrafted by Varina Furniture.`,
        displayOrder: 10,
      },
    });
    catMap[slug] = created.id;
    return created.id;
  }

  const catChairs = await getCategory('dining-chairs', 'Dining Chairs');
  const catTables = await getCategory('dining-tables', 'Dining Tables & Frames');
  const catSets = await getCategory('dining-sets', 'Dining Sets');
  const catJhullas = await getCategory('jhullas', 'Jhullas & Swings');
  const catCenterTables = await getCategory('center-tables', 'Center Tables & Teapoys');
  const catBenches = await getCategory('benches', 'Benches');
  const catSofas = await getCategory('sofas', 'Sofas, Couches & Cumbeds');
  const catBeds = await getCategory('beds', 'Beds & Palang');
  const catWardrobes = await getCategory('wardrobes', 'Wardrobes & Kabat');

  const API_HOST = 'http://localhost:5000';
  const imgUrl = (filename: string) => `${API_HOST}/uploads/catalog/${filename}`;

  let totalProductsAdded = 0;
  let totalVariantsAdded = 0;

  // Helper to upsert a product cleanly
  async function addProduct(p: {
    title: string;
    sku: string;
    slug: string;
    categoryId: string;
    basePrice: number;
    salePrice?: number;
    material?: string;
    woodType?: string;
    dimensions?: string;
    description: string;
    imageFilenames: string[];
    variants?: { title: string; sku: string; price: number; size?: string }[];
  }) {
    const primaryImg = imgUrl(p.imageFilenames[0]);

    const product = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        title: p.title,
        basePrice: p.basePrice,
        salePrice: p.salePrice || p.basePrice,
        material: p.material || 'SAAGWOOD',
        woodType: p.woodType || 'Solid Saagwood',
        dimensions: p.dimensions,
        description: p.description,
        isActive: true,
      },
      create: {
        title: p.title,
        sku: p.sku,
        slug: p.slug,
        categoryId: p.categoryId,
        basePrice: p.basePrice,
        salePrice: p.salePrice || p.basePrice,
        material: p.material || 'SAAGWOOD',
        woodType: p.woodType || 'Solid Saagwood',
        dimensions: p.dimensions,
        description: p.description,
        isActive: true,
        isCustomizable: true,
      },
    });

    // Delete existing images to avoid duplicates and re-add
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    for (let i = 0; i < p.imageFilenames.length; i++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: imgUrl(p.imageFilenames[i]),
          altText: `${p.title} - View ${i + 1}`,
          isPrimary: i === 0,
          displayOrder: i,
        },
      });
    }

    // Add variants
    if (p.variants && p.variants.length > 0) {
      const discount = (p.salePrice && p.salePrice < p.basePrice) ? (p.basePrice - p.salePrice) : 0;
      for (const v of p.variants) {
        const variantSalePrice = (v as any).salePrice || (discount > 0 ? Math.max(0, v.price - discount) : null);
        const variant = await prisma.productVariant.upsert({
          where: { sku: v.sku },
          update: {
            title: v.title,
            price: v.price,
            salePrice: variantSalePrice,
            size: v.size,
            imageUrl: primaryImg,
            stockQuantity: 25,
          },
          create: {
            productId: product.id,
            sku: v.sku,
            title: v.title,
            price: v.price,
            salePrice: variantSalePrice,
            size: v.size,
            imageUrl: primaryImg,
            stockQuantity: 25,
          },
        });
        totalVariantsAdded++;

        // Add inventory record if warehouse exists
        if (warehouseId) {
          await prisma.inventoryItem.upsert({
            where: {
              productId_variantId_warehouseId: {
                productId: product.id,
                variantId: variant.id,
                warehouseId,
              },
            },
            update: { quantityAvailable: 25 },
            create: {
              productId: product.id,
              variantId: variant.id,
              warehouseId,
              quantityAvailable: 25,
              quantityReserved: 0,
            },
          });
        }
      }
    } else {
      // Default variant
      const defaultVariant = await prisma.productVariant.upsert({
        where: { sku: `${p.sku}-STD` },
        update: {
          title: 'Standard',
          price: p.basePrice,
          imageUrl: primaryImg,
          stockQuantity: 20,
        },
        create: {
          productId: product.id,
          sku: `${p.sku}-STD`,
          title: 'Standard',
          price: p.basePrice,
          imageUrl: primaryImg,
          stockQuantity: 20,
        },
      });
      totalVariantsAdded++;

      if (warehouseId) {
        await prisma.inventoryItem.upsert({
          where: {
            productId_variantId_warehouseId: {
              productId: product.id,
              variantId: defaultVariant.id,
              warehouseId,
            },
          },
          update: { quantityAvailable: 20 },
          create: {
            productId: product.id,
            variantId: defaultVariant.id,
            warehouseId,
            quantityAvailable: 20,
            quantityReserved: 0,
          },
        });
      }
    }

    totalProductsAdded++;
  }

  // =========================================================================
  // SECTION A: 60 SAAGWOOD DINING CHAIRS (C-5001 to C-5060) from PDF 2
  // =========================================================================
  console.log('📦 Importing 60 Saagwood Dining Chairs...');

  const chairData: {
    code: string;
    price: number;
    name?: string;
    page: number;
    imgIdx: number;
  }[] = [
    { code: 'C-5001', price: 6000, page: 2, imgIdx: 1 },
    { code: 'C-5001-KAJU', name: 'C-5001 Kaju Katri', price: 6400, page: 2, imgIdx: 2 },
    { code: 'C-5003', price: 8200, page: 2, imgIdx: 3 },
    { code: 'C-5004', price: 8400, page: 3, imgIdx: 1 },
    { code: 'C-5005', price: 6200, page: 3, imgIdx: 2 },
    { code: 'C-5006', price: 6200, page: 3, imgIdx: 3 },
    { code: 'C-5007', price: 10000, page: 4, imgIdx: 1 },
    { code: 'C-5008', price: 8000, page: 4, imgIdx: 2 },
    { code: 'C-5009', price: 6400, page: 4, imgIdx: 3 },
    { code: 'C-5010', price: 7000, page: 5, imgIdx: 1 },
    { code: 'C-5011', price: 5200, page: 5, imgIdx: 2 },
    { code: 'C-5012', price: 5200, page: 5, imgIdx: 3 },
    { code: 'C-5013', price: 5200, page: 6, imgIdx: 1 },
    { code: 'C-5014', price: 5800, page: 6, imgIdx: 2 },
    { code: 'C-5015', price: 6600, page: 6, imgIdx: 3 },
    { code: 'C-5016', price: 5200, page: 7, imgIdx: 1 },
    { code: 'C-5017', price: 6000, page: 7, imgIdx: 2 },
    { code: 'C-5018', price: 6800, page: 7, imgIdx: 3 },
    { code: 'C-5019', price: 8400, page: 8, imgIdx: 1 },
    { code: 'C-5020', price: 8800, page: 8, imgIdx: 2 },
    { code: 'C-5021', price: 8400, page: 8, imgIdx: 3 },
    { code: 'C-5022', price: 7600, page: 9, imgIdx: 1 },
    { code: 'C-5023', price: 6800, page: 9, imgIdx: 2 },
    { code: 'C-5024', price: 6800, page: 9, imgIdx: 3 },
    { code: 'C-5025', price: 8800, page: 10, imgIdx: 1 },
    { code: 'C-5026', price: 8400, page: 10, imgIdx: 2 },
    { code: 'C-5027', price: 6800, page: 10, imgIdx: 3 },
    { code: 'C-5028', price: 8600, page: 11, imgIdx: 1 },
    { code: 'C-5029', price: 6000, page: 11, imgIdx: 2 },
    { code: 'C-5030', price: 8000, page: 11, imgIdx: 3 },
    { code: 'C-5031', price: 8400, page: 12, imgIdx: 1 },
    { code: 'C-5032', price: 8400, page: 12, imgIdx: 2 },
    { code: 'C-5033', price: 8200, page: 12, imgIdx: 3 },
    { code: 'C-5034', price: 6000, page: 13, imgIdx: 1 },
    { code: 'C-5035', price: 8400, page: 13, imgIdx: 2 },
    { code: 'C-5036', price: 7600, page: 13, imgIdx: 3 },
    { code: 'C-5037', price: 6000, page: 14, imgIdx: 1 },
    { code: 'C-5038', price: 9000, page: 14, imgIdx: 2 },
    { code: 'C-5039', price: 5800, page: 14, imgIdx: 3 },
    { code: 'C-5040', price: 7200, page: 15, imgIdx: 1 },
    { code: 'C-5041', price: 5200, page: 15, imgIdx: 2 },
    { code: 'C-5042', price: 8400, page: 15, imgIdx: 3 },
    { code: 'C-5043', price: 6800, page: 16, imgIdx: 1 },
    { code: 'C-5044', price: 7400, page: 16, imgIdx: 2 },
    { code: 'C-5045', price: 7600, page: 16, imgIdx: 3 },
    { code: 'C-5046', price: 5200, page: 17, imgIdx: 1 },
    { code: 'C-5047', price: 7400, page: 17, imgIdx: 2 },
    { code: 'C-5048', price: 8600, page: 17, imgIdx: 3 },
    { code: 'C-5049', price: 5800, page: 18, imgIdx: 1 },
    { code: 'C-5050', price: 5000, page: 18, imgIdx: 2 },
    { code: 'C-5051', price: 5000, page: 18, imgIdx: 3 },
    { code: 'C-5052', price: 5000, page: 19, imgIdx: 1 },
    { code: 'C-5053', price: 7600, page: 19, imgIdx: 2 },
    { code: 'C-5054', price: 6400, page: 19, imgIdx: 3 },
    { code: 'C-5055', price: 8000, page: 20, imgIdx: 1 },
    { code: 'C-5056', price: 7800, page: 20, imgIdx: 2 },
    { code: 'C-5057', price: 8400, page: 20, imgIdx: 3 },
    { code: 'C-5058', price: 7600, page: 21, imgIdx: 1 },
    { code: 'C-5059', price: 6400, page: 21, imgIdx: 2 },
    { code: 'C-5060', price: 7800, page: 21, imgIdx: 3 },
  ];

  for (const c of chairData) {
    const chairTitle = c.name ? `Varina ${c.name} Dining Chair` : `Varina ${c.code} Saagwood Dining Chair`;
    const filename = `varina_wood_p${c.page < 10 ? '0' + c.page : c.page}_img${c.imgIdx < 10 ? '0' + c.imgIdx : c.imgIdx}.jpg`;
    await addProduct({
      title: chairTitle,
      sku: `VAR-${c.code}`,
      slug: `varina-${c.code.toLowerCase()}-saagwood-chair`,
      categoryId: catChairs,
      basePrice: c.price,
      material: 'SAAGWOOD',
      woodType: 'Pure Solid Saagwood',
      description: `Authentic handcrafted solid Saagwood dining chair (${c.code}). Ergonomic back curvature, high-density comfort cushioning, and premium hand-rubbed oil wax finish.`,
      imageFilenames: [filename],
    });
  }

  // =========================================================================
  // SECTION B: 25 SAAGWOOD DINING TABLE FRAMES (6001 to 6025) from PDF 2
  // =========================================================================
  console.log('📦 Importing 25 Saagwood Table Frames...');

  const tableFrames = [
    { code: 'FRAME-6001', p4x3: 11000, p5x3: 12000, page: 22, imgIdx: 1 },
    { code: 'FRAME-6002', p4x3: 13000, p5x3: 14000, page: 22, imgIdx: 2 },
    { code: 'FRAME-6003', p4x3: 13000, p5x3: 13800, page: 22, imgIdx: 3 },
    { code: 'FRAME-6004', p4x3: 11400, p5x3: 12400, page: 23, imgIdx: 1 },
    { code: 'FRAME-6005', p4x3: 11400, p5x3: 12400, page: 23, imgIdx: 2 },
    { code: 'FRAME-6007', p4x3: 13000, p5x3: 13800, page: 23, imgIdx: 3 },
    { code: 'FRAME-6008', p4x3: 16000, p5x3: 16000, page: 24, imgIdx: 1 },
    { code: 'FRAME-6009', p4x3: 14000, p5x3: 14000, page: 24, imgIdx: 2 },
    { code: 'FRAME-6010', p4x3: 13000, p5x3: 13800, page: 24, imgIdx: 3 },
    { code: 'FRAME-6011', p4x3: 13000, p5x3: 13800, page: 25, imgIdx: 1 },
    { code: 'FRAME-6012', p4x3: 13000, p5x3: 13800, page: 25, imgIdx: 2 },
    { code: 'FRAME-6013', p4x3: 13000, p5x3: 13800, page: 25, imgIdx: 3 },
    { code: 'FRAME-6014', p4x3: 13000, p5x3: 13800, page: 26, imgIdx: 1 },
    { code: 'FRAME-6015', p4x3: 13000, p5x3: 13800, page: 26, imgIdx: 2 },
    { code: 'FRAME-6016', p4x3: 13000, p5x3: 13800, page: 26, imgIdx: 3 },
    { code: 'FRAME-6017', p4x3: 13000, p5x3: 13800, page: 27, imgIdx: 1 },
    { code: 'FRAME-6018', p4x3: 19000, p5x3: 19000, page: 27, imgIdx: 2 },
    { code: 'FRAME-6019', p4x3: 15000, p5x3: 15000, page: 27, imgIdx: 3 },
    { code: 'FRAME-6020', p4x3: 13000, p5x3: 13800, page: 28, imgIdx: 1 },
    { code: 'FRAME-6021', p4x3: 24000, p5x3: 24000, page: 28, imgIdx: 2 },
    { code: 'D.SET-2001', p4x3: 40000, p5x3: 40000, page: 28, imgIdx: 3 },
    { code: 'FRAME-6022', p4x3: 13000, p5x3: 13800, page: 29, imgIdx: 1 },
    { code: 'FRAME-6023', p4x3: 13000, p5x3: 13800, page: 29, imgIdx: 2 },
    { code: 'FRAME-6024', p4x3: 11400, p5x3: 12400, page: 29, imgIdx: 3 },
    { code: 'FRAME-6025', p4x3: 11400, p5x3: 12400, page: 30, imgIdx: 1 },
  ];

  for (const t of tableFrames) {
    const filename = `varina_wood_p${t.page < 10 ? '0' + t.page : t.page}_img${t.imgIdx < 10 ? '0' + t.imgIdx : t.imgIdx}.jpg`;
    await addProduct({
      title: `Varina ${t.code} Saagwood Dining Table Frame`,
      sku: `VAR-${t.code}`,
      slug: `varina-${t.code.toLowerCase()}-table-frame`,
      categoryId: catTables,
      basePrice: t.p4x3,
      material: 'SAAGWOOD',
      woodType: 'Solid Aged Saagwood',
      description: `Architectural heavy-duty solid Saagwood dining table structural frame (${t.code}). Precision mortise and tenon joinery compatible with glass, onyx, and solid wood table tops.`,
      imageFilenames: [filename],
      variants: [
        { title: '4 x 3 Feet', sku: `VAR-${t.code}-4X3`, price: t.p4x3, size: '4ft x 3ft' },
        { title: '5 x 3 Feet', sku: `VAR-${t.code}-5X3`, price: t.p5x3, size: '5ft x 3ft' },
      ],
    });
  }

  // =========================================================================
  // SECTION C: 11 SOLID SAAGWOOD COMPLETE DINING SETS from PDF 2
  // =========================================================================
  console.log('📦 Importing 11 Complete Saagwood Dining Sets...');

  const diningSets = [
    { num: 1, p4: 41000, p6: 54400, bench: 11400, page: 31, chair: 'C-5014', frame: 'FRAME-6011' },
    { num: 2, p4: 38600, p6: 51000, page: 32, chair: 'C-5011', frame: 'FRAME-6007' },
    { num: 3, p4: 43400, p6: 58200, page: 33, chair: 'C-5009', frame: 'FRAME-6003' },
    { num: 4, p4: 37000, p6: 49600, page: 34, chair: 'C-5013', frame: 'FRAME-6005' },
    { num: 5, p4: 41400, p6: 56400, page: 35, chair: 'C-5001 Kaju Katri', frame: 'FRAME-6001' },
    { num: 6, p4: 43400, p6: 58400, page: 36, chair: 'C-5001 Kaju Katri', frame: 'FRAME-6002' },
    { num: 7, p4: 41000, p6: 54600, page: 37, chair: 'C-5014', frame: 'FRAME-6012' },
    { num: 8, p4: 52800, p6: 70000, page: 38, chair: 'C-5008', frame: 'FRAME-6008' },
    { num: 9, p4: 45800, p6: 62000, page: 39, chair: 'C-5010', frame: 'FRAME-6002' },
    { num: 10, p4: 51400, p6: 70400, page: 40, chair: 'C-5004', frame: 'FRAME-6002' },
    { num: 11, p4: 37000, p6: 49600, page: 41, chair: 'C-5012', frame: 'FRAME-6004' },
  ];

  for (const s of diningSets) {
    const filename1 = `varina_wood_p${s.page}_img01.jpg`;
    const filename2 = `varina_wood_p${s.page}_img02.jpg`;
    const filename3 = `varina_wood_p${s.page}_img03.jpg`;
    await addProduct({
      title: `Varina Imperial Saagwood Dining Set #${s.num} (${s.chair} & ${s.frame})`,
      sku: `VAR-DSET-${s.num}`,
      slug: `varina-imperial-saagwood-dining-set-${s.num}`,
      categoryId: catSets,
      basePrice: s.p4,
      material: 'SAAGWOOD',
      woodType: 'Solid Aged Saagwood',
      description: `Complete luxury dining set combining hand-carved ${s.chair} cushioned chairs with heavy-duty ${s.frame} solid Saagwood dining table. High-density resilience cushioning and durable top lacquer.`,
      imageFilenames: [filename1, filename2, filename3],
      variants: [
        { title: '4-Seater Dining Set (1 Table + 4 Chairs)', sku: `VAR-DSET-${s.num}-4S`, price: s.p4, size: '4-Seater' },
        { title: '6-Seater Dining Set (1 Table + 6 Chairs)', sku: `VAR-DSET-${s.num}-6S`, price: s.p6, size: '6-Seater' },
      ],
    });
  }

  // =========================================================================
  // SECTION D: 10 SAAGWOOD JHULLAS (10001 to 10010) from PDF 2
  // =========================================================================
  console.log('📦 Importing 10 Saagwood Jhullas...');

  const jhullas = [
    { code: 'JHULLA-10001', price: 35000, page: 42, imgIdx: 1, desc: 'With Solid Saagwood Arch Stand & Brass Hardware' },
    { code: 'JHULLA-10002', price: 24800, page: 42, imgIdx: 2, desc: '4-Foot Hanging Jhulla with Blue Velvet Upholstery' },
    { code: 'JHULLA-10003', price: 25600, page: 42, imgIdx: 3, desc: '4-Foot Royal Carved Armrest Jhulla with Brown Cushioning' },
    { code: 'JHULLA-10004', price: 23800, page: 43, imgIdx: 1, desc: '4-Foot Traditional Spindle Backrest Saagwood Jhulla' },
    { code: 'JHULLA-10005', price: 23800, page: 43, imgIdx: 2, desc: '4-Foot Minimalist Contemporary Saagwood Hanging Bench' },
    { code: 'JHULLA-10006', price: 23000, page: 43, imgIdx: 3, desc: '4-Foot Clean Line Verandah Jhulla with Cotton Twill Cushion' },
    { code: 'JHULLA-10007', price: 23000, page: 44, imgIdx: 1, desc: '4-Foot Classic Heritage Lattice Wooden Swing' },
    { code: 'JHULLA-10008', price: 27000, page: 44, imgIdx: 2, desc: '4-Foot Carved Floral Backrest Luxury Swing' },
    { code: 'JHULLA-10009', price: 23000, page: 44, imgIdx: 3, desc: '4-Foot Modern Fluted Foyer Swing' },
    { code: 'JHULLA-10010', price: 24000, page: 45, imgIdx: 1, desc: '4-Foot Intricate Jali Work Saagwood Jhulla' },
  ];

  for (const j of jhullas) {
    const filename = `varina_wood_p${j.page}_img0${j.imgIdx}.jpg`;
    await addProduct({
      title: `Varina Royal ${j.code} Solid Saagwood Jhulla`,
      sku: `VAR-${j.code}`,
      slug: `varina-${j.code.toLowerCase()}-saagwood-jhulla`,
      categoryId: catJhullas,
      basePrice: j.price,
      material: 'SAAGWOOD',
      woodType: '100% Solid Saagwood',
      description: `Masterpiece hand-carved solid Saagwood Jhulla (Swing). ${j.desc}. Tested for 400kg weight capacity with heavy brass links.`,
      imageFilenames: [filename],
    });
  }

  // =========================================================================
  // SECTION E: 11 CENTER TABLES & 6 BENCHES from PDF 2
  // =========================================================================
  console.log('📦 Importing Center Tables & Benches...');

  const centerTablesWood = [
    { code: 'CT-4001', p1: 9000, p2: 10000, page: 46, imgIdx: 1 },
    { code: 'CT-4002', p1: 10000, p2: 10000, page: 46, imgIdx: 2 },
    { code: 'CT-4003', p1: 16000, p2: 16000, page: 46, imgIdx: 3 },
    { code: 'CT-4004', p1: 24000, p2: 24000, page: 47, imgIdx: 1 },
    { code: 'CT-4005', p1: 22000, p2: 22000, page: 47, imgIdx: 2 },
    { code: 'CT-4006', p1: 7800, p2: 8800, page: 47, imgIdx: 3 },
    { code: 'CT-4007', p1: 13500, p2: 13500, page: 48, imgIdx: 1 },
    { code: 'CT-4008', p1: 13500, p2: 13500, page: 48, imgIdx: 2 },
    { code: 'CT-4009', p1: 7800, p2: 8800, page: 48, imgIdx: 3 },
    { code: 'CT-4010', p1: 7800, p2: 7800, page: 49, imgIdx: 1 },
    { code: 'CT-4011', p1: 8800, p2: 8800, page: 49, imgIdx: 2 },
  ];

  for (const ct of centerTablesWood) {
    const filename = `varina_wood_p${ct.page}_img0${ct.imgIdx}.jpg`;
    await addProduct({
      title: `Varina Center Table ${ct.code} (Solid Saagwood)`,
      sku: `VAR-${ct.code}`,
      slug: `varina-center-table-${ct.code.toLowerCase()}`,
      categoryId: catCenterTables,
      basePrice: ct.p1,
      material: 'SAAGWOOD',
      woodType: 'Solid Saagwood',
      description: `Luxury living room center table crafted from seasoned solid Saagwood with smooth bevelled corners and durable protective finish.`,
      imageFilenames: [filename],
      variants: ct.p1 !== ct.p2 ? [
        { title: '18 x 30 Inches', sku: `VAR-${ct.code}-18X30`, price: ct.p1, size: '18x30 in' },
        { title: '24 x 36 Inches', sku: `VAR-${ct.code}-24X36`, price: ct.p2, size: '24x36 in' },
      ] : undefined,
    });
  }

  const benchesWood = [
    { code: 'BENCH-9001', price: 7000, page: 50, imgIdx: 1 },
    { code: 'BENCH-9002', price: 11400, page: 50, imgIdx: 2 },
    { code: 'BENCH-9003', price: 12000, page: 50, imgIdx: 3 },
    { code: 'BENCH-9004', price: 11200, page: 51, imgIdx: 1 },
    { code: 'BENCH-9005', price: 11200, page: 51, imgIdx: 2 },
    { code: 'BENCH-9006', price: 7600, page: 51, imgIdx: 3 },
  ];

  for (const b of benchesWood) {
    const filename = `varina_wood_p${b.page}_img0${b.imgIdx}.jpg`;
    await addProduct({
      title: `Varina Handcrafted Solid Saagwood ${b.code}`,
      sku: `VAR-${b.code}`,
      slug: `varina-${b.code.toLowerCase()}-saagwood-bench`,
      categoryId: catBenches,
      basePrice: b.price,
      material: 'SAAGWOOD',
      woodType: 'Solid Saagwood',
      description: `Solid Saagwood foyer and dining bench with heavy-duty support legs and ergonomic cushioned seat.`,
      imageFilenames: [filename],
    });
  }

  // =========================================================================
  // SECTION F: 38 DESIGNER BEDS & 38 KABATS (WARDROBES) from PDF 3
  // =========================================================================
  console.log('📦 Importing 38 Luxury Beds and 38 Wardrobes (Kabats)...');

  const bedroomSuites = [
    { bedNum: 101, bed15: 11500, bed18: 13000, kabat15: 16500, kabat18: 18000, page: 2 },
    { bedNum: 102, bed15: 11500, bed18: 13000, kabat15: 16500, kabat18: 18000, page: 3 },
    { bedNum: 103, bed15: 12500, bed18: 14000, kabat15: 16500, kabat18: 18000, page: 4 },
    { bedNum: 104, bed15: 12500, bed18: 14000, kabat15: 16500, kabat18: 18000, page: 5 },
    { bedNum: 105, bed15: 13000, bed18: 14500, kabat15: 16500, kabat18: 18000, page: 6 },
    { bedNum: 106, bed15: 14000, bed18: 15500, kabat15: 16500, kabat18: 18000, page: 7 },
    { bedNum: 107, bed15: 14000, bed18: 15500, kabat15: 16500, kabat18: 18000, page: 8 },
    { bedNum: 108, bed15: 14500, bed18: 16000, kabat15: 16500, kabat18: 18000, page: 9 },
    { bedNum: 109, bed15: 13500, bed18: 15000, kabat15: 16500, kabat18: 18000, page: 10 },
    { bedNum: 111, bed15: 16000, bed18: 17500, kabat15: 20000, kabat18: 21500, isSlider: true, page: 11 },
    { bedNum: 112, bed15: 17500, bed18: 19000, kabat15: 20000, kabat18: 21500, isSlider: true, page: 12 },
    { bedNum: 113, bed15: 16000, bed18: 17500, kabat15: 17000, kabat18: 18500, page: 13 },
    { bedNum: 114, bed15: 14000, bed18: 15500, kabat15: 17000, kabat18: 18500, page: 14 },
    { bedNum: 115, bed15: 16500, bed18: 18000, kabat15: 20000, kabat18: 21500, isSlider: true, page: 15 },
    { bedNum: 116, bed15: 17000, bed18: 18500, kabat15: 17000, kabat18: 18500, page: 16 },
    { bedNum: 117, bed15: 16500, bed18: 18000, kabat15: 22000, kabat18: 23500, isSlider: true, page: 17 },
    { bedNum: 118, bed15: 11500, bed18: 13000, kabat15: 16500, kabat18: 18000, page: 18 },
    { bedNum: 119, bed15: 14000, bed18: 15500, kabat15: 16500, kabat18: 18000, page: 19 },
    { bedNum: 120, bed15: 15500, bed18: 17000, kabat15: 16500, kabat18: 18000, page: 20 },
    { bedNum: 121, bed15: 16500, bed18: 18000, kabat15: 16500, kabat18: 18000, page: 21 },
    { bedNum: 122, bed15: 15500, bed18: 17000, kabat15: 22000, kabat18: 23500, page: 22 },
    { bedNum: 123, bed15: 16500, bed18: 18000, kabat15: 22000, kabat18: 23500, page: 23 },
    { bedNum: 124, bed15: 15500, bed18: 17000, kabat15: 16500, kabat18: 18000, page: 24 },
    { bedNum: 125, bed15: 17000, bed18: 18500, kabat15: 22000, kabat18: 23500, page: 25 },
    { bedNum: 126, bed15: 11500, bed18: 13000, kabat15: 16500, kabat18: 18000, page: 26 },
    { bedNum: 127, bed15: 18000, bed18: 19500, kabat15: 16500, kabat18: 18000, page: 27 },
    { bedNum: 128, bed15: 20000, bed18: 21500, kabat15: 24000, kabat18: 25500, page: 28 },
    { bedNum: 129, bed15: 14000, bed18: 15500, kabat15: 16500, kabat18: 18000, page: 29 },
    { bedNum: 130, bed15: 17000, bed18: 18500, kabat15: 20000, kabat18: 21500, isSlider: true, page: 30 },
    { bedNum: 131, bed15: 13500, bed18: 15000, kabat15: 16500, kabat18: 18000, page: 31 },
    { bedNum: 132, bed15: 12500, bed18: 14000, kabat15: 16500, kabat18: 18000, page: 32 },
    { bedNum: 133, bed15: 18000, bed18: 19500, kabat15: 16500, kabat18: 18000, page: 33 },
    { bedNum: 134, bed15: 16000, bed18: 17500, kabat15: 16500, kabat18: 18000, page: 34 },
    { bedNum: 135, bed15: 18000, bed18: 19500, kabat15: 16500, kabat18: 18000, page: 35 },
    { bedNum: 136, bed15: 17000, bed18: 18500, kabat15: 24000, kabat18: 25500, page: 36 },
    { bedNum: 137, bed15: 17000, bed18: 18500, kabat15: 17000, kabat18: 18500, page: 37 },
    { bedNum: 138, bed15: 17000, bed18: 18500, kabat15: 23000, kabat18: 24500, page: 38 },
    { bedNum: 139, bed15: 17000, bed18: 18500, kabat15: 17000, kabat18: 18500, page: 39 },
  ];

  for (const b of bedroomSuites) {
    const pageStr = b.page < 10 ? '0' + b.page : b.page;
    const bedImg = `varina_bed_kabat_p${pageStr}_img01.jpg`;
    const kabatImg = `varina_bed_kabat_p${pageStr}_img02.jpg`;

    // Add Bed
    await addProduct({
      title: `Varina Luxury Bed-${b.bedNum} (6x5 Double Bed)`,
      sku: `VAR-BED-${b.bedNum}`,
      slug: `varina-luxury-bed-${b.bedNum}`,
      categoryId: catBeds,
      basePrice: b.bed15,
      material: 'ENGINEERED_WOOD',
      dimensions: '6ft x 5ft',
      description: `High-durability designer double bed Bed-${b.bedNum} with reinforced frame, storage option, and premium laminate finish. Supported with ASTAR water-resistant lining.`,
      imageFilenames: [bedImg],
      variants: [
        { title: '15 MM Heavy Board', sku: `VAR-BED-${b.bedNum}-15MM`, price: b.bed15, size: '6x5 (15mm)' },
        { title: '18 MM Extra Heavy Board', sku: `VAR-BED-${b.bedNum}-18MM`, price: b.bed18, size: '6x5 (18mm)' },
      ],
    });

    // Add Kabat (Wardrobe)
    const kabatTitle = b.isSlider
      ? `Varina Slider Kabat-11${b.bedNum % 100 < 10 ? '0' + (b.bedNum % 100) : b.bedNum % 100} Sliding Wardrobe`
      : `Varina Kabat-11${b.bedNum % 100 < 10 ? '0' + (b.bedNum % 100) : b.bedNum % 100} Designer Wardrobe`;

    await addProduct({
      title: kabatTitle,
      sku: `VAR-KABAT-11${b.bedNum}`,
      slug: `varina-kabat-11${b.bedNum}-wardrobe`,
      categoryId: catWardrobes,
      basePrice: b.kabat15,
      material: 'ENGINEERED_WOOD',
      dimensions: b.isSlider ? '6ft x 5ft' : '6ft x 4ft',
      description: `Spacious multi-shelf storage wardrobe with soft-close hinges, hanging rod, and security locker drawer. Treated with anti-fungal ASTAR laminate coating.`,
      imageFilenames: [kabatImg],
      variants: [
        { title: '15 MM Thickness', sku: `VAR-KABAT-11${b.bedNum}-15MM`, price: b.kabat15, size: '15mm Board' },
        { title: '18 MM Thickness', sku: `VAR-KABAT-11${b.bedNum}-18MM`, price: b.kabat18, size: '18mm Board' },
      ],
    });
  }

  // 5 Teapoy / Bedside Tables from PDF 3
  const teapoyModels = [
    { code: 'HDF(CT)-01', price: 3200, img: 'varina_bed_kabat_p02_img03.jpg' },
    { code: 'HDF(CT)-02', price: 3500, img: 'varina_bed_kabat_p04_img03.jpg' },
    { code: 'HDF(CT)-03', price: 3200, img: 'varina_bed_kabat_p05_img03.jpg' },
    { code: 'HDF(CT)-04', price: 3200, img: 'varina_bed_kabat_p06_img03.jpg' },
    { code: 'HDF(CT)-05', price: 3200, img: 'varina_bed_kabat_p07_img03.jpg' },
  ];

  for (const tp of teapoyModels) {
    await addProduct({
      title: `Varina Teapoy ${tp.code} Bedside Table`,
      sku: `VAR-TEAPOY-${tp.code.replace(/[^a-zA-Z0-9]/g, '')}`,
      slug: `varina-teapoy-${tp.code.toLowerCase().replace(/[^a-zA-Z0-9]/g, '-')}`,
      categoryId: catCenterTables,
      basePrice: tp.price,
      material: 'ENGINEERED_WOOD',
      description: `Compact modern 2-drawer bedside teapoy table with smooth gliding drawers and dual tone laminate.`,
      imageFilenames: [tp.img],
    });
  }

  // =========================================================================
  // SECTION G: STAINLESS STEEL, GLASS, SOFAS & JHULLAS from PDF 1
  // =========================================================================
  console.log('📦 Importing Stainless Steel Dining Sets, Sofas, Cumbeds & Metal Jhullas...');

  // SS Dining Sets (Pages 2-13)
  const ssDiningSets = [
    { name: 'Marvel / Civic Chair Glass Dining Set', page: 2, price4: 28500, price6: 38500 },
    { name: 'Fiesta / Platina Chair Glass Dining Set', page: 2, price4: 29500, price6: 39500 },
    { name: 'Nissan / Sweet Chair Glass Dining Set', page: 3, price4: 27500, price6: 37500 },
    { name: 'Orbit / Silver Chair Floral Glass Dining Set', page: 3, price4: 31000, price6: 41000 },
    { name: 'Coral / Platina Chair 1+4 Dining Set', page: 4, price4: 26500, price6: 35500 },
    { name: 'Apple Bite / Civic Chair Glass Dining Set', page: 4, price4: 28000, price6: 38000 },
    { name: 'Kekda Choras / Jet Chair Heavy Dining Set', page: 5, price4: 32500, price6: 44000 },
    { name: 'Topper / Kali Chair 1+4 Dining Set', page: 5, price4: 26000, price6: 34500 },
    { name: 'Flower / Flower Chair Oval Glass Dining Set', page: 6, price4: 33500, price6: 45000 },
    { name: 'D. Dinning / Rocket Chair Glass Dining Set', page: 6, price4: 27000, price6: 36000 },
    { name: 'Lezer Ring / Jet Chair Heavy SS Dining Set', page: 7, price4: 34500, price6: 46500 },
    { name: 'Erena / Jet Chair Rectangular Glass Dining Set', page: 7, price4: 33000, price6: 45000 },
    { name: 'Royal / Kali Chair Stainless Steel Dining Set', page: 8, price4: 28000, price6: 37500 },
    { name: 'Imported / Finger Chair Designer Dining Set', page: 8, price4: 29000, price6: 39000 },
    { name: 'Lenovo Marble / Eagle Chair Luxury Dining Set', page: 9, price4: 42000, price6: 56000 },
    { name: 'Lezer Ring Round Table / Jet Chair Dining Set', page: 10, price4: 38000, price6: 52000 },
    { name: 'Classic Marble / Eagle Chair Suede Dining Set', page: 11, price4: 41000, price6: 54000 },
    { name: 'New Fiesta / Decent Chair Glass Dining Set', page: 12, price4: 31500, price6: 42500 },
    { name: 'Classic / Euro Chair Two-Tone Dining Set', page: 12, price4: 33000, price6: 44000 },
    { name: 'Accord / Candy Chair Glass Dining Set', page: 13, price4: 32000, price6: 43000 },
    { name: 'Citizen / Eagle Chair Heavy Glass Dining Set', page: 13, price4: 31000, price6: 42000 },
  ];

  for (let idx = 0; idx < ssDiningSets.length; idx++) {
    const ds = ssDiningSets[idx];
    const pageStr = ds.page < 10 ? '0' + ds.page : ds.page;
    const filename = `hdf_ss_p${pageStr}_img01.png`;
    await addProduct({
      title: `HDF ${ds.name}`,
      sku: `HDF-DS-${idx + 1}`,
      slug: `hdf-${ds.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      categoryId: catSets,
      basePrice: ds.price4,
      material: 'STAINLESS_STEEL',
      description: `Jindal steel pipe framework with Saint-Gobain toughened designer glass top and premium PU cushioned chairs. Zero-rust guarantee with 3-year structural warranty.`,
      imageFilenames: [filename],
      variants: [
        { title: '1 + 4 Seater Dining Set', sku: `HDF-DS-${idx + 1}-1P4`, price: ds.price4, size: '4-Seater' },
        { title: '1 + 6 Seater Dining Set', sku: `HDF-DS-${idx + 1}-1P6`, price: ds.price6, size: '6-Seater' },
      ],
    });
  }

  // Commercial / Hotel Tables (Pages 16-17)
  const hotelTables = [
    { code: 'HOTEL-1', price: 6500, page: 16 },
    { code: 'HOTEL-2', price: 7200, page: 16 },
    { code: 'HOTEL-3', price: 8500, page: 16 },
    { code: 'HOTEL-4', price: 9200, page: 16 },
    { code: 'HOTEL-5', price: 9800, page: 16 },
    { code: 'HOTEL-6', price: 11000, page: 16 },
    { code: 'HOTEL-7', price: 10500, page: 17 },
    { code: 'HOTEL-8', price: 11800, page: 17 },
    { code: 'CERAMIC-MARBLE-1', price: 14500, page: 17 },
    { code: 'HOTEL-10', price: 8500, page: 17 },
    { code: 'HOTEL-15-BENCH', price: 12500, page: 17 },
    { code: 'HOTEL-100-MESS', price: 21500, page: 17 },
  ];

  for (const ht of hotelTables) {
    const pageStr = ht.page < 10 ? '0' + ht.page : ht.page;
    const filename = `hdf_ss_p${pageStr}_img01.png`;
    await addProduct({
      title: `HDF Commercial Table ${ht.code}`,
      sku: `HDF-${ht.code}`,
      slug: `hdf-commercial-table-${ht.code.toLowerCase()}`,
      categoryId: catTables,
      basePrice: ht.price,
      material: 'STAINLESS_STEEL',
      description: `Industrial-grade Stainless Steel table frame for restaurants, banquet halls, hotels, and institutional mess cafeterias. Ultra-rigid Jindal SS pipes.`,
      imageFilenames: [filename],
    });
  }

  // Metal Jhullas (Pages 18-21)
  const metalJhullas = [
    { name: 'Indoor Jhulla Gajanan', price: 18500, page: 18 },
    { name: 'Reversable Jhulla Stainless Steel', price: 19500, page: 18 },
    { name: 'Flower Jhulla Heavy Cushion', price: 17500, page: 18 },
    { name: 'Indoor Jhulla Orient with Stand', price: 21000, page: 19 },
    { name: 'Jhulla Lotus Hanging Swing', price: 18000, page: 19 },
    { name: 'Jhulla Rajwadi Ornate Swing', price: 22500, page: 19 },
    { name: 'Jhulla Boss Single Cocoon Swing', price: 15500, page: 20 },
    { name: 'Jhulla Sai Verandah Swing', price: 19000, page: 20 },
    { name: 'Jhulla Harmony Velvet Swing', price: 20500, page: 20 },
    { name: 'Jhulla Queen Hanging Hammock', price: 16500, page: 21 },
    { name: 'Jhulla King Single Egg Swing', price: 17500, page: 21 },
    { name: 'Jhulla Prince Compact Swing', price: 14000, page: 21 },
    { name: 'Jhulla Jay Stainless Steel Bench Swing', price: 16000, page: 21 },
  ];

  for (let i = 0; i < metalJhullas.length; i++) {
    const mj = metalJhullas[i];
    const pageStr = mj.page < 10 ? '0' + mj.page : mj.page;
    const filename = `hdf_ss_p${pageStr}_img01.png`;
    await addProduct({
      title: `HDF ${mj.name}`,
      sku: `HDF-JHL-${i + 1}`,
      slug: `hdf-${mj.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      categoryId: catJhullas,
      basePrice: mj.price,
      material: 'STAINLESS_STEEL',
      description: `Heavy gauge stainless steel swing with durable spring suspension, high-density weather-resistant cushions, and anti-slip feet.`,
      imageFilenames: [filename],
    });
  }

  // Sofa Sets & Cumbeds (Pages 22-26)
  const sofasAndCumbeds = [
    { name: 'Damari Sofa Set (3+1+1)', price: 34000, page: 22 },
    { name: 'Honey Sofa Set (3+1+1)', price: 32000, page: 22 },
    { name: 'Interior Sofa Set (3+1+1)', price: 36000, page: 23 },
    { name: 'Phoenix Office Sofa (3 Seater 64x24)', price: 18500, page: 23 },
    { name: 'Mandap Couch Delta (Red Velvet)', price: 21000, page: 24 },
    { name: 'Mandap Couch Solly (White Leatherette)', price: 22500, page: 24 },
    { name: 'Interior Corner Sectional Sofa', price: 42000, page: 25 },
    { name: 'Interior Sofa-Cum-Bed with Pullout', price: 28000, page: 25 },
    { name: 'Toral Cumbed with Companion Chair', price: 31000, page: 25 },
    { name: 'Viva Cumbed Hydraulic Folding Bed', price: 26000, page: 26 },
    { name: 'Radhe Cumbed Tri-Fold Guest Bed', price: 24000, page: 26 },
    { name: 'Damri Cumbed Heavy Bolster Cushion', price: 27500, page: 26 },
  ];

  for (let i = 0; i < sofasAndCumbeds.length; i++) {
    const sc = sofasAndCumbeds[i];
    const pageStr = sc.page < 10 ? '0' + sc.page : sc.page;
    const filename = `hdf_ss_p${pageStr}_img01.png`;
    await addProduct({
      title: `HDF ${sc.name}`,
      sku: `HDF-SOFA-${i + 1}`,
      slug: `hdf-${sc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      categoryId: catSofas,
      basePrice: sc.price,
      material: 'STAINLESS_STEEL',
      description: `Robust stainless steel tubular frame with high-density U-Foam cushioning and heavy-duty Jacquard/Leatherette upholstery fabric.`,
      imageFilenames: [filename],
    });
  }

  // Metal Beds & Folding Beds (Pages 27-28)
  const metalBeds = [
    { name: 'Palang Dil (6 x 2.5 ft Single Bed)', price: 6800, page: 27 },
    { name: 'Palang Shine (6 x 2.5 ft Modern Bed)', price: 7200, page: 27 },
    { name: 'Setty (6 x 2.5 ft Steel Diwan)', price: 6200, page: 27 },
    { name: 'Palang Dil (6 x 4 ft Semi-Double Bed)', price: 9200, page: 27 },
    { name: 'Elegant (6 x 5 ft) Steel Folding Bed', price: 11500, page: 28 },
    { name: 'Amrit (6 x 5 ft) Heavy Folding Bed', price: 12000, page: 28 },
    { name: 'Miracle (6 x 5 ft) Double Folding Bed', price: 12500, page: 28 },
    { name: 'Star Box Bed (6 x 5 ft) with Storage', price: 15500, page: 28 },
  ];

  for (let i = 0; i < metalBeds.length; i++) {
    const mb = metalBeds[i];
    const pageStr = mb.page < 10 ? '0' + mb.page : mb.page;
    const filename = `hdf_ss_p${pageStr}_img01.png`;
    await addProduct({
      title: `HDF ${mb.name}`,
      sku: `HDF-BED-${i + 1}`,
      slug: `hdf-${mb.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      categoryId: catBeds,
      basePrice: mb.price,
      material: 'STAINLESS_STEEL',
      description: `Stainless steel and engineered ply heavy bed frame. Easy folding mechanisms, zero termite risk, and lifetime frame durability.`,
      imageFilenames: [filename],
    });
  }

  // Designer Glass Center Tables (Pages 29-30)
  const glassCenterTables = [
    { name: '4-in-1 Center Table with 4 Stools', price: 14500, page: 29 },
    { name: 'Alto Butterfly Printed Glass Center Table', price: 8500, page: 29 },
    { name: 'Shahi 2-in-1 Center Table Set', price: 11000, page: 29 },
    { name: 'Floral 2-in-1 Nesting Center Table', price: 10500, page: 29 },
    { name: 'Fiesta Slotted Glass Center Table', price: 7800, page: 30 },
    { name: 'Maruti Curve Leg Glass Table', price: 7200, page: 30 },
    { name: 'Rimjim Pattern Printed Center Table', price: 7500, page: 30 },
    { name: 'Krishna Rose Printed Center Table', price: 7400, page: 30 },
    { name: 'Avita Rolling Castor Glass Table', price: 8800, page: 30 },
    { name: 'Leo Ring Base Designer Center Table', price: 8200, page: 30 },
  ];

  for (let i = 0; i < glassCenterTables.length; i++) {
    const gct = glassCenterTables[i];
    const pageStr = gct.page < 10 ? '0' + gct.page : gct.page;
    const filename = `hdf_ss_p${pageStr}_img01.png`;
    await addProduct({
      title: `HDF ${gct.name}`,
      sku: `HDF-CT-${i + 1}`,
      slug: `hdf-${gct.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      categoryId: catCenterTables,
      basePrice: gct.price,
      material: 'GLASS_STEEL',
      description: `Saint-Gobain designer printed glass with laser-cut stainless steel supports and bottom magazine rack.`,
      imageFilenames: [filename],
    });
  }

  console.log(`\n🎉 SUCCESS: Finished Ingesting All Products!`);
  console.log(`📊 Total Products Ingested: ${totalProductsAdded}`);
  console.log(`📊 Total Product Variants Created: ${totalVariantsAdded}`);
}

importAllCatalogProducts()
  .catch((e) => {
    console.error('Ingestion failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
