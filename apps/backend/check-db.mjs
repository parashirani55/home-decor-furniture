import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const catCount = await prisma.category.count();
  const prodCount = await prisma.product.count();
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true },
  });
  console.log(JSON.stringify({ catCount, prodCount, categories }, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
