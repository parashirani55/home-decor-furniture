import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const validateCoupon = async (req: Request, res: Response): Promise<void> => {
  const { code, cartTotal = 0 } = req.body;

  if (!code) {
    res.status(400).json({ success: false, message: 'Coupon code is required.' });
    return;
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code: String(code).toUpperCase() },
  });

  if (!coupon) {
    res.status(404).json({ success: false, message: 'Invalid coupon code.' });
    return;
  }

  if (!coupon.isActive) {
    res.status(400).json({ success: false, message: 'This coupon is no longer active.' });
    return;
  }

  if (new Date() > coupon.validUntil) {
    res.status(400).json({ success: false, message: 'This coupon has expired.' });
    return;
  }

  const total = parseFloat(String(cartTotal));
  if (total < coupon.minOrderAmount) {
    res.status(400).json({
      success: false,
      message: `Minimum order amount of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for this coupon.`,
    });
    return;
  }

  let discount = 0;
  if (coupon.discountType === 'PERCENTAGE') {
    discount = (total * coupon.discountValue) / 100;
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else {
    discount = coupon.discountValue;
  }

  res.json({
    success: true,
    message: `Coupon ${coupon.code} applied successfully!`,
    data: {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: discount,
      description: coupon.description,
    },
  });
};

export const listCoupons = async (req: Request, res: Response): Promise<void> => {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, count: coupons.length, data: coupons });
};

export const createCoupon = async (req: Request, res: Response): Promise<void> => {
  const { code, description, discountType, discountValue, minOrderAmount, maxDiscount, validUntil } = req.body;

  const coupon = await prisma.coupon.create({
    data: {
      code: String(code).toUpperCase(),
      description,
      discountType: discountType || 'PERCENTAGE',
      discountValue: parseFloat(discountValue),
      minOrderAmount: parseFloat(minOrderAmount || 0),
      maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
      validUntil: new Date(validUntil || Date.now() + 60 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });

  res.status(201).json({ success: true, message: 'Coupon created', data: coupon });
};
