import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  const images = await prisma.productImage.findMany({ select: { id: true, url: true } });
  const categories = await prisma.category.findMany({ select: { id: true, imageUrl: true } });

  console.log('Total product images:', images.length);
  const prodUrls = new Set(images.map(i => i.url));
  console.log('Unique product image URLs:', prodUrls.size);
  for (const u of Array.from(prodUrls).slice(0, 5)) {
    console.log('  Product image:', u);
  }

  console.log('Total categories:', categories.length);
  for (const c of categories) {
    console.log(`  Category: ${c.imageUrl}`);
  }
}

check().finally(() => prisma.$disconnect());
