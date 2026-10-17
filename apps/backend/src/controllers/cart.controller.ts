import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const getCart = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const sessionId = (req.headers['x-session-id'] as string) || req.query.sessionId as string;

  if (!userId && !sessionId) {
    res.json({ success: true, data: { items: [], subtotal: 0, count: 0 } });
    return;
  }

  let cart = await prisma.cart.findFirst({
    where: userId ? { userId } : { sessionId },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { where: { isPrimary: true } },
            },
          },
          variant: true,
        },
      },
    },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: {
        userId: userId || null,
        sessionId: userId ? null : sessionId,
      },
      include: {
        items: {
          include: {
            product: { include: { images: true } },
            variant: true,
          },
        },
      },
    });
  }

  const items = cart.items.map((item) => {
    const discount = (item.product.salePrice && item.product.salePrice < item.product.basePrice)
      ? (item.product.basePrice - item.product.salePrice)
      : 0;
    let unitPrice = item.product.salePrice || item.product.basePrice;
    if (item.variant) {
      if (item.variant.salePrice && item.variant.salePrice < item.variant.price) {
        unitPrice = item.variant.salePrice;
      } else if (discount > 0) {
        unitPrice = Math.max(0, item.variant.price - discount);
      } else {
        unitPrice = item.variant.price;
      }
    }
    const imageUrl = item.variant?.imageUrl || item.product.images[0]?.url || '';

    return {
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      title: item.product.title,
      variantTitle: item.variant?.title || 'Standard',
      sku: item.variant?.sku || item.product.sku,
      unitPrice,
      quantity: item.quantity,
      totalPrice: unitPrice * item.quantity,
      image: imageUrl,
      material: item.product.material,
      finish: item.variant?.finish || item.product.finish,
    };
  });

  const subtotal = items.reduce((acc, item) => acc + item.totalPrice, 0);
  const count = items.reduce((acc, item) => acc + item.quantity, 0);

  res.json({
    success: true,
    data: {
      cartId: cart.id,
      items,
      subtotal,
      count,
    },
  });
};

export const addToCart = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const sessionId = (req.headers['x-session-id'] as string) || req.body.sessionId;
  const { productId, variantId, quantity = 1 } = req.body;

  if (!productId) {
    res.status(400).json({ success: false, message: 'productId is required' });
    return;
  }

  let cart = await prisma.cart.findFirst({
    where: userId ? { userId } : { sessionId },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: {
        userId: userId || null,
        sessionId: userId ? null : sessionId || `sess_${Date.now()}`,
      },
    });
  }

  // Check if item already exists
  const existingItem = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      productId,
      variantId: variantId || null,
    },
  });

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + parseInt(String(quantity), 10) },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        variantId: variantId || null,
        quantity: parseInt(String(quantity), 10) || 1,
      },
    });
  }

  res.json({ success: true, message: 'Item added to cart' });
};

export const updateCartItem = async (req: Request, res: Response): Promise<void> => {
  const { itemId } = req.params;
  const { quantity } = req.body;

  const parsedQty = parseInt(String(quantity), 10);

  if (parsedQty <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: parsedQty },
    });
  }

  res.json({ success: true, message: 'Cart updated' });
};

export const removeCartItem = async (req: Request, res: Response): Promise<void> => {
  const { itemId } = req.params;
  await prisma.cartItem.delete({ where: { id: itemId } });
  res.json({ success: true, message: 'Item removed from cart' });
};
