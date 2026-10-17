import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const submitWarrantyTicket = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { orderId, productId, issueType, issueDescription, attachmentUrl } = req.body;

  if (!userId) {
    res.status(401).json({ success: false, message: 'Please sign in to submit a service or warranty claim.' });
    return;
  }

  if (!issueType || !issueDescription) {
    res.status(400).json({ success: false, message: 'Issue type and description are required.' });
    return;
  }

  const ticketNumber = `WAR-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

  const ticket = await prisma.warrantyTicket.create({
    data: {
      ticketNumber,
      orderId: orderId || null,
      productId: productId || null,
      userId,
      issueType,
      issueDescription,
      attachmentUrl,
      status: 'OPEN',
    },
    include: {
      user: { select: { name: true, email: true } },
    },
  });

  res.status(201).json({
    success: true,
    message: 'Your service request has been registered. An artisan service manager will reach out shortly.',
    data: ticket,
  });
};

export const listWarrantyTickets = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const isInternal = req.user?.roleName !== 'CUSTOMER';
  const { status } = req.query;

  const where: any = {};
  if (!isInternal) where.userId = userId;
  if (status) where.status = String(status);

  const tickets = await prisma.warrantyTicket.findMany({
    where,
    include: {
      user: { select: { name: true, email: true, phone: true } },
      product: { select: { title: true, sku: true } },
      order: { select: { orderNumber: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, count: tickets.length, data: tickets });
};

export const updateWarrantyTicket = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { status, resolutionNotes } = req.body;

  const data: any = {};
  if (status) data.status = status;
  if (resolutionNotes !== undefined) data.resolutionNotes = resolutionNotes;
  if (status === 'RESOLVED' || status === 'CLOSED') data.resolvedAt = new Date();

  const updated = await prisma.warrantyTicket.update({
    where: { id },
    data,
  });

  res.json({ success: true, message: 'Warranty claim updated', data: updated });
};
