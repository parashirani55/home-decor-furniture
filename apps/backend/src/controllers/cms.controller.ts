import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const listBanners = async (req: Request, res: Response): Promise<void> => {
  const banners = await prisma.banner.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ success: true, data: banners });
};

export const createBanner = async (req: Request, res: Response): Promise<void> => {
  const { title, subtitle, ctaText, ctaLink, imageUrl, displayOrder } = req.body;

  const banner = await prisma.banner.create({
    data: {
      title,
      subtitle,
      ctaText,
      ctaLink,
      imageUrl,
      displayOrder: displayOrder ? parseInt(displayOrder, 10) : 0,
      isActive: true,
    },
  });

  res.status(201).json({ success: true, message: 'Banner created', data: banner });
};
