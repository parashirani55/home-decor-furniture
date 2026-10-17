import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting dynamic ingestion of Varina Furniture Catalogues from PDF into MySQL...');

  // 1. Fetch or create all required categories
  const categoriesToEnsure = [
    { name: 'Dining Chairs', slug: 'dining-chairs', description: 'Handcrafted solid Saagwood dining chairs with ergonomic lumbar support.' },
    { name: 'Dining Tables', slug: 'dining-tables', description: 'Masterfully carved solid Saagwood and teak dining tables and designer frames.' },
    { name: 'Dining Sets', slug: 'dining-sets', description: 'Complete 4-seater and 6-seater solid wood and stainless steel luxury dining ensembles.' },
    { name: 'Jhullas & Swings', slug: 'jhullas', description: 'Traditional royal handcrafted wooden and stainless steel swings with heavy brass fittings.' },
    { name: 'Center & Coffee Tables', slug: 'center-tables', description: 'Handcrafted solid timber and toughened glass coffee tables and accent teapoys.' },
    { name: 'Benches', slug: 'benches', description: 'Solid wood entryway and dining settees crafted with authentic mortise-and-tenon joinery.' },
    { name: 'Beds & Bedroom', slug: 'beds', description: 'Handcrafted luxury beds with 15mm & 18mm Astar options, hydraulic storage, and designer headboards.' },
    { name: 'Wardrobes & Storage', slug: 'wardrobes', description: 'Architectural sliding and hinged wardrobes (Kabat) tailored with premium laminates.' },
    { name: 'Sofas & Sectionals', slug: 'sofas', description: 'Heavy-gauge stainless steel and hardwood framed sofas, cumbeds, and office settees.' },
  ];

  const categoryMap = new Map();

  for (const cat of categoriesToEnsure) {
    const existing = await prisma.category.findUnique({ where: { slug: cat.slug } });
    if (existing) {
      categoryMap.set(cat.slug, existing.id);
    } else {
      const created = await prisma.category.create({
        data: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          isActive: true,
        },
      });
      categoryMap.set(cat.slug, created.id);
    }
  }

  console.log('✅ Categories ready:', Array.from(categoryMap.keys()));

  // 2. Build full products catalogue from the 3 PDF documents
  const productsData = [];

  // -------------------------------------------------------------
  // A. SOLID SAAGWOOD DINING CHAIRS (PDF 1: C-5001 to C-5060)
  // -------------------------------------------------------------
  const chairsList = [
    { code: 'C-5001', price: 6000, img: 'varina_wood_p02_img01.jpg', note: 'Standard Saagwood Frame with Cream Cushion' },
    { code: 'C-5001-KK', price: 6400, img: 'varina_wood_p02_img02.jpg', note: 'Kaju Katri Curved Armrest Edition in Aged Saagwood' },
    { code: 'C-5003', price: 8200, img: 'varina_wood_p02_img03.jpg', note: 'High-Back Dual-Tone Upholstered Saagwood Chair' },
    { code: 'C-5004', price: 8400, img: 'varina_wood_p03_img01.jpg', note: 'Tufted Wingback Dining Chair with Solid Timber Legs' },
    { code: 'C-5005', price: 6200, img: 'varina_wood_p03_img02.jpg', note: 'Minimalist Ladder-Back Saagwood Dining Chair' },
    { code: 'C-5006', price: 6200, img: 'varina_wood_p03_img03.jpg', note: 'Tall Slat-Back Heritage Dining Chair' },
    { code: 'C-5007', price: 10000, img: 'varina_wood_p04_img01.jpg', note: 'Imperial Royal Armchair in Aged Solid Saagwood' },
    { code: 'C-5008', price: 8000, img: 'varina_wood_p04_img02.jpg', note: 'Sculpted Curved-Arm Modern Dining Chair' },
    { code: 'C-5009', price: 6400, img: 'varina_wood_p04_img03.jpg', note: 'Classic Slatted Dining Chair with Sage Green Fabric' },
    { code: 'C-5010', price: 7000, img: 'varina_wood_p05_img01.jpg', note: 'Tapered Spindle-Back Saagwood Chair' },
    { code: 'C-5011', price: 5200, img: 'varina_wood_p05_img02.jpg', note: 'Horizontal Louvered Heritage Chair' },
    { code: 'C-5012', price: 5200, img: 'varina_wood_p05_img03.jpg', note: 'Triple-Rail Back Dining Chair' },
    { code: 'C-5013', price: 5200, img: 'varina_wood_p06_img01.jpg', note: 'Vertical Slatted Solid Saagwood Chair' },
    { code: 'C-5014', price: 5800, img: 'varina_wood_p06_img02.jpg', note: 'Fluted Backrest Artisan Crafted Chair' },
    { code: 'C-5015', price: 6600, img: 'varina_wood_p06_img03.jpg', note: 'Crown-Arched Carved Dining Chair' },
    { code: 'C-5016', price: 5200, img: 'varina_wood_p07_img01.jpg', note: 'Spindle-Rail Warm Honey Saagwood Chair' },
    { code: 'C-5017', price: 6000, img: 'varina_wood_p07_img02.jpg', note: 'Scandinavian Low-Profile Armchair' },
    { code: 'C-5018', price: 6800, img: 'varina_wood_p07_img03.jpg', note: 'Royal Sapphire Velvet Upholstered Dining Chair' },
    { code: 'C-5019', price: 8400, img: 'varina_wood_p08_img01.jpg', note: 'Nordic Contoured Upholstered Dining Chair' },
    { code: 'C-5020', price: 8800, img: 'varina_wood_p08_img02.jpg', note: 'Regal Cabriole Leg Velvet Host Chair' },
    { code: 'C-5021', price: 8400, img: 'varina_wood_p08_img03.jpg', note: 'Mid-Century A-Frame Textured Dining Chair' },
    { code: 'C-5022', price: 7600, img: 'varina_wood_p09_img01.jpg', note: 'High-Ergonomic Cream Velvet Backrest Chair' },
    { code: 'C-5023', price: 6800, img: 'varina_wood_p09_img02.jpg', note: 'Slim Profile Warm Honey Dining Chair' },
    { code: 'C-5024', price: 6800, img: 'varina_wood_p09_img03.jpg', note: 'Charcoal Linen Upholstered Curved Arm Chair' },
    { code: 'C-5025', price: 8800, img: 'varina_wood_p10_img01.jpg', note: 'Victorian Tufted Accent Dining Chair' },
    { code: 'C-5026', price: 8400, img: 'varina_wood_p10_img02.jpg', note: 'Contemporary Crown Cutout Accent Chair' },
    { code: 'C-5027', price: 6800, img: 'varina_wood_p10_img03.jpg', note: 'Curved Barrel Back Leatherette Dining Chair' },
    { code: 'C-5028', price: 8600, img: 'varina_wood_p11_img01.jpg', note: 'Executive Splayed Leg Dining Armchair' },
    { code: 'C-5029', price: 6000, img: 'varina_wood_p11_img02.jpg', note: 'Classic Slat Back Walnut Satin Chair' },
    { code: 'C-5030', price: 8000, img: 'varina_wood_p11_img03.jpg', note: 'Low-Slung Curved Backrest Modern Chair' },
    { code: 'C-5031', price: 8400, img: 'varina_wood_p12_img01.jpg', note: 'Flared-Wing Cream Upholstered Chair' },
    { code: 'C-5032', price: 8400, img: 'varina_wood_p12_img02.jpg', note: 'Armrest Host Dining Chair with Satin Finish' },
    { code: 'C-5033', price: 8200, img: 'varina_wood_p12_img03.jpg', note: 'Contemporary Gold-Tip Leg Dining Chair' },
    { code: 'C-5034', price: 6000, img: 'varina_wood_p13_img01.jpg', note: 'Grid-Ladder Back Heritage Dining Chair' },
    { code: 'C-5035', price: 8400, img: 'varina_wood_p13_img02.jpg', note: 'French Cabriole Leg Cream Velvet Chair' },
    { code: 'C-5036', price: 7600, img: 'varina_wood_p13_img03.jpg', note: 'Channel-Tufted Leatherette Dining Chair' },
    { code: 'C-5037', price: 6000, img: 'varina_wood_p14_img01.jpg', note: 'Sapphire Blue Vertical Quilted Dining Chair' },
    { code: 'C-5038', price: 9000, img: 'varina_wood_p14_img02.jpg', note: 'Deep Tub Wrap-Around Dining Chair' },
    { code: 'C-5039', price: 5800, img: 'varina_wood_p14_img03.jpg', note: 'Navy Leatherette Tapered Dining Chair' },
    { code: 'C-5040', price: 7200, img: 'varina_wood_p15_img01.jpg', note: 'Cane Rattan Back Heritage Saagwood Chair' },
    { code: 'C-5041', price: 5200, img: 'varina_wood_p15_img02.jpg', note: 'X-Cross Back Vintage Bistro Dining Chair' },
    { code: 'C-5042', price: 8400, img: 'varina_wood_p15_img03.jpg', note: 'Fluted Tapered Leg Belgian Linen Chair' },
    { code: 'C-5043', price: 6800, img: 'varina_wood_p16_img01.jpg', note: 'Sleek Tan Leatherette Dining Chair' },
    { code: 'C-5044', price: 7400, img: 'varina_wood_p16_img02.jpg', note: 'Scalloped Shell White Upholstered Dining Chair' },
    { code: 'C-5045', price: 7600, img: 'varina_wood_p16_img03.jpg', note: 'Low-Profile Tub Mustard Velvet Chair' },
    { code: 'C-5046', price: 5200, img: 'varina_wood_p17_img01.jpg', note: 'Traditional Spindle Back Natural Wood Chair' },
    { code: 'C-5047', price: 7400, img: 'varina_wood_p17_img02.jpg', note: 'Cream Velvet Contemporary Dining Chair' },
    { code: 'C-5048', price: 8600, img: 'varina_wood_p17_img03.jpg', note: 'Italian Minimalist Curved Backrest Chair' },
    { code: 'C-5049', price: 5800, img: 'varina_wood_p18_img01.jpg', note: 'Square-Rail Back Modern Dining Chair' },
    { code: 'C-5050', price: 5000, img: 'varina_wood_p18_img02.jpg', note: 'Slat-Rail Natural Saagwood Dining Chair' },
    { code: 'C-5051', price: 5000, img: 'varina_wood_p18_img03.jpg', note: 'Ladder-Rail Compact Dining Chair' },
    { code: 'C-5052', price: 5000, img: 'varina_wood_p19_img01.jpg', note: 'Double-Rail Natural Finish Dining Chair' },
    { code: 'C-5053', price: 7600, img: 'varina_wood_p19_img02.jpg', note: 'Sage Green Contoured Velvet Dining Chair' },
    { code: 'C-5054', price: 6400, img: 'varina_wood_p19_img03.jpg', note: 'Horseshoe Curved Back Accent Dining Chair' },
    { code: 'C-5055', price: 8000, img: 'varina_wood_p20_img01.jpg', note: 'High-Back Beige Textured Dining Chair' },
    { code: 'C-5056', price: 7800, img: 'varina_wood_p20_img02.jpg', note: 'Parson Classic Heritage Dining Chair' },
    { code: 'C-5057', price: 8400, img: 'varina_wood_p20_img03.jpg', note: 'Ornate Carved Crown Heritage Dining Chair' },
    { code: 'C-5058', price: 7600, img: 'varina_wood_p21_img01.jpg', note: 'Seafoam Oval-Back Velvet Dining Chair' },
    { code: 'C-5059', price: 6400, img: 'varina_wood_p21_img02.jpg', note: 'Minimalist Natural Saagwood Frame Chair' },
    { code: 'C-5060', price: 7800, img: 'varina_wood_p21_img03.jpg', note: 'Rose Quartz Velvet Curved Back Chair' },
  ];

  for (const c of chairsList) {
    const sku = `HDF-${c.code}`;
    const slug = `varina-saagwood-chair-${c.code.toLowerCase()}`;
    const title = `Varina Handcrafted Saagwood Dining Chair (${c.code})`;
    const price = c.price;
    const imgUrl = `/uploads/catalog/${c.img}`;

    productsData.push({
      title,
      slug,
      sku,
      categorySlug: 'dining-chairs',
      basePrice: price,
      salePrice: price > 6000 ? price - 400 : null,
      material: 'SAAGWOOD',
      woodType: '100% Solid Aged Saagwood (Teakwood)',
      finish: 'Available in Polish Shades 9 through 14 (Natural Teak to Dark Walnut)',
      dimensions: '19in W x 21in D x 38in H (Seat Height: 18in)',
      shortDescription: `${c.note}. 100% solid aged Saagwood timber crafted by master Jaipur artisans.`,
      description: `Authentic Varina luxury dining chair model ${c.code}. Masterfully constructed from seasoned solid Saagwood with precision tenon-and-mortise joints. Features high-resilience ergonomic cushioning, stain-resistant upholstery, and hand-rubbed Italian polish. Backed by our 5-year solid wood structural warranty.`,
      warrantyYears: 5,
      isFeatured: ['C-5001-KK', 'C-5007', 'C-5018', 'C-5040'].includes(c.code),
      isBestseller: ['C-5001', 'C-5004', 'C-5020', 'C-5048'].includes(c.code),
      isNewArrival: ['C-5053', 'C-5058', 'C-5060'].includes(c.code),
      image: imgUrl,
      variants: [
        {
          sku: `${sku}-HONEY`,
          title: 'Honey Satin Polish (Shade 11)',
          finish: 'Honey Satin (Shade 11)',
          price: price,
        },
        {
          sku: `${sku}-WALNUT`,
          title: 'Dark Walnut Polish (Shade 9)',
          finish: 'Dark Walnut (Shade 9)',
          price: price,
        },
        {
          sku: `${sku}-EBONY`,
          title: 'Royal Ebony Polish (Shade 13)',
          finish: 'Royal Ebony (Shade 13)',
          price: price + 200,
        },
      ],
    });
  }

  // -------------------------------------------------------------
  // B. SOLID SAAGWOOD DINING TABLES & FRAMES (PDF 1: Pages 22-30)
  // -------------------------------------------------------------
  const tablesList = [
    { frame: 'FRAME-6001', p4x3: 11000, p5x3: 12000, img: 'varina_wood_p22_img01.jpg', style: 'Tapered Modern Leg Frame' },
    { frame: 'FRAME-6002', p4x3: 13000, p5x3: 14000, img: 'varina_wood_p22_img02.jpg', style: 'Chunky Square-Leg Robust Frame' },
    { frame: 'FRAME-6003', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p22_img03.jpg', style: 'Angled Splay-Leg Contemporary Frame' },
    { frame: 'FRAME-6004', p4x3: 11400, p5x3: 12400, img: 'varina_wood_p23_img01.jpg', style: 'Fluted Spindle Leg Frame' },
    { frame: 'FRAME-6005', p4x3: 11400, p5x3: 12400, img: 'varina_wood_p23_img02.jpg', style: 'Clean Architectural Frame' },
    { frame: 'FRAME-6007', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p23_img03.jpg', style: 'Carved Royal Foot Heritage Frame' },
    { frame: 'FRAME-6008', p4x3: 16000, p5x3: 16000, img: 'varina_wood_p24_img01.jpg', style: 'Sculptural X-Pedestal Center Trestle' },
    { frame: 'FRAME-6009', p4x3: 14000, p5x3: 14000, img: 'varina_wood_p24_img02.jpg', style: 'Sculpted Wishbone Pedestal Frame' },
    { frame: 'FRAME-6010', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p24_img03.jpg', style: 'Stepped Capital Column Leg Frame' },
    { frame: 'FRAME-6011', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p25_img01.jpg', style: 'Turned Pillar Cabriole Leg Frame' },
    { frame: 'FRAME-6012', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p25_img02.jpg', style: 'Slat-Apron Heavy Timber Frame' },
    { frame: 'FRAME-6013', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p25_img03.jpg', style: 'French Queen Anne Curved Leg Frame' },
    { frame: 'FRAME-6014', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p26_img01.jpg', style: 'Queen Anne Classical Dining Frame with Top' },
    { frame: 'FRAME-6015', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p26_img02.jpg', style: 'Chunky Column Parson Dining Table Frame' },
    { frame: 'FRAME-6016', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p26_img03.jpg', style: 'Architectural Beam Frame' },
    { frame: 'FRAME-6017', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p27_img01.jpg', style: 'Classical Block Column Table Frame' },
    { frame: 'FRAME-6018', p4x3: 19000, p5x3: 19000, img: 'varina_wood_p27_img02.jpg', style: 'Dual Cross-Trestle Architectural Pedestal' },
    { frame: 'FRAME-6019', p4x3: 15000, p5x3: 15000, img: 'varina_wood_p27_img03.jpg', style: 'Chevron Dynamic Pedestal Center Table' },
    { frame: 'FRAME-6020', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p28_img01.jpg', style: 'Regal Ornate Claw Foot Table Frame' },
    { frame: 'FRAME-6021', p4x3: 24000, p5x3: 24000, img: 'varina_wood_p28_img02.jpg', style: 'Heritage Tambour Column Pedestal Table' },
    { frame: 'FRAME-6022', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p29_img01.jpg', style: 'Turned Spindle Pillar Table Frame' },
    { frame: 'FRAM-6023', p4x3: 13000, p5x3: 13800, img: 'varina_wood_p29_img02.jpg', style: 'Minimalist Square Timber Dining Frame' },
    { frame: 'FRAM-6024', p4x3: 11400, p5x3: 12400, img: 'varina_wood_p29_img03.jpg', style: 'Nordic Clean Splayed Frame' },
    { frame: 'FRAME-6025', p4x3: 11400, p5x3: 12400, img: 'varina_wood_p30_img01.jpg', style: 'Tapered Nordic Saagwood Frame' },
  ];

  for (const t of tablesList) {
    const sku = `HDF-${t.frame.replace(/\s+/g, '-')}`;
    const slug = `varina-saagwood-dining-table-${t.frame.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const title = `Varina Handcrafted Saagwood Dining Table Frame (${t.frame})`;
    const imgUrl = `/uploads/catalog/${t.img}`;

    productsData.push({
      title,
      slug,
      sku,
      categorySlug: 'dining-tables',
      basePrice: t.p4x3,
      salePrice: null,
      material: 'SAAGWOOD',
      woodType: '100% Solid Aged Saagwood',
      finish: 'Hand-Rubbed Polish (Warm Walnut / Antique Honey / Natural Matte)',
      dimensions: '4ft L x 3ft W x 30in H (Available up to 5ft L x 3ft W)',
      shortDescription: `${t.style} crafted from 100% solid aged Saagwood. Compatible with glass, ceramic, and wooden tops.`,
      description: `Solid Saagwood dining table frame ${t.frame}. Engineered to support heirloom granite, Italian marble, or solid wood table surfaces. Handcrafted with kiln-dried timber and termite-resistant seasoning.`,
      warrantyYears: 5,
      isFeatured: ['FRAME-6008', 'FRAME-6018', 'FRAME-6021'].includes(t.frame),
      isBestseller: ['FRAME-6001', 'FRAME-6002', 'FRAME-6011'].includes(t.frame),
      isNewArrival: ['FRAME-6019', 'FRAME-6025'].includes(t.frame),
      image: imgUrl,
      variants: [
        {
          sku: `${sku}-4X3-FRAME`,
          title: '4x3 Feet Frame Only (4-Seater)',
          size: '4x3 ft',
          price: t.p4x3,
        },
        {
          sku: `${sku}-5X3-FRAME`,
          title: '5x3 Feet Frame Only (6-Seater)',
          size: '5x3 ft',
          price: t.p5x3,
        },
        {
          sku: `${sku}-4X3-COMPLETE`,
          title: '4x3 Feet Frame + Designer Top (+₹4,800)',
          size: '4x3 ft Complete',
          price: t.p4x3 + 4800,
        },
        {
          sku: `${sku}-5X3-COMPLETE`,
          title: '5x3 Feet Frame + Designer Top (+₹6,000)',
          size: '5x3 ft Complete',
          price: t.p5x3 + 6000,
        },
      ],
    });
  }

  // -------------------------------------------------------------
  // C. COMPLETE SOLID SAAGWOOD DINING SETS (PDF 1: Pages 31-41)
  // -------------------------------------------------------------
  const diningSets = [
    {
      code: 'DSET-6011-5014',
      name: 'Varina Heritage Royal Saagwood Dining Ensemble',
      p4: 41000,
      p6: 54400,
      chair: 'HDF(C)-5014 (₹5,800)',
      table: 'HDF(T)-6011 (₹13,000 / ₹13,800)',
      benchPrice: 11400,
      img: 'varina_wood_p31_img01.jpg',
    },
    {
      code: 'DSET-6007-5011',
      name: 'Varina Artisan Fluted Saagwood Dining Ensemble',
      p4: 38600,
      p6: 51000,
      chair: 'HDF(C)-5011 (₹5,200)',
      table: 'HDF(T)-6007 (₹13,000 / ₹13,800)',
      img: 'varina_wood_p32_img01.jpg',
    },
    {
      code: 'DSET-6003-5009',
      name: 'Varina Sovereign Slat-Back Dining Set',
      p4: 43400,
      p6: 58200,
      chair: 'HDF(C)-5009 (₹6,400)',
      table: 'HDF(T)-6003 (₹13,000 / ₹13,800)',
      img: 'varina_wood_p33_img01.jpg',
    },
    {
      code: 'DSET-6005-5013',
      name: 'Varina Modernist Slatted Saagwood Dining Set',
      p4: 37000,
      p6: 49600,
      chair: 'HDF(C)-5013 (₹5,200)',
      table: 'HDF(T)-6005 (₹11,400 / ₹12,400)',
      img: 'varina_wood_p34_img01.jpg',
    },
    {
      code: 'DSET-6001-5001-KK',
      name: 'Varina Kaju Katri Curve-Arm Luxury Dining Set',
      p4: 41400,
      p6: 56400,
      chair: 'HDF(C)-5001 Kaju Katri (₹6,400)',
      table: 'HDF(T)-6001 (₹11,000 / ₹12,000)',
      img: 'varina_wood_p35_img01.jpg',
    },
    {
      code: 'DSET-6002-5001-TEAL',
      name: 'Varina Emerald Teal Kaju Katri 4/6 Seater Dining Set',
      p4: 43400,
      p6: 58400,
      chair: 'HDF(C)-5001 Teal Velvet (₹6,400)',
      table: 'HDF(T)-6002 (₹13,000 / ₹14,000)',
      img: 'varina_wood_p36_img01.jpg',
    },
    {
      code: 'DSET-6012-5014',
      name: 'Varina Walnut Satin 4/6 Seater Dining Set',
      p4: 41000,
      p6: 54600,
      chair: 'HDF(C)-5014 (₹5,800)',
      table: 'HDF(T)-6012 (₹13,000 / ₹13,800)',
      img: 'varina_wood_p37_img01.jpg',
    },
    {
      code: 'DSET-6008-5008',
      name: 'Varina Imperial X-Pedestal Luxury Dining Ensemble',
      p4: 52800,
      p6: 70000,
      chair: 'HDF(C)-5008 (₹8,000)',
      table: 'HDF(T)-6008 (₹16,000 / ₹16,000)',
      img: 'varina_wood_p38_img01.jpg',
    },
    {
      code: 'DSET-6002-5010',
      name: 'Varina Amber Velvet 4/6 Seater Dining Set',
      p4: 45800,
      p6: 62000,
      chair: 'HDF(C)-5010 (₹7,000)',
      table: 'HDF(T)-6002 (₹13,000 / ₹14,000)',
      img: 'varina_wood_p39_img01.jpg',
    },
    {
      code: 'DSET-6002-5004',
      name: 'Varina Cream Velvet Tufted Luxury Dining Set',
      p4: 51400,
      p6: 70400,
      chair: 'HDF(C)-5004 (₹8,400)',
      table: 'HDF(T)-6002 (₹13,000 / ₹14,000)',
      img: 'varina_wood_p40_img01.jpg',
    },
    {
      code: 'DSET-6004-5012',
      name: 'Varina Warm Natural Timber 4/6 Seater Dining Set',
      p4: 37000,
      p6: 49600,
      chair: 'HDF(C)-5012 (₹5,200)',
      table: 'HDF(T)-6004 (₹11,400 / ₹12,400)',
      img: 'varina_wood_p41_img01.jpg',
    },
  ];

  for (const ds of diningSets) {
    const sku = `HDF-${ds.code}`;
    const slug = `varina-${ds.code.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const imgUrl = `/uploads/catalog/${ds.img}`;

    productsData.push({
      title: ds.name,
      slug,
      sku,
      categorySlug: 'dining-sets',
      basePrice: ds.p4,
      salePrice: ds.p4 - 1500,
      material: 'SAAGWOOD',
      woodType: '100% Solid Aged Saagwood',
      finish: 'Warm Walnut & Italian PU Satin Finish',
      dimensions: '4-Seater (4x3 ft Table) / 6-Seater (5x3 ft Table)',
      shortDescription: `Complete dining ensemble featuring ${ds.table} and ${ds.chair}. Optional bench configuration available.`,
      description: `${ds.name}. Crafted from genuine seasoned solid Saagwood timber. Includes dining table with reinforced framing and masterfully cushioned dining chairs. Comes with 5-year structural warranty and doorstep installation.`,
      warrantyYears: 5,
      isFeatured: true,
      isBestseller: ['DSET-6011-5014', 'DSET-6008-5008', 'DSET-6001-5001-KK'].includes(ds.code),
      isNewArrival: false,
      image: imgUrl,
      variants: [
        {
          sku: `${sku}-4SEATER`,
          title: '4-Seater Dining Set (Table + 4 Chairs)',
          size: '4-Seater (4x3 ft)',
          price: ds.p4,
        },
        {
          sku: `${sku}-6SEATER`,
          title: '6-Seater Dining Set (Table + 6 Chairs)',
          size: '6-Seater (5x3 ft)',
          price: ds.p6,
        },
        ...(ds.benchPrice
          ? [
              {
                sku: `${sku}-BENCH-SET`,
                title: '4-Seater + Bench Ensemble (Table + 2 Chairs + Bench)',
                size: '4-Seater + Bench',
                price: ds.p4 + ds.benchPrice - 1000,
              },
            ]
          : []),
      ],
    });
  }

  // -------------------------------------------------------------
  // D. SOLID SAAGWOOD JHULLAS & SWINGS (PDF 1: Pages 42-45)
  // -------------------------------------------------------------
  const jhullasList = [
    { code: 'JHULLA-10001', price: 35000, img: 'varina_wood_p42_img01.jpg', title: 'Varina Royal Stand Jhulla in Aged Saagwood (4 Foot)' },
    { code: 'JHULLA-10002', price: 24800, img: 'varina_wood_p42_img02.jpg', title: 'Varina Royal Blue Cushion Hanging Jhulla (4 Foot)' },
    { code: 'JHULLA-10003', price: 25600, img: 'varina_wood_p42_img03.jpg', title: 'Varina Medallion Heritage Carved Swing (4 Foot)' },
    { code: 'JHULLA-10004', price: 23800, img: 'varina_wood_p43_img01.jpg', title: 'Varina Slatted Backrest Indoor Hanging Swing (4 Foot)' },
    { code: 'JHULLA-10005', price: 23800, img: 'varina_wood_p43_img02.jpg', title: 'Varina Minimalist Floating Indoor Jhulla (4 Foot)' },
    { code: 'JHULLA-10006', price: 23000, img: 'varina_wood_p43_img03.jpg', title: 'Varina Slatted Plinth Saagwood Swing (4 Foot)' },
    { code: 'JHULLA-10007', price: 23000, img: 'varina_wood_p44_img01.jpg', title: 'Varina Geometric Frame Hanging Swing (4 Foot)' },
    { code: 'JHULLA-10008', price: 27000, img: 'varina_wood_p44_img02.jpg', title: 'Varina Diamond Tufted Backrest Swing (4 Foot)' },
    { code: 'JHULLA-10009', price: 23000, img: 'varina_wood_p44_img03.jpg', title: 'Varina Low-Slung Contemporary Jhulla (4 Foot)' },
    { code: 'JHULLA-10010', price: 24000, img: 'varina_wood_p45_img01.jpg', title: 'Varina Cane Lattice Backrest Heritage Jhulla (4 Foot)' },
  ];

  for (const j of jhullasList) {
    const sku = `HDF-${j.code}`;
    const slug = `varina-jhulla-${j.code.toLowerCase()}`;
    const imgUrl = `/uploads/catalog/${j.img}`;

    productsData.push({
      title: j.title,
      slug,
      sku,
      categorySlug: 'jhullas',
      basePrice: j.price,
      salePrice: j.price - 1000,
      material: 'SAAGWOOD',
      woodType: '100% Solid Aged Saagwood',
      finish: 'Warm Teak Antique Gloss / Satin Finish with Heavy Brass Hooks',
      dimensions: '4 Foot (48in L x 24in D x 24in H)',
      shortDescription: `Handcrafted 4-foot solid Saagwood traditional indoor swing with high-density foam seating and solid brass hanging links.`,
      description: `${j.title}. Crafted in authentic Gujarat and Rajasthan woodworking tradition. Built with seasoned solid Saagwood capable of supporting up to 400kg. Includes forged brass ceiling hooks, heavy chain link set, and premium velvet/linen bolster cushions.`,
      warrantyYears: 5,
      isFeatured: ['JHULLA-10001', 'JHULLA-10003', 'JHULLA-10008'].includes(j.code),
      isBestseller: ['JHULLA-10001', 'JHULLA-10002'].includes(j.code),
      isNewArrival: ['JHULLA-10010'].includes(j.code),
      image: imgUrl,
      variants: [
        {
          sku: `${sku}-4FT-SWING`,
          title: '4 Foot Swing with Brass Chains',
          size: '4 Foot',
          price: j.price,
        },
        {
          sku: `${sku}-4FT-STAND`,
          title: '4 Foot Swing + Matching Solid Wood Free-Standing Arch (+₹12,000)',
          size: '4 Foot with Stand',
          price: j.price + 12000,
        },
      ],
    });
  }

  // -------------------------------------------------------------
  // E. SOLID SAAGWOOD CENTER TABLES & TEAPOYS (PDF 1: Pages 46-49)
  // -------------------------------------------------------------
  const centerTables = [
    { code: 'CENTER-TABLE-4001', p18x30: 9000, p24x36: 10000, img: 'varina_wood_p46_img01.jpg', title: 'Varina Slatted Magazine Shelf Center Table' },
    { code: 'CENTER-TABLE-4002', p18x30: 10000, p24x36: 10000, img: 'varina_wood_p46_img02.jpg', title: 'Varina Round Splay-Leg Center Table' },
    { code: 'CENTER-TABLE-4003', p18x30: 16000, p24x36: 16000, img: 'varina_wood_p46_img03.jpg', title: 'Varina Glass-Top Cross-Leg Carved Coffee Table' },
    { code: 'CENTER-TABLE-4004', p18x30: 24000, p24x36: 24000, img: 'varina_wood_p47_img01.jpg', title: 'Varina Chunky Square Deck Center Table' },
    { code: 'CENTER-TABLE-4005', p18x30: 22000, p24x36: 22000, img: 'varina_wood_p47_img02.jpg', title: 'Varina Circular Inlay Accent Coffee Table' },
    { code: 'CENTER-TABLE-4006', p18x30: 7800, p24x36: 8800, img: 'varina_wood_p47_img03.jpg', title: 'Varina Sled-Base Coffee Table with Inset Top' },
    { code: 'CENTER-TABLE-4007', p18x30: 13500, p24x36: 13500, img: 'varina_wood_p48_img01.jpg', title: 'Varina Fluted Tambour Accent Console Table' },
    { code: 'CENTER-TABLE-4008', p18x30: 13500, p24x36: 13500, img: 'varina_wood_p48_img02.jpg', title: 'Varina Retro Fluted Credenza Coffee Table' },
    { code: 'CENTER-TABLE-4009', p18x30: 7800, p24x36: 8800, img: 'varina_wood_p48_img03.jpg', title: 'Varina Scissor-Leg Glass Top Coffee Table' },
    { code: 'CENTER-TABLE-4010', p18x30: 7800, p24x36: 7800, img: 'varina_wood_p49_img01.jpg', title: 'Varina Sculpted X-Base Glass Coffee Table' },
    { code: 'CENTER-TABLE-4011', p18x30: 8800, p24x36: 8800, img: 'varina_wood_p49_img02.jpg', title: 'Varina Circular Mid-Century Saagwood Coffee Table' },
  ];

  for (const ct of centerTables) {
    const sku = `HDF-${ct.code}`;
    const slug = `varina-center-table-${ct.code.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const imgUrl = `/uploads/catalog/${ct.img}`;

    productsData.push({
      title: ct.title,
      slug,
      sku,
      categorySlug: 'center-tables',
      basePrice: ct.p18x30,
      salePrice: null,
      material: 'SAAGWOOD',
      woodType: '100% Solid Aged Saagwood',
      finish: 'Warm Teak Satin / Natural Walnut',
      dimensions: 'Available in 18x30 in and 24x36 in (Height: 18in)',
      shortDescription: `Handcrafted living room center table in solid Saagwood with toughened glass or wood inlay options.`,
      description: `${ct.title}. Exemplary Jaipur artisanal woodcraft. Features seasoned solid timber, water-resistant lacquer finish, and reinforced corner bracing.`,
      warrantyYears: 5,
      isFeatured: ['CENTER-TABLE-4003', 'CENTER-TABLE-4004'].includes(ct.code),
      isBestseller: ['CENTER-TABLE-4001', 'CENTER-TABLE-4006'].includes(ct.code),
      isNewArrival: ['CENTER-TABLE-4007'].includes(ct.code),
      image: imgUrl,
      variants: [
        {
          sku: `${sku}-18X30`,
          title: 'Compact Size (18 x 30 in)',
          size: '18 x 30 in',
          price: ct.p18x30,
        },
        {
          sku: `${sku}-24X36`,
          title: 'Full Size (24 x 36 in)',
          size: '24 x 36 in',
          price: ct.p24x36,
        },
      ],
    });
  }

  // -------------------------------------------------------------
  // F. SOLID SAAGWOOD BENCHES (PDF 1: Pages 50-51)
  // -------------------------------------------------------------
  const benchesList = [
    { code: 'BENCH-9001', price: 7000, img: 'varina_wood_p50_img01.jpg', title: 'Varina Minimalist Solid Timber Bench' },
    { code: 'BENCH-9002', price: 11400, img: 'varina_wood_p50_img02.jpg', title: 'Varina Spindle Back Traditional Settee Bench' },
    { code: 'BENCH-9003', price: 12000, img: 'varina_wood_p50_img03.jpg', title: 'Varina Upholstered Backrest Dining Bench' },
    { code: 'BENCH-9004', price: 11200, img: 'varina_wood_p51_img01.jpg', title: 'Varina Sculptural Armrest Dining Bench' },
    { code: 'BENCH-9005', price: 11200, img: 'varina_wood_p51_img02.jpg', title: 'Varina Minimalist Wedge Dining Bench' },
    { code: 'BENCH-9006', price: 7600, img: 'varina_wood_p51_img03.jpg', title: 'Varina X-Leg Tufted Entryway Bench' },
  ];

  for (const b of benchesList) {
    const sku = `HDF-${b.code}`;
    const slug = `varina-bench-${b.code.toLowerCase()}`;
    const imgUrl = `/uploads/catalog/${b.img}`;

    productsData.push({
      title: b.title,
      slug,
      sku,
      categorySlug: 'benches',
      basePrice: b.price,
      salePrice: null,
      material: 'SAAGWOOD',
      woodType: '100% Solid Aged Saagwood',
      finish: 'Warm Walnut Satin / Honey Teak',
      dimensions: '48in L x 16in D x 18in H (Backrest variants up to 34in H)',
      shortDescription: `Handcrafted solid wood dining and foyer bench crafted from aged Saagwood timber.`,
      description: `${b.title}. Ideal for family dining ensembles or grand entrance foyers. Built with mortise-and-tenon construction and tested for 300kg weight capacity.`,
      warrantyYears: 5,
      isFeatured: ['BENCH-9002', 'BENCH-9003'].includes(b.code),
      isBestseller: ['BENCH-9001', 'BENCH-9006'].includes(b.code),
      isNewArrival: false,
      image: imgUrl,
      variants: [
        {
          sku: `${sku}-STD`,
          title: 'Standard Solid Saagwood Bench',
          size: '48 x 16 in',
          price: b.price,
        },
      ],
    });
  }

  // -------------------------------------------------------------
  // G. BED AND KABAT (WARDROBES) CATALOGUE (PDF 3: Beds 101 to 139)
  // -------------------------------------------------------------
  const bedsCatalogue = [
    { bed: 'BED-101', p15: 11500, p18: 13000, kabat: 'KABAT-1101', kp15: 16500, kp18: 18000, img: 'varina_bed_kabat_p02_img01.jpg', kimg: 'varina_bed_kabat_p02_img02.jpg', tpImg: 'varina_bed_kabat_p02_img03.jpg' },
    { bed: 'BED-102', p15: 11500, p18: 13000, kabat: 'KABAT-1102', kp15: 16500, kp18: 18000, img: 'varina_bed_kabat_p03_img01.jpg', kimg: 'varina_bed_kabat_p03_img02.jpg' },
    { bed: 'BED-103', p15: 12500, p18: 14000, kabat: 'KABAT-1103', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p04_img01.jpg', kimg: 'varina_bed_kabat_p04_img02.jpg' },
    { bed: 'BED-104', p15: 12500, p18: 14000, kabat: 'KABAT-1104', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p05_img01.jpg', kimg: 'varina_bed_kabat_p05_img02.jpg' },
    { bed: 'BED-105', p15: 13000, p18: 14500, kabat: 'KABAT-1105', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p06_img02.jpg', kimg: 'varina_bed_kabat_p06_img01.jpg' },
    { bed: 'BED-106', p15: 14000, p18: 15500, kabat: 'KABAT-1106', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p07_img01.jpg', kimg: 'varina_bed_kabat_p07_img02.jpg' },
    { bed: 'BED-107', p15: 14000, p18: 15500, kabat: 'KABAT-1107', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p08_img01.jpg', kimg: 'varina_bed_kabat_p08_img02.jpg' },
    { bed: 'BED-108', p15: 14500, p18: 16000, kabat: 'KABAT-1108', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p09_img01.jpg', kimg: 'varina_bed_kabat_p09_img02.jpg' },
    { bed: 'BED-109', p15: 13500, p18: 15000, kabat: 'KABAT-1109', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p10_img02.jpg', kimg: 'varina_bed_kabat_p10_img01.jpg' },
    { bed: 'BED-111', p15: 16000, p18: 17500, kabat: 'KABAT-1111', kp15: 20000, kp18: 21500, isSlider: true, img: 'varina_bed_kabat_p11_img01.jpg', kimg: 'varina_bed_kabat_p11_img02.jpg' },
    { bed: 'BED-112', p15: 17500, p18: 19000, kabat: 'KABAT-1112', kp15: 20000, kp18: 21500, isSlider: true, img: 'varina_bed_kabat_p12_img01.jpg', kimg: 'varina_bed_kabat_p12_img03.jpg' },
    { bed: 'BED-113', p15: 16000, p18: 17500, kabat: 'KABAT-1113', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p13_img01.jpg', kimg: 'varina_bed_kabat_p13_img03.jpg' },
    { bed: 'BED-1114', p15: 14000, p18: 15500, kabat: 'KABAT-1114', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p14_img01.jpg', kimg: 'varina_bed_kabat_p14_img02.jpg' },
    { bed: 'BED-115', p15: 16500, p18: 18000, kabat: 'KABAT-1115', kp15: 20000, kp18: 21500, isSlider: true, img: 'varina_bed_kabat_p15_img01.jpg', kimg: 'varina_bed_kabat_p15_img03.jpg' },
    { bed: 'BED-116', p15: 17000, p18: 18500, kabat: 'KABAT-1116', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p16_img01.jpg', kimg: 'varina_bed_kabat_p16_img03.jpg' },
    { bed: 'BED-1117', p15: 16500, p18: 18000, kabat: 'KABAT-1117', kp15: 22000, kp18: 23500, isSlider: true, img: 'varina_bed_kabat_p17_img01.jpg', kimg: 'varina_bed_kabat_p17_img03.jpg' },
    { bed: 'BED-118', p15: 11500, p18: 13000, kabat: 'KABAT-1118', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p18_img01.jpg', kimg: 'varina_bed_kabat_p18_img02.jpg' },
    { bed: 'BED-119', p15: 14000, p18: 15500, kabat: 'KABAT-1119', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p19_img01.jpg', kimg: 'varina_bed_kabat_p19_img02.jpg' },
    { bed: 'BED-120', p15: 15500, p18: 17000, kabat: 'KABAT-1120', kp15: 16500, kp18: 18000, img: 'varina_bed_kabat_p20_img01.jpg', kimg: 'varina_bed_kabat_p20_img03.jpg' },
    { bed: 'BED-121', p15: 16500, p18: 18000, kabat: 'KABAT-1121', kp15: 16500, kp18: 18000, img: 'varina_bed_kabat_p21_img01.jpg', kimg: 'varina_bed_kabat_p21_img03.jpg' },
    { bed: 'BED-122', p15: 15500, p18: 17000, kabat: 'KABAT-1122', kp15: 22000, kp18: 23500, img: 'varina_bed_kabat_p22_img01.jpg', kimg: 'varina_bed_kabat_p22_img03.jpg' },
    { bed: 'BED-123', p15: 16500, p18: 18000, kabat: 'KABAT-1123', kp15: 22000, kp18: 23500, img: 'varina_bed_kabat_p23_img01.jpg', kimg: 'varina_bed_kabat_p23_img03.jpg' },
    { bed: 'BED-1124', p15: 15500, p18: 17000, kabat: 'KABAT-1124', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p24_img01.jpg', kimg: 'varina_bed_kabat_p24_img02.jpg' },
    { bed: 'BED-125', p15: 17000, p18: 18500, kabat: 'KABAT-1125', kp15: 22000, kp18: 23500, isSlider: true, img: 'varina_bed_kabat_p25_img01.jpg', kimg: 'varina_bed_kabat_p25_img03.jpg' },
    { bed: 'BED-126', p15: 11500, p18: 13000, kabat: 'KABAT-1126', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p26_img01.jpg', kimg: 'varina_bed_kabat_p26_img02.jpg' },
    { bed: 'BED-127', p15: 18000, p18: 19500, kabat: 'KABAT-1127', kp15: 16500, kp18: 18000, sideBox: 4200, img: 'varina_bed_kabat_p27_img01.jpg', kimg: 'varina_bed_kabat_p27_img03.jpg' },
    { bed: 'BED-128', p15: 20000, p18: 21500, kabat: 'KABAT-1128', kp15: 24000, kp18: 25500, img: 'varina_bed_kabat_p28_img01.jpg', kimg: 'varina_bed_kabat_p28_img03.jpg' },
    { bed: 'BED-129', p15: 14000, p18: 15500, kabat: 'KABAT-1129', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p29_img01.jpg', kimg: 'varina_bed_kabat_p29_img02.jpg' },
    { bed: 'BED-130', p15: 17000, p18: 18500, kabat: 'KABAT-1130', kp15: 20000, kp18: 21500, isSlider: true, img: 'varina_bed_kabat_p30_img01.jpg', kimg: 'varina_bed_kabat_p30_img03.jpg' },
    { bed: 'BED-131', p15: 13500, p18: 15000, kabat: 'KABAT-1131', kp15: 16500, kp18: 18000, img: 'varina_bed_kabat_p31_img01.jpg', kimg: 'varina_bed_kabat_p31_img03.jpg' },
    { bed: 'BED-132', p15: 12500, p18: 14000, kabat: 'KABAT-1132', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p32_img01.jpg', kimg: 'varina_bed_kabat_p32_img02.jpg' },
    { bed: 'BED-133', p15: 18000, p18: 19500, kabat: 'KABAT-1133', kp15: 17000, kp18: 18500, head4ft: true, img: 'varina_bed_kabat_p33_img01.jpg', kimg: 'varina_bed_kabat_p33_img02.jpg' },
    { bed: 'BED-1134', p15: 16000, p18: 17500, kabat: 'KABAT-1134', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p34_img01.jpg', kimg: 'varina_bed_kabat_p34_img02.jpg' },
    { bed: 'BED-135', p15: 18000, p18: 19500, kabat: 'KABAT-1135', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p35_img01.jpg', kimg: 'varina_bed_kabat_p35_img02.jpg' },
    { bed: 'BED-136', p15: 17000, p18: 18500, kabat: 'KABAT-1136', kp15: 24000, kp18: 25500, dressing: 6800, sideBox: 2000, img: 'varina_bed_kabat_p36_img01.jpg', kimg: 'varina_bed_kabat_p36_img03.jpg' },
    { bed: 'BED-137', p15: 17000, p18: 18500, kabat: 'KABAT-1137', kp15: 17000, kp18: 18500, dressing: 6800, img: 'varina_bed_kabat_p37_img01.jpg', kimg: 'varina_bed_kabat_p37_img03.jpg' },
    { bed: 'BED-138', p15: 17000, p18: 18500, kabat: 'KABAT-1138', kp15: 23000, kp18: 24500, dressing: 6800, img: 'varina_bed_kabat_p38_img01.jpg', kimg: 'varina_bed_kabat_p38_img03.jpg' },
    { bed: 'BED-139', p15: 17000, p18: 18500, kabat: 'KABAT-1139', kp15: 17000, kp18: 18500, img: 'varina_bed_kabat_p39_img01.jpg', kimg: 'varina_bed_kabat_p39_img03.jpg' },
  ];

  for (const b of bedsCatalogue) {
    const bedSku = `HDF-${b.bed}`;
    const bedSlug = `varina-luxury-bed-${b.bed.toLowerCase()}`;
    const bedImg = `/uploads/catalog/${b.img}`;

    // Bed Product
    productsData.push({
      title: `Varina Luxury Master Bed with Designer Headboard (${b.bed})`,
      slug: bedSlug,
      sku: bedSku,
      categorySlug: 'beds',
      basePrice: b.p15,
      salePrice: null,
      material: 'ENGINEERED_WOOD',
      woodType: 'High-Density Treated Timber with Premium Astar Base',
      finish: 'Designer Italian Laminate with Upholstered Headboard Accents',
      dimensions: 'Standard Size 6ft x 5ft (Also available in 6x6 ft and 6x6.5 ft)',
      shortDescription: `Executive luxury master bed model ${b.bed}. Available in 15mm and 18mm heavy Astar board with optional hydraulic storage.`,
      description: `Varina Heirloom Bedroom Series ${b.bed}. Constructed with high-density engineered timber and heavy duty corner joinery. Features ergonomic padded headboard, seamless border laminate, and options for full hydraulic box storage (+₹3,000) or full laminate lining (+₹4,000). Backed by 5-year warranty.`,
      warrantyYears: 5,
      isFeatured: ['BED-101', 'BED-111', 'BED-128', 'BED-136'].includes(b.bed),
      isBestseller: ['BED-101', 'BED-108', 'BED-115', 'BED-125'].includes(b.bed),
      isNewArrival: ['BED-133', 'BED-137', 'BED-139'].includes(b.bed),
      image: bedImg,
      variants: [
        {
          sku: `${bedSku}-6X5-15MM`,
          title: '6x5 ft (15mm Astar Board)',
          size: '6x5 ft (15mm)',
          price: b.p15,
        },
        {
          sku: `${bedSku}-6X5-18MM`,
          title: '6x5 ft (18mm Heavy Duty Astar Board)',
          size: '6x5 ft (18mm)',
          price: b.p18,
        },
        {
          sku: `${bedSku}-6X6-18MM`,
          title: '6x6 ft King Size (+₹1,000)',
          size: '6x6 ft (18mm)',
          price: b.p18 + 1000,
        },
        {
          sku: `${bedSku}-6X6.5-18MM`,
          title: '6x6.5 ft Grand King Size (+₹2,000)',
          size: '6x6.5 ft (18mm)',
          price: b.p18 + 2000,
        },
        {
          sku: `${bedSku}-HYDRAULIC-18MM`,
          title: '6x5 ft with Full Hydraulic Box Storage (+₹3,000)',
          size: '6x5 ft Hydraulic',
          price: b.p18 + 3000,
        },
      ],
    });

    // Matching Kabat / Wardrobe Product
    if (b.kabat && b.kimg) {
      const kabatSku = `HDF-${b.kabat}`;
      const kabatSlug = `varina-luxury-wardrobe-${b.kabat.toLowerCase()}`;
      const kabatImg = `/uploads/catalog/${b.kimg}`;

      productsData.push({
        title: `Varina Luxury ${b.isSlider ? 'Slider' : 'Hinged'} Wardrobe Kabat (${b.kabat})`,
        slug: kabatSlug,
        sku: kabatSku,
        categorySlug: 'wardrobes',
        basePrice: b.kp15,
        salePrice: null,
        material: 'ENGINEERED_WOOD',
        woodType: 'High-Density Moisture-Resistant Timber with Heavy Astar',
        finish: 'Matching Luxury Laminate with Soft-Close Hardware',
        dimensions: b.isSlider ? '6ft H x 5ft W (or 6ft x 6ft)' : '6ft H x 4ft W (or 6ft x 4.5ft)',
        shortDescription: `Architectural ${b.isSlider ? 'sliding' : 'hinged'} wardrobe model ${b.kabat}. Coordinated suite styling for ${b.bed}.`,
        description: `Varina Master Suite Wardrobe ${b.kabat}. Designed to seamlessly pair with ${b.bed}. Features internal organizers, heavy telescopic drawer channels, hanging rods, and secure lock compartments. Available in 15mm and 18mm with optional full inner lamination.`,
        warrantyYears: 5,
        isFeatured: ['KABAT-1101', 'KABAT-1111', 'KABAT-1128', 'KABAT-1136'].includes(b.kabat),
        isBestseller: false,
        isNewArrival: ['KABAT-1115', 'KABAT-1130'].includes(b.kabat),
        image: kabatImg,
        variants: [
          {
            sku: `${kabatSku}-15MM`,
            title: 'Standard Size (15mm Astar)',
            size: '15mm Astar',
            price: b.kp15,
          },
          {
            sku: `${kabatSku}-18MM`,
            title: 'Standard Size (18mm Heavy Duty Astar)',
            size: '18mm Astar',
            price: b.kp18,
          },
          {
            sku: `${kabatSku}-FULL-LAMINATE`,
            title: 'Full Inner Lamination Upgrade (+₹4,000)',
            size: '18mm Full Laminate',
            price: b.kp18 + 4000,
          },
        ],
      });
    }
  }

  // Matching Teapoy / Coffee Table Console Series (HDF(CT)-01 through 05)
  const teapoyList = [
    { code: 'HDF-CT-01', price: 3200, img: 'varina_bed_kabat_p02_img03.jpg', title: 'Varina Dual-Tier White & Walnut Bedside Teapoy Console (CT-01)' },
    { code: 'HDF-CT-02', price: 3500, img: 'varina_bed_kabat_p04_img03.jpg', title: 'Varina Curved Modernist Bedside Teapoy with Drawer (CT-02)' },
    { code: 'HDF-CT-03', price: 3200, img: 'varina_bed_kabat_p05_img03.jpg', title: 'Varina Black Gloss & Oak Bedside Teapoy Console (CT-03)' },
    { code: 'HDF-CT-04', price: 3200, img: 'varina_bed_kabat_p06_img03.jpg', title: 'Varina Contemporary Sofa & Bedside Teapoy Coffee Table (CT-04)' },
    { code: 'HDF-CT-05', price: 3200, img: 'varina_bed_kabat_p07_img03.jpg', title: 'Varina Clean Minimalist Dual-Compartment Teapoy (CT-05)' },
  ];

  for (const tp of teapoyList) {
    productsData.push({
      title: tp.title,
      slug: `varina-teapoy-${tp.code.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      sku: tp.code,
      categorySlug: 'center-tables',
      basePrice: tp.price,
      salePrice: null,
      material: 'ENGINEERED_WOOD',
      woodType: 'High-Density Treated Timber (15mm)',
      finish: 'Dual-Tone Gloss & Natural Woodgrain Laminate',
      dimensions: '24in L x 16in W x 18in H',
      shortDescription: `Handcrafted matching bedside teapoy and sofa console with smooth pullout drawers.`,
      description: `${tp.title}. Specifically styled to complement the Varina bedroom suites. Features scratch-resistant laminate, soft-glide drawer runners, and protective rubber floor glides.`,
      warrantyYears: 3,
      isFeatured: tp.code === 'HDF-CT-02',
      isBestseller: true,
      isNewArrival: false,
      image: `/uploads/catalog/${tp.img}`,
      variants: [
        {
          sku: `${tp.code}-15MM`,
          title: 'Standard 15mm Teapoy',
          size: '24 x 16 in',
          price: tp.price,
        },
      ],
    });
  }

  // -------------------------------------------------------------
  // H. STAINLESS STEEL & MARBLE/GLASS DINING & SOFAS (PDF 2)
  // -------------------------------------------------------------
  const ssDiningSets = [
    { code: 'SS-DSET-MARVEL', title: 'Varina Marvel / Civic Stainless Steel Dining Set (1+4 / 1+6)', p4: 32000, p6: 44000, img: 'hdf_ss_p02_img01.png' },
    { code: 'SS-DSET-FIESTA', title: 'Varina Fiesta / Platina Stainless Steel Dining Set (1+4 / 1+6)', p4: 31000, p6: 42000, img: 'hdf_ss_p02_img01.png' },
    { code: 'SS-DSET-NISSAN', title: 'Varina Nissan / Sweet Chair Arch Stainless Steel Dining Set', p4: 34000, p6: 46000, img: 'hdf_ss_p03_img01.png' },
    { code: 'SS-DSET-ORBIT', title: 'Varina Orbit / Silver Chair Floral Glass Top Dining Set', p4: 33000, p6: 45000, img: 'hdf_ss_p03_img01.png' },
    { code: 'SS-DSET-CORAL', title: 'Varina Coral / Platina Toughened Glass Dining Set (1+4)', p4: 29000, p6: 39000, img: 'hdf_ss_p04_img01.png' },
    { code: 'SS-DSET-KEKDA', title: 'Varina Kekda Choras / Jet Chair Heavy Gauge Dining Set', p4: 35000, p6: 48000, img: 'hdf_ss_p05_img01.png' },
    { code: 'SS-DSET-FLOWER', title: 'Varina Royal Flower / Flower Chair Oval Stainless Steel Dining Set', p4: 36000, p6: 50000, img: 'hdf_ss_p06_img01.png' },
    { code: 'SS-DSET-LEZER', title: 'Varina Lezer Ring / Jet Chair Heavy Column Dining Set', p4: 38000, p6: 52000, img: 'hdf_ss_p07_img01.png' },
    { code: 'SS-DSET-LENOVO-MARBLE', title: 'Varina Lenovo Marble / Eagle Chair Italian Top Dining Set', p4: 42000, p6: 58000, img: 'hdf_ss_p09_img01.png' },
    { code: 'SS-DSET-LEZER-ROUND', title: 'Varina Lezer Ring Circular Glass Dining Set (4x4 / 5x5)', p4: 39000, p6: 54000, img: 'hdf_ss_p10_img01.png' },
    { code: 'SS-DSET-CLASSIC-MARBLE', title: 'Varina Classic Marble / Eagle Chair 4/6 Seater Dining Set', p4: 41000, p6: 56000, img: 'hdf_ss_p11_img01.png' },
    { code: 'SS-DSET-NEW-FIESTA', title: 'Varina New Fiesta / Decent Chair Minimalist Stainless Dining Set', p4: 32000, p6: 43000, img: 'hdf_ss_p12_img01.png' },
  ];

  for (const ss of ssDiningSets) {
    const sku = `HDF-${ss.code}`;
    const slug = `varina-ss-dining-${ss.code.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const imgUrl = `/uploads/catalog/${ss.img}`;

    productsData.push({
      title: ss.title,
      slug,
      sku,
      categorySlug: 'dining-sets',
      basePrice: ss.p4,
      salePrice: ss.p4 - 1500,
      material: 'STAINLESS_STEEL',
      woodType: 'Jindal Steel Grade 304 Stainless Steel Pipe & Toughened Saint-Gobain Glass',
      finish: 'Mirror Polish Chrome Stainless Steel with Floral / Geometric Silk Screen Print',
      dimensions: '1+4 Seater (4x3 ft) / 1+6 Seater (5x3 ft)',
      shortDescription: `Heavy-gauge stainless steel dining set with toughened glass / ceramic marble top and PU leatherette cushioned chairs.`,
      description: `${ss.title}. Manufactured with Jindal Steel pipes, Saint-Gobain toughened safety glass, and heavy-density PU foam cushioning. Corrosion-proof, easy to sanitize, and backed by a 3-year warranty.`,
      warrantyYears: 3,
      isFeatured: ['SS-DSET-MARVEL', 'SS-DSET-LENOVO-MARBLE', 'SS-DSET-LEZER'].includes(ss.code),
      isBestseller: true,
      isNewArrival: false,
      image: imgUrl,
      variants: [
        {
          sku: `${sku}-1PLUS4`,
          title: '1+4 Seater Set (Table + 4 Chairs)',
          size: '1+4 Seater',
          price: ss.p4,
        },
        {
          sku: `${sku}-1PLUS6`,
          title: '1+6 Seater Set (Table + 6 Chairs)',
          size: '1+6 Seater',
          price: ss.p6,
        },
      ],
    });
  }

  // Heavy Stainless Steel Sofas & Cumbeds (PDF 2: Pages 22-26)
  const ssSofas = [
    { code: 'SS-SOFA-DAMARI', title: 'Varina Damari Heavy Stainless Steel Sofa Set (3+1+1 / 3+2)', p3plus1: 28000, p3plus2: 32000, img: 'hdf_ss_p22_img01.png' },
    { code: 'SS-SOFA-HONEY', title: 'Varina Honey Tubular Stainless Steel Sofa Set (3+1+1 / 3+2)', p3plus1: 27000, p3plus2: 31000, img: 'hdf_ss_p22_img01.png' },
    { code: 'SS-SOFA-INTERIOR', title: 'Varina Interior Deluxe Stainless Steel Sofa Ensemble (3+1+1 / 3+2)', p3plus1: 29000, p3plus2: 34000, img: 'hdf_ss_p23_img01.png' },
    { code: 'SS-SOFA-PHOENIX', title: 'Varina Phoenix Heavy Steel Office Sofa (3-Seater 64x24 / 2-Seater 44x24)', p3plus1: 18000, p3plus2: 22000, img: 'hdf_ss_p23_img01.png' },
    { code: 'SS-CUMB-INTERIOR', title: 'Varina Interior Corner Sofa-Cum-Bed with Pullout Extension', p3plus1: 34000, p3plus2: 38000, img: 'hdf_ss_p25_img01.png' },
    { code: 'SS-CUMB-VIVA', title: 'Varina Viva Stainless Steel Pullout Heavy Cumbed', p3plus1: 24000, p3plus2: 27000, img: 'hdf_ss_p26_img01.png' },
    { code: 'SS-CUMB-RADHE', title: 'Varina Radhe Three-Fold Stainless Steel Cumbed', p3plus1: 25000, p3plus2: 28000, img: 'hdf_ss_p26_img01.png' },
    { code: 'SS-CUMB-DAMRI', title: 'Varina Damri Ornate Scrollwork Sofa Cum Bed with Bolsters', p3plus1: 26000, p3plus2: 29000, img: 'hdf_ss_p26_img01.png' },
  ];

  for (const s of ssSofas) {
    const sku = `HDF-${s.code}`;
    const slug = `varina-ss-sofa-${s.code.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const imgUrl = `/uploads/catalog/${s.img}`;

    productsData.push({
      title: s.title,
      slug,
      sku,
      categorySlug: 'sofas',
      basePrice: s.p3plus1,
      salePrice: s.p3plus1 - 1000,
      material: 'STAINLESS_STEEL',
      woodType: 'Jindal Steel Grade 304 Stainless Steel Frame with High-Density Foam',
      finish: 'Mirror Finish Chrome with Premium Heavy Jacquard / Rexine Upholstery',
      dimensions: 'Available in 3+1+1 (5-Seater) and 3+2 (5-Seater) Configurations',
      shortDescription: `Heavy-gauge stainless steel sofa suite and convertible sofa-cum-bed engineered for supreme longevity.`,
      description: `${s.title}. Built with heavy-duty Jindal stainless steel piping, reinforced cross-beams, and high-resilience orthopedic foam cushioning. Easily converts from stylish lounge seating to spacious bed. 3-year warranty against rusting and joint defects.`,
      warrantyYears: 3,
      isFeatured: ['SS-SOFA-DAMARI', 'SS-CUMB-INTERIOR', 'SS-CUMB-DAMRI'].includes(s.code),
      isBestseller: true,
      isNewArrival: false,
      image: imgUrl,
      variants: [
        {
          sku: `${sku}-CONFIG-1`,
          title: '3+1+1 Seater Configuration',
          size: '3+1+1 Seater',
          price: s.p3plus1,
        },
        {
          sku: `${sku}-CONFIG-2`,
          title: '3+2 Seater Configuration',
          size: '3+2 Seater',
          price: s.p3plus2,
        },
      ],
    });
  }

  console.log(`📦 Prepared ${productsData.length} comprehensive products from all 3 PDF catalogues.`);

  // Fetch or create default warehouse for inventory items
  let defaultWarehouse = await prisma.warehouse.findFirst();
  if (!defaultWarehouse) {
    defaultWarehouse = await prisma.warehouse.create({
      data: {
        name: 'Jaipur Central Atelier Warehouse',
        code: 'WH-JAI-01',
        street: 'Sitapura Industrial Area, Phase III',
        city: 'Jaipur',
        state: 'Rajasthan',
        postalCode: '302022',
        phone: '+91 141 277 8899',
        isActive: true,
      },
    });
  }

  // 3. Upsert products into MySQL
  let upsertedCount = 0;
  for (const p of productsData) {
    const catId = categoryMap.get(p.categorySlug);
    if (!catId) {
      console.warn(`Category not found for slug: ${p.categorySlug}`);
      continue;
    }

    const createdProduct = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        title: p.title,
        slug: p.slug,
        basePrice: p.basePrice,
        salePrice: p.salePrice,
        material: p.material,
        woodType: p.woodType,
        finish: p.finish,
        dimensions: p.dimensions,
        shortDescription: p.shortDescription,
        description: p.description,
        warrantyYears: p.warrantyYears,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isNewArrival: p.isNewArrival,
        isActive: true,
        categoryId: catId,
      },
      create: {
        title: p.title,
        slug: p.slug,
        sku: p.sku,
        basePrice: p.basePrice,
        salePrice: p.salePrice,
        material: p.material,
        woodType: p.woodType,
        finish: p.finish,
        dimensions: p.dimensions,
        shortDescription: p.shortDescription,
        description: p.description,
        warrantyYears: p.warrantyYears,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isNewArrival: p.isNewArrival,
        isActive: true,
        categoryId: catId,
      },
    });

    // Ensure ProductImage is created
    await prisma.productImage.deleteMany({ where: { productId: createdProduct.id } });
    await prisma.productImage.create({
      data: {
        productId: createdProduct.id,
        url: p.image,
        altText: p.title,
        isPrimary: true,
        displayOrder: 0,
      },
    });

    // Ensure ProductVariants are created
    if (p.variants && p.variants.length > 0) {
      const discount = (p.salePrice && p.salePrice < p.basePrice) ? (p.basePrice - p.salePrice) : 0;
      for (const v of p.variants) {
        const variantSalePrice = v.salePrice || (discount > 0 ? Math.max(0, v.price - discount) : null);
        await prisma.productVariant.upsert({
          where: { sku: v.sku },
          update: {
            title: v.title,
            size: v.size || null,
            finish: v.finish || null,
            price: v.price,
            salePrice: variantSalePrice,
            stockQuantity: 15,
            isActive: true,
          },
          create: {
            productId: createdProduct.id,
            sku: v.sku,
            title: v.title,
            size: v.size || null,
            finish: v.finish || null,
            price: v.price,
            salePrice: variantSalePrice,
            stockQuantity: 15,
            isActive: true,
          },
        });
      }
    }

    // Ensure InventoryItem exists
    const existingInv = await prisma.inventoryItem.findFirst({
      where: { productId: createdProduct.id, warehouseId: defaultWarehouse.id },
    });
    if (!existingInv) {
      await prisma.inventoryItem.create({
        data: {
          productId: createdProduct.id,
          warehouseId: defaultWarehouse.id,
          quantityAvailable: 25,
          quantityReserved: 0,
          lowStockThreshold: 3,
        },
      });
    }

    upsertedCount++;
  }

  const finalCount = await prisma.product.count();
  console.log(`🎉 Ingestion complete! Upserted ${upsertedCount} catalogue items. Total products in MySQL: ${finalCount}`);
}

main()
  .catch((e) => {
    console.error('❌ Error during catalogue ingestion:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
