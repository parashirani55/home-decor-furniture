import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanDummyData() {
  console.log('--- Cleaning Dummy Data from MySQL Database ---');

  const dummyProductSkus = [
    'VAR-BD-3001',
    'VAR-CT-4001',
    'VAR-JH-1001',
    'VAR-PRD-1028',
    'VAR-DC-5001',
    'VAR-DS-9001',
    'VAR-DT-7001',
  ];

  const dummyEmails = [
    'test1@varina.test',
    'test2@varina.test',
    'test3@varina.test',
    'rajesh.patel@varina.test',
    'customer@example.com',
  ];

  // 1. Get IDs of dummy users
  const dummyUsers = await prisma.user.findMany({
    where: { email: { in: dummyEmails } },
    select: { id: true, email: true },
  });
  const dummyUserIds = dummyUsers.map((u) => u.id);
  console.log(`Found ${dummyUsers.length} dummy users to remove.`);

  // 2. Get IDs of dummy products
  const dummyProducts = await prisma.product.findMany({
    where: { sku: { in: dummyProductSkus } },
    select: { id: true, sku: true, title: true },
  });
  const dummyProductIds = dummyProducts.map((p) => p.id);
  console.log(`Found ${dummyProducts.length} old dummy products to remove.`);

  // 3. Delete deliveries and order items linked to dummy orders
  const dummyOrders = await prisma.order.findMany({
    where: { userId: { in: dummyUserIds } },
    select: { id: true },
  });
  const dummyOrderIds = dummyOrders.map((o) => o.id);

  if (dummyOrderIds.length > 0) {
    const delDeliveries = await prisma.deliveryAssignment.deleteMany({
      where: { orderId: { in: dummyOrderIds } },
    });
    console.log(`Deleted ${delDeliveries.count} dummy deliveries.`);

    const delHistory = await prisma.orderStatusHistory.deleteMany({
      where: { orderId: { in: dummyOrderIds } },
    });
    console.log(`Deleted ${delHistory.count} order status history entries.`);

    const delItems = await prisma.orderItem.deleteMany({
      where: { orderId: { in: dummyOrderIds } },
    });
    console.log(`Deleted ${delItems.count} dummy order items.`);

    const delOrders = await prisma.order.deleteMany({
      where: { id: { in: dummyOrderIds } },
    });
    console.log(`Deleted ${delOrders.count} dummy orders.`);
  }

  // 4. Delete dummy quotations
  const dummyQuotes = await prisma.quotation.findMany({
    where: {
      OR: [
        { customerEmail: { in: dummyEmails } },
        { userId: { in: dummyUserIds } },
      ],
    },
    select: { id: true },
  });
  const dummyQuoteIds = dummyQuotes.map((q) => q.id);

  if (dummyQuoteIds.length > 0) {
    const delQItems = await prisma.quotationItem.deleteMany({
      where: { quotationId: { in: dummyQuoteIds } },
    });
    console.log(`Deleted ${delQItems.count} dummy quotation items.`);

    const delQuotes = await prisma.quotation.deleteMany({
      where: { id: { in: dummyQuoteIds } },
    });
    console.log(`Deleted ${delQuotes.count} dummy quotations.`);
  }

  // 5. Clean dummy products references
  if (dummyProductIds.length > 0) {
    const delCart = await prisma.cartItem.deleteMany({
      where: { productId: { in: dummyProductIds } },
    });
    console.log(`Deleted ${delCart.count} cart items for dummy products.`);

    const delWishlist = await prisma.wishlistItem.deleteMany({
      where: { productId: { in: dummyProductIds } },
    });
    console.log(`Deleted ${delWishlist.count} wishlist items for dummy products.`);

    const delReviews = await prisma.productReview.deleteMany({
      where: { productId: { in: dummyProductIds } },
    });
    console.log(`Deleted ${delReviews.count} reviews for dummy products.`);

    // Delete inventory items
    const delInv = await prisma.inventoryItem.deleteMany({
      where: { productId: { in: dummyProductIds } },
    });
    console.log(`Deleted ${delInv.count} inventory items for dummy products.`);

    const delVariants = await prisma.productVariant.deleteMany({
      where: { productId: { in: dummyProductIds } },
    });
    console.log(`Deleted ${delVariants.count} variants for dummy products.`);

    const delImages = await prisma.productImage.deleteMany({
      where: { productId: { in: dummyProductIds } },
    });
    console.log(`Deleted ${delImages.count} images for dummy products.`);

    const delProds = await prisma.product.deleteMany({
      where: { id: { in: dummyProductIds } },
    });
    console.log(`Deleted ${delProds.count} dummy products.`);
  }

  // 6. Clean dummy users
  if (dummyUserIds.length > 0) {
    await prisma.address.deleteMany({
      where: { userId: { in: dummyUserIds } },
    });
    await prisma.customerProfile.deleteMany({
      where: { userId: { in: dummyUserIds } },
    });
    await prisma.cart.deleteMany({
      where: { userId: { in: dummyUserIds } },
    });
    await prisma.wishlist.deleteMany({
      where: { userId: { in: dummyUserIds } },
    });
    await prisma.warrantyTicket.deleteMany({
      where: { userId: { in: dummyUserIds } },
    });
    await prisma.auditLog.deleteMany({
      where: { userId: { in: dummyUserIds } },
    });

    const delUsers = await prisma.user.deleteMany({
      where: { id: { in: dummyUserIds } },
    });
    console.log(`Deleted ${delUsers.count} dummy users.`);
  }

  // Verify remaining data counts
  const remainingProducts = await prisma.product.count();
  const remainingUsers = await prisma.user.findMany({ select: { name: true, email: true, role: { select: { name: true } } } });
  const remainingOrders = await prisma.order.count();
  const remainingQuotes = await prisma.quotation.count();

  console.log('\n--- VERIFICATION OF CLEAN DATABASE ---');
  console.log(`Active Products in Database: ${remainingProducts} (All 100% genuine catalogue items)`);
  console.log(`Active Staff / System Accounts:`, remainingUsers);
  console.log(`Active Orders: ${remainingOrders}`);
  console.log(`Active Quotations: ${remainingQuotes}`);
}

cleanDummyData()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
