import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const listOrders = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const isInternal = req.user?.roleName !== 'CUSTOMER';
  const { status, search, paymentStatus, page = '1', limit = '20' } = req.query;

  const where: any = {};
  const andClauses: any[] = [];

  if (!isInternal) {
    // Customers only see their own orders (matching their user ID or their registered email)
    if (req.user?.email) {
      andClauses.push({
        OR: [
          { userId },
          { user: { email: req.user.email } },
        ],
      });
    } else if (userId) {
      andClauses.push({ userId });
    }
  }

  if (status) {
    where.status = String(status);
  }

  if (paymentStatus) {
    where.paymentStatus = String(paymentStatus);
  }

  if (search) {
    const q = String(search);
    andClauses.push({
      OR: [
        { orderNumber: { contains: q } },
        { user: { name: { contains: q } } },
        { user: { email: { contains: q } } },
        { trackingNumber: { contains: q } },
      ],
    });
  }

  if (andClauses.length > 0) {
    where.AND = andClauses;
  }

  const pageNum = parseInt(String(page), 10) || 1;
  const take = limit === 'all' ? 1000 : (parseInt(String(limit), 10) || 20);
  const skip = (pageNum - 1) * take;

  const total = await prisma.order.count({ where });
  const orders = await prisma.order.findMany({
    where,
    include: {
      user: {
        select: {
          name: true,
          email: true,
          phone: true,
          customerProfile: {
            select: { companyName: true, gstNumber: true },
          },
        },
      },
      items: {
        include: {
          product: {
            include: {
              images: true,
              category: { select: { id: true, name: true } },
            },
          },
          variant: true,
        },
      },
      delivery: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
    skip,
    take,
  });

  function formatOrderResponse(ord: any) {
    let parsedAddress: any = null;
    if (typeof ord.shippingAddress === 'string') {
      try {
        parsedAddress = JSON.parse(ord.shippingAddress);
      } catch {
        parsedAddress = { street: ord.shippingAddress };
      }
    } else {
      parsedAddress = ord.shippingAddress || {};
    }

    const cleanDeliveryNotes = ord.deliveryNotes || parsedAddress?.deliveryNotes || '';

    const addressParts = [
      parsedAddress.street,
      parsedAddress.landmark ? `Near ${parsedAddress.landmark}` : null,
      parsedAddress.city,
      parsedAddress.state,
      parsedAddress.postalCode ? `- ${parsedAddress.postalCode}` : null,
    ].filter(Boolean).join(', ');

    return {
      ...ord,
      shippingAddressParsed: parsedAddress,
      formattedShippingAddress: addressParts || ord.shippingAddress,
      customerRecipientName: parsedAddress?.fullName || ord.user?.name || 'Customer',
      customerPhone: parsedAddress?.phone || ord.user?.phone || null,
      deliveryNotes: cleanDeliveryNotes,
    };
  }

  const formattedOrders = orders.map(formatOrderResponse);

  res.json({
    success: true,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / take),
    data: formattedOrders,
  });
};

export const getOrderById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const userId = req.user?.id;
  const isInternal = req.user?.roleName !== 'CUSTOMER';

  const andClauses: any[] = [
    {
      OR: [{ id }, { orderNumber: id }],
    },
  ];

  if (!isInternal && userId) {
    if (req.user?.email) {
      andClauses.push({
        OR: [
          { userId },
          { user: { email: req.user.email } },
        ],
      });
    } else {
      andClauses.push({ userId });
    }
  }

  const order = await prisma.order.findFirst({
    where: { AND: andClauses },
    include: {
      user: {
        select: { id: true, name: true, email: true, phone: true },
      },
      items: {
        include: {
          product: {
            include: {
              images: true,
              category: { select: { id: true, name: true } },
            },
          },
          variant: true,
        },
      },
      statusHistory: { orderBy: { createdAt: 'asc' } },
      delivery: true,
      coupon: true,
    },
  });

  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found or access denied.' });
    return;
  }

  let parsedAddress: any = null;
  if (typeof order.shippingAddress === 'string') {
    try {
      parsedAddress = JSON.parse(order.shippingAddress);
    } catch {
      parsedAddress = { street: order.shippingAddress };
    }
  } else {
    parsedAddress = order.shippingAddress || {};
  }

  const cleanDeliveryNotes = order.deliveryNotes || parsedAddress?.deliveryNotes || '';

  const addressParts = [
    parsedAddress.street,
    parsedAddress.landmark ? `Near ${parsedAddress.landmark}` : null,
    parsedAddress.city,
    parsedAddress.state,
    parsedAddress.postalCode ? `- ${parsedAddress.postalCode}` : null,
  ].filter(Boolean).join(', ');

  const formattedOrder = {
    ...order,
    shippingAddressParsed: parsedAddress,
    formattedShippingAddress: addressParts || order.shippingAddress,
    customerRecipientName: parsedAddress?.fullName || order.user?.name || 'Customer',
    customerPhone: parsedAddress?.phone || order.user?.phone || null,
    deliveryNotes: cleanDeliveryNotes,
  };

  res.json({ success: true, data: formattedOrder });
};

export const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { status, comment } = req.body;

  const validStatuses = [
    'PENDING_PAYMENT',
    'CONFIRMED',
    'PROCESSING',
    'READY_FOR_DISPATCH',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'RETURN_REQUESTED',
    'RETURNED',
    'REFUNDED',
  ];

  if (!validStatuses.includes(status)) {
    res.status(400).json({ success: false, message: `Invalid status: ${status}` });
    return;
  }

  const existingOrder = await prisma.order.findUnique({ where: { id } });
  if (!existingOrder) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status,
      statusHistory: {
        create: {
          status,
          comment: comment || `Status updated to ${status} by staff`,
          changedById: req.user?.id,
        },
      },
    },
    include: { statusHistory: true },
  });

  // Record audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user?.id,
      action: 'UPDATE_ORDER_STATUS',
      resource: 'Order',
      resourceId: id,
      details: JSON.stringify({ from: existingOrder.status, to: status, comment }),
    },
  });

  res.json({
    success: true,
    message: `Order status updated to ${status}`,
    data: updated,
  });
};

export const updateOrderTracking = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { carrier, trackingNumber, estimatedDelivery } = req.body;

  const updated = await prisma.order.update({
    where: { id },
    data: {
      ...(carrier && { carrier }),
      ...(trackingNumber && { trackingNumber }),
      ...(estimatedDelivery && { estimatedDelivery: new Date(estimatedDelivery) }),
    },
  });

  res.json({
    success: true,
    message: 'Tracking details updated',
    data: updated,
  });
};

export const getOrderInvoice = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const isInternal = req.user?.roleName !== 'CUSTOMER';
  const userId = req.user?.id;

  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id }, { orderNumber: id }],
      ...(!isInternal && userId ? { userId } : {}),
    },
    include: {
      user: {
        include: {
          customerProfile: true,
        },
      },
      items: {
        include: {
          product: {
            select: {
              title: true,
              material: true,
              woodType: true,
              finish: true,
              images: true,
            },
          },
        },
      },
      coupon: true,
    },
  });

  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found or invoice unauthorized.' });
    return;
  }

  // Parse shipping address
  let shippingAddr: any = {};
  try {
    shippingAddr = typeof order.shippingAddress === 'string' ? JSON.parse(order.shippingAddress) : order.shippingAddress;
  } catch {
    shippingAddr = { street: order.shippingAddress, fullName: order.user?.name, city: 'Jaipur', state: 'Rajasthan' };
  }

  // Calculate tax breakdown (if order has recorded tax)
  const isIntraState = !shippingAddr.state || shippingAddr.state.toLowerCase().includes('rajasthan');
  const totalTax = (typeof order.taxAmount === 'number' && !isNaN(order.taxAmount)) ? order.taxAmount : 0;
  const cgst = isIntraState ? parseFloat((totalTax / 2).toFixed(2)) : 0;
  const sgst = isIntraState ? parseFloat((totalTax / 2).toFixed(2)) : 0;
  const igst = !isIntraState ? totalTax : 0;

  const rawDigits = order.orderNumber.replace(/[^0-9]/g, '');
  const invoiceSuffix = rawDigits ? rawDigits.slice(-4).padStart(4, '0') : '1001';
  const invoiceNumber = `INV-${new Date(order.createdAt).getFullYear()}-${invoiceSuffix}`;

  const invoiceData = {
    invoiceNumber,
    invoiceDate: order.createdAt,
    placeOfSupply: `${shippingAddr.state || 'Rajasthan'} (State Code: ${isIntraState ? '08' : '24'})`,
    reverseCharge: 'NO',
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      transactionId: order.transactionId || `TXN-VAR-${rawDigits || '9921'}`,
      currency: order.currency || 'INR',
    },
    seller: {
      companyName: 'Home Decor Furniture',
      brand: 'Home Decor Furniture',
      legalAddress: 'Plot 45-48, Sitapura Industrial Area, Phase III, Jaipur, Rajasthan - 302022',
      gstin: '08AAACV1234F1Z0',
      cin: 'U36100RJ1977PTC012345',
      state: 'Rajasthan',
      stateCode: '08',
      email: 'care@homedecorfurniture.in',
      phone: '+91 141 277 8899',
    },
    buyer: {
      name: shippingAddr.fullName || order.user?.name || 'Valued Client',
      phone: shippingAddr.phone || order.user?.phone || '',
      email: order.user?.email || '',
      companyName: order.user?.customerProfile?.companyName || null,
      gstin: order.user?.customerProfile?.gstNumber || null,
      shippingAddress: shippingAddr,
      billingAddress: shippingAddr,
    },
    items: order.items.map((it, idx) => ({
      index: idx + 1,
      id: it.id,
      title: it.title,
      woodType: it.product?.woodType || 'Solid Saagwood',
      finish: it.product?.finish || 'Natural Matte Polish',
      sku: it.sku,
      hsnCode: '9403', // Wooden furniture HSN
      unitPrice: it.unitPrice,
      quantity: it.quantity,
      totalPrice: it.totalPrice,
      taxableAmount: it.totalPrice,
      gstRate: 18,
    })),
    financials: {
      subtotal: order.subtotal,
      discountAmount: order.discountAmount,
      shippingFee: order.shippingFee,
      taxAmount: totalTax,
      cgst,
      sgst,
      igst,
      isIntraState,
      totalAmount: order.totalAmount,
    },
    terms: [
      'Authentic certified solid wood crafted under strict artisanal seasoning.',
      'Includes 5-Year Comprehensive Artisan Warranty covering structural integrity.',
      'Goods once sold are covered under Home Decor Furniture Support.',
    ],
  };

  res.json({
    success: true,
    data: invoiceData,
  });
};

export const deleteOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }

    // Delete associated order items, status history, and delivery assignments
    await prisma.deliveryAssignment.deleteMany({ where: { orderId: id } });
    await prisma.orderStatusHistory.deleteMany({ where: { orderId: id } });
    await prisma.orderItem.deleteMany({ where: { orderId: id } });
    await prisma.order.delete({ where: { id } });

    res.json({ success: true, message: `Order #${existing.orderNumber} deleted successfully.` });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to delete order' });
  }
};


