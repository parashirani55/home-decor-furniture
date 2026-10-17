import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const listCategories = async (req: Request, res: Response): Promise<void> => {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
    orderBy: { displayOrder: 'asc' },
  });

  const formatted = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    displayOrder: c.displayOrder,
    productCount: c._count.products,
  }));

  res.json({ success: true, count: formatted.length, data: formatted });
};

export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, slug, description, imageUrl, displayOrder } = req.body;
    let generatedSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existing = await prisma.category.findUnique({ where: { slug: generatedSlug } });
    if (existing) {
      generatedSlug = `${generatedSlug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug: generatedSlug,
        description,
        imageUrl,
        displayOrder: displayOrder ? parseInt(displayOrder, 10) : 0,
      },
    });

    res.status(201).json({ success: true, message: 'Category created', data: category });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create category' });
  }
};

export const updateCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, slug, description, imageUrl, displayOrder, isActive } = req.body;

    const data: any = {};
    if (name) data.name = name;
    if (slug) data.slug = slug;
    if (description !== undefined) data.description = description;
    if (imageUrl !== undefined) data.imageUrl = imageUrl;
    if (displayOrder !== undefined) data.displayOrder = parseInt(displayOrder, 10);
    if (isActive !== undefined) data.isActive = Boolean(isActive);

    const updated = await prisma.category.update({
      where: { id },
      data,
    });

    res.json({ success: true, message: 'Category updated', data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update category' });
  }
};

export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.category.update({
      where: { id },
      data: { isActive: false },
    });

    res.json({ success: true, message: 'Category deleted/archived' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete category' });
  }
};

