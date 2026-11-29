import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { saveBase64Image } from './upload.controller.js';

export const submitQuotation = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const {
    customerName,
    customerEmail,
    customerPhone,
    roomType,
    woodType = 'SAAGWOOD',
    finish,
    dimensions,
    fabricChoice,
    estimatedBudget,
    notes,
    referenceImageUrl,
    referenceImages,
    image,
    imageUrl,
  } = req.body;

  if (!customerName || !customerEmail || !customerPhone || !dimensions || !roomType) {
    res.status(400).json({
      success: false,
      message: 'Name, email, phone, room type, and dimensions are required.',
    });
    return;
  }

  // Handle uploaded base64 data URI or image URL
  let finalImageUrl: string | null = null;
  const candidateImage =
    referenceImageUrl ||
    (Array.isArray(referenceImages) && referenceImages.length > 0 ? referenceImages[0] : null) ||
    image ||
    imageUrl ||
    null;

  if (typeof candidateImage === 'string' && candidateImage.trim()) {
    if (candidateImage.startsWith('data:image/')) {
      try {
        const saved = saveBase64Image(candidateImage, 'custom-orders', 'custom_quote');
        finalImageUrl = saved.url;
      } catch (err: any) {
        console.error('Failed to save base64 custom order image:', err);
      }
    } else {
      finalImageUrl = candidateImage.trim();
    }
  }

  const quoteNumber = `QUOTE-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const quote = await prisma.quotation.create({
    data: {
      quoteNumber,
      userId: userId || null,
      customerName,
      customerEmail,
      customerPhone,
      roomType,
      woodType,
      finish,
      dimensions,
      fabricChoice,
      estimatedBudget: estimatedBudget ? parseFloat(estimatedBudget) : null,
      notes,
      referenceImageUrl: finalImageUrl,
      status: 'SUBMITTED',
      validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days validity
    },
  });

  res.status(201).json({
    success: true,
    message: 'Your custom furniture inquiry has been submitted! An artisan concierge will prepare your quotation within 24 hours.',
    data: quote,
  });
};

export const listQuotations = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const isInternal = req.user?.roleName !== 'CUSTOMER';
  const { status, search, page = '1', limit = '20' } = req.query;

  const where: any = {};
  if (!isInternal) {
    where.userId = userId;
  }

  if (status) {
    where.status = String(status);
  }

  if (search) {
    const q = String(search);
    where.OR = [
      { quoteNumber: { contains: q } },
      { customerName: { contains: q } },
      { customerEmail: { contains: q } },
    ];
  }

  const isAll = limit === 'all' || limit === '-1';
  const pageNum = parseInt(String(page), 10) || 1;
  const take = isAll ? undefined : (parseInt(String(limit), 10) || 20);
  const skip = isAll ? undefined : (pageNum - 1) * take!;

  const total = await prisma.quotation.count({ where });
  const quotations = await prisma.quotation.findMany({
    where,
    include: {
      items: true,
      assignedTo: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
    ...(skip !== undefined ? { skip } : {}),
    ...(take !== undefined ? { take } : {}),
  });

  res.json({
    success: true,
    total,
    page: isAll ? 1 : pageNum,
    totalPages: isAll ? 1 : Math.ceil(total / (take || 1)),
    limit: isAll ? total : take,
    count: quotations.length,
    data: quotations,
  });
};

export const getQuotationById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const quote = await prisma.quotation.findUnique({
    where: { id },
    include: {
      items: true,
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  if (!quote) {
    res.status(404).json({ success: false, message: 'Quotation not found.' });
    return;
  }

  // Access Control: Customers can only view their own quotations
  const isInternal = req.user?.roleName && req.user.roleName !== 'CUSTOMER';
  if (!isInternal && quote.userId && quote.userId !== req.user?.id) {
    res.status(403).json({ success: false, message: 'Access denied to this quotation.' });
    return;
  }

  res.json({ success: true, data: quote });
};

export const updateQuotation = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const {
    customerName,
    customerEmail,
    customerPhone,
    roomType,
    woodType,
    finish,
    dimensions,
    fabricChoice,
    estimatedBudget,
    estimatedPrice,
    notes,
    referenceImageUrl,
    referenceImages,
    image,
    imageUrl,
    status,
    assignedToId,
    items = [],
  } = req.body;

  const data: any = {};
  if (customerName) data.customerName = customerName;
  if (customerEmail) data.customerEmail = customerEmail;
  if (customerPhone) data.customerPhone = customerPhone;
  if (roomType) data.roomType = roomType;
  if (woodType) data.woodType = woodType;
  if (finish !== undefined) data.finish = finish;
  if (dimensions) data.dimensions = dimensions;
  if (fabricChoice !== undefined) data.fabricChoice = fabricChoice;
  if (estimatedBudget !== undefined && estimatedBudget !== '') data.estimatedBudget = parseFloat(estimatedBudget);
  if (estimatedPrice !== undefined && estimatedPrice !== '') data.estimatedPrice = parseFloat(estimatedPrice);
  if (notes !== undefined) data.notes = notes;
  if (status) data.status = status;
  if (assignedToId !== undefined) data.assignedToId = assignedToId;

  // Handle image update if passed
  const candidateImage =
    referenceImageUrl !== undefined
      ? referenceImageUrl
      : Array.isArray(referenceImages) && referenceImages.length > 0
      ? referenceImages[0]
      : image !== undefined
      ? image
      : imageUrl !== undefined
      ? imageUrl
      : undefined;

  if (candidateImage !== undefined) {
    if (typeof candidateImage === 'string' && candidateImage.startsWith('data:image/')) {
      try {
        const saved = saveBase64Image(candidateImage, 'custom-orders', `quote_${id}`);
        data.referenceImageUrl = saved.url;
      } catch (err: any) {
        console.error('Failed to decode base64 custom order image:', err);
      }
    } else {
      data.referenceImageUrl = candidateImage || null;
    }
  }

  // If line items provided, replace existing items
  if (Array.isArray(items) && items.length > 0) {
    await prisma.quotationItem.deleteMany({ where: { quotationId: id } });
    await prisma.quotationItem.createMany({
      data: items.map((it: any) => ({
        quotationId: id,
        title: it.title,
        description: it.description,
        dimensions: it.dimensions,
        material: it.material,
        quantity: it.quantity || 1,
        unitPrice: parseFloat(it.unitPrice),
        totalPrice: parseFloat(it.totalPrice || it.unitPrice),
      })),
    });
  }

  const updated = await prisma.quotation.update({
    where: { id },
    data,
    include: { items: true },
  });

  res.json({
    success: true,
    message: 'Quotation updated successfully.',
    data: updated,
  });
};

export const customerRespond = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { action } = req.body; // "ACCEPT" or "REJECT"

  if (!['ACCEPT', 'REJECT'].includes(action)) {
    res.status(400).json({ success: false, message: 'Action must be ACCEPT or REJECT.' });
    return;
  }

  const quote = await prisma.quotation.findUnique({ where: { id } });
  if (!quote) {
    res.status(404).json({ success: false, message: 'Quotation not found.' });
    return;
  }

  const newStatus = action === 'ACCEPT' ? 'ACCEPTED' : 'REJECT';
  const updated = await prisma.quotation.update({
    where: { id },
    data: { status: newStatus },
  });

  res.json({
    success: true,
    message: `Quotation has been ${newStatus.toLowerCase()}.`,
    data: updated,
  });
};

export const convertToOrder = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const quote = await prisma.quotation.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!quote) {
    res.status(404).json({ success: false, message: 'Quotation not found.' });
    return;
  }

  if (quote.convertedOrderId) {
    res.status(400).json({ success: false, message: 'This quotation has already been converted to an order.' });
    return;
  }

  // Find or create customer
  let customerId = quote.userId;
  if (!customerId) {
    let customer = await prisma.user.findUnique({ where: { email: quote.customerEmail } });
    if (!customer) {
      const custRole = await prisma.role.findUnique({ where: { name: 'CUSTOMER' } });
      customer = await prisma.user.create({
        data: {
          email: quote.customerEmail,
          passwordHash: 'CUSTOM_QUOTE_USER',
          name: quote.customerName,
          phone: quote.customerPhone,
          roleId: custRole!.id,
        },
      });
    }
    customerId = customer.id;
  }

  // Find a product or default custom product
  const defaultProduct = await prisma.product.findFirst();

  const subtotal = quote.estimatedPrice || quote.items.reduce((acc, it) => acc + it.totalPrice, 0) || 50000;
  const taxAmount = parseFloat((subtotal * 0.18).toFixed(2));
  const totalAmount = parseFloat((subtotal + taxAmount).toFixed(2));

  const orderNumber = `VAR-CUSTOM-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: customerId,
      status: 'CONFIRMED',
      subtotal,
      discountAmount: 0,
      taxAmount,
      shippingFee: 0,
      totalAmount,
      paymentMethod: 'TEST_PAY',
      paymentStatus: 'PAID',
      transactionId: `TXN_QUOTE_${Date.now()}`,
      shippingAddress: JSON.stringify({
        fullName: quote.customerName,
        phone: quote.customerPhone,
        street: 'Khad Pith Grass Market, Opp. Shiv Krupa Weigh Bridge, Bapu Nagar',
        city: 'Rajkot',
        state: 'Gujarat',
        postalCode: '360002',
      }),
      deliveryNotes: `Bespoke commission converted from Quote #${quote.quoteNumber}. Dimensions: ${quote.dimensions}, Wood: ${quote.woodType}`,
      carrier: 'Home Decor Furniture Delivery',
      estimatedDelivery: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 3 weeks handcrafted made-to-order
      items: {
        create: quote.items.length > 0 ? quote.items.map((it) => ({
          productId: defaultProduct!.id,
          title: `Custom Bespoke: ${it.title}`,
          sku: `CUSTOM-${quote.quoteNumber}`,
          unitPrice: it.unitPrice,
          quantity: it.quantity,
          totalPrice: it.totalPrice,
          customNotes: `${it.dimensions} - ${it.material}${quote.referenceImageUrl ? ` | Ref: ${quote.referenceImageUrl}` : ''}`,
        })) : [
          {
            productId: defaultProduct!.id,
            title: `Custom Commission - ${quote.roomType}`,
            sku: `CUSTOM-${quote.quoteNumber}`,
            unitPrice: subtotal,
            quantity: 1,
            totalPrice: subtotal,
            customNotes: `${quote.dimensions} in ${quote.woodType} (${quote.finish})${quote.referenceImageUrl ? ` | Ref: ${quote.referenceImageUrl}` : ''}`,
          },
        ],
      },
      statusHistory: {
        create: {
          status: 'CONFIRMED',
          comment: `Converted from custom quotation #${quote.quoteNumber}`,
        },
      },
      delivery: {
        create: {
          deliveryStaffName: 'Master Artisan Delivery Team',
          deliveryStaffPhone: '+91 98290 12345',
          status: 'ASSIGNED',
          notes: 'Special white-glove inspection on custom commission.',
        },
      },
    },
  });

  // Mark quotation as converted
  await prisma.quotation.update({
    where: { id: quote.id },
    data: {
      status: 'CONVERTED_TO_ORDER',
      convertedOrderId: order.id,
    },
  });

  res.json({
    success: true,
    message: `Quotation #${quote.quoteNumber} successfully converted to Order #${order.orderNumber}!`,
    data: order,
  });
};

export const deleteQuotation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.quotation.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Quotation not found.' });
      return;
    }

    await prisma.quotationItem.deleteMany({ where: { quotationId: id } });
    await prisma.quotation.delete({ where: { id } });

    res.json({ success: true, message: `Quotation #${existing.quoteNumber} deleted successfully.` });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to delete quotation' });
  }
};
