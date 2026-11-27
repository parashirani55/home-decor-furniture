import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const submitReview = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { productId, rating = 5, title, comment } = req.body;

  if (!userId) {
    res.status(401).json({ success: false, message: 'Please sign in to leave a review.' });
    return;
  }

  if (!productId || !comment || typeof comment !== 'string') {
    res.status(400).json({ success: false, message: 'Valid productId and comment are required.' });
    return;
  }

  // Ensure product exists
  const product = await prisma.product.findUnique({ where: { id: String(productId) } });
  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found.' });
    return;
  }

  // Sanitize comment and title against XSS
  const cleanTitle = typeof title === 'string'
    ? title.replace(/<[^>]*>/g, '').trim().slice(0, 150)
    : 'Exceptional Craftsmanship';
  const cleanComment = comment.replace(/<[^>]*>/g, '').trim().slice(0, 2000);

  // Constrain rating to 1 - 5
  const numericRating = Math.max(1, Math.min(5, parseInt(String(rating), 10) || 5));

  const review = await prisma.productReview.create({
    data: {
      productId: product.id,
      userId,
      rating: numericRating,
      title: cleanTitle,
      comment: cleanComment,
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
