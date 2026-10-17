import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const submitReview = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { productId, rating = 5, title, comment } = req.body;

  if (!userId) {
    res.status(401).json({ success: false, message: 'Please sign in to leave a review.' });
    return;
  }

  if (!productId || !comment) {
    res.status(400).json({ success: false, message: 'productId and comment are required.' });
    return;
  }

  const review = await prisma.productReview.create({
    data: {
      productId,
      userId,
      rating: parseInt(String(rating), 10),
      title,
      comment,
      isApproved: true,
    },
    include: {
      user: { select: { name: true, avatar: true } },
    },
  });

  res.status(201).json({ success: true, message: 'Thank you! Your review has been recorded.', data: review });
};

export const listReviews = async (req: Request, res: Response): Promise<void> => {
  const { productId } = req.query;

  const where: any = {};
  if (productId) where.productId = String(productId);

  const reviews = await prisma.productReview.findMany({
    where,
    include: {
      user: { select: { name: true, avatar: true } },
      product: { select: { title: true, sku: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, count: reviews.length, data: reviews });
};
