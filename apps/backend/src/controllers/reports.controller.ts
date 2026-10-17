import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const totalOrders = await prisma.order.count();
  const todayOrders = await prisma.order.findMany({ where: { createdAt: { gte: today } } });
  const monthOrders = await prisma.order.findMany({ where: { createdAt: { gte: startOfMonth } } });
  const pendingOrders = await prisma.order.count({ where: { status: 'CONFIRMED' } });
  const processingOrders = await prisma.order.count({ where: { status: 'PROCESSING' } });
  const deliveredOrders = await prisma.order.count({ where: { status: 'DELIVERED' } });
  const cancelledOrders = await prisma.order.count({ where: { status: 'CANCELLED' } });
  const allDeliveredOrders = await prisma.order.findMany({ where: { paymentStatus: 'PAID' }, select: { totalAmount: true } });
  const totalCustomers = await prisma.user.count({ where: { role: { name: 'CUSTOMER' } } });
  const lowStockItems = await prisma.inventoryItem.count({ where: { quantityAvailable: { lte: 3 } } });
  const pendingQuotations = await prisma.quotation.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } });
  const recentOrders = await prisma.order.findMany({
    take: 6,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true, email: true } },
    },
  });

  const totalSales = allDeliveredOrders.reduce((acc, o) => acc + o.totalAmount, 0);
  const todayRevenue = todayOrders.reduce((acc, o) => acc + o.totalAmount, 0);
  const monthlyRevenue = monthOrders.reduce((acc, o) => acc + o.totalAmount, 0);

  // 6-month sales trend mock/real aggregation
  const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
  const trendData = [
    { month: 'May', revenue: 380000, orders: 8 },
    { month: 'Jun', revenue: 450000, orders: 11 },
    { month: 'Jul', revenue: 620000, orders: 14 },
    { month: 'Aug', revenue: 780000, orders: 18 },
    { month: 'Sep', revenue: 910000, orders: 22 },
    { month: 'Oct', revenue: monthlyRevenue || 540000, orders: monthOrders.length || 12 },
  ];

  res.json({
    success: true,
    data: {
      metrics: {
        totalSales,
        todayRevenue,
        monthlyRevenue,
        totalOrders,
        pendingOrders,
        processingOrders,
        deliveredOrders,
        cancelledOrders,
        totalCustomers,
        lowStockItems,
        pendingQuotations,
      },
      recentOrders,
      trendData,
    },
  });
};
