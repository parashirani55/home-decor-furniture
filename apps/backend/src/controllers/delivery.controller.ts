import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const listDeliveries = async (req: Request, res: Response): Promise<void> => {
  const { status } = req.query;

  const where: any = {};
  if (status) where.status = String(status);

  const deliveries = await prisma.deliveryAssignment.findMany({
    where,
    include: {
      order: {
        include: {
          user: { select: { name: true, phone: true } },
          items: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, count: deliveries.length, data: deliveries });
};

export const updateDelivery = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { deliveryStaffName, deliveryStaffPhone, vehicleNumber, status, scheduledDate, notes } = req.body;

  const data: any = {};
  if (deliveryStaffName) data.deliveryStaffName = deliveryStaffName;
  if (deliveryStaffPhone) data.deliveryStaffPhone = deliveryStaffPhone;
  if (vehicleNumber !== undefined) data.vehicleNumber = vehicleNumber;
  if (status) data.status = status;
  if (scheduledDate) data.scheduledDate = new Date(scheduledDate);
  if (notes !== undefined) data.notes = notes;
  if (status === 'DELIVERED') data.deliveredAt = new Date();

  const updated = await prisma.deliveryAssignment.update({
    where: { id },
    data,
    include: { order: true },
  });

  // If status is DELIVERED, also sync order status to DELIVERED
  if (status === 'DELIVERED') {
    await prisma.order.update({
      where: { id: updated.orderId },
      data: {
        status: 'DELIVERED',
        statusHistory: {
          create: {
            status: 'DELIVERED',
            comment: `Delivered by ${updated.deliveryStaffName}. Delivery completed.`,
            changedById: req.user?.id,
          },
        },
      },
    });
  }

  res.json({ success: true, message: 'Delivery assignment updated', data: updated });
};
