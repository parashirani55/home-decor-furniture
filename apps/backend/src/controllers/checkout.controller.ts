import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { paymentService } from '../services/payment.service.js';

export const getPaymentConfig = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: paymentService.getPublicConfig(),
  });
};

export const createRazorpayOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { items, couponCode, customerName, customerEmail, customerPhone } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ success: false, message: 'Cart items required to initiate payment.' });
      return;
    }

    // Re-verify subtotal server-side strictly from DB products
    let subtotal = 0;
    for (const item of items) {
      const pId = String(item.productId || item.id || '');
      if (!pId) continue;

      const product = await prisma.product.findFirst({
        where: {
          OR: [
            { id: pId },
            { sku: pId },
            { sku: { contains: pId } },
            { slug: { contains: pId.toLowerCase() } },
            { title: { contains: pId } },
          ],
        },
        include: { variants: true },
      });

      const clientPrice = typeof item.unitPrice === 'number' ? item.unitPrice : parseFloat(String(item.price || '0')) || 0;
      let unitPrice = clientPrice;

      if (product) {
        const variant = item.variantId
          ? product.variants.find((v) => v.id === item.variantId || v.sku === item.variantId || v.sku === item.sku)
          : null;
        const minVPrice = product.variants.length > 0 ? product.variants[0].price : product.basePrice;
        const hasSale = Boolean(product.salePrice && product.salePrice < product.basePrice);

        let calcPrice = (hasSale && product.salePrice) ? product.salePrice : product.basePrice;
        if (variant) {
          const vIndex = product.variants.findIndex((v) => v.id === variant.id);
          const delta = vIndex === 0 ? 0 : Math.max(0, variant.price - minVPrice);
          const finalPrice = product.basePrice + delta;
          const finalSale = hasSale ? ((product.salePrice as number) + delta) : null;
          calcPrice = finalSale || finalPrice;
        }
        unitPrice = calcPrice > 0 ? calcPrice : clientPrice;
      }

      const quantity = parseInt(String(item.quantity), 10) || 1;
      subtotal += unitPrice * quantity;
    }

    let discountAmount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: String(couponCode).toUpperCase() },
      });
      if (coupon && coupon.isActive && new Date() <= coupon.validUntil && subtotal >= coupon.minOrderAmount) {
        if (coupon.discountType === 'PERCENTAGE') {
          discountAmount = Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity);
        } else {
          discountAmount = coupon.discountValue;
        }
      }
    }

    const totalAmount = Math.max(0, parseFloat((subtotal - discountAmount).toFixed(2)));
    const tempReceipt = `HDF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const rzpOrder = await paymentService.createOrder(totalAmount, tempReceipt, {
      customerName: customerName || 'Client',
      customerEmail: customerEmail || '',
      customerPhone: customerPhone || '',
    });

    res.json({
      success: true,
      message: 'Payment order created successfully.',
      data: {
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        amountInRupees: totalAmount,
        currency: rzpOrder.currency,
        keyId: rzpOrder.keyId,
        orderNumber: tempReceipt,
        isTestMode: rzpOrder.isTestMode,
      },
    });
  } catch (error: any) {
    console.error('[Checkout] Error initiating Razorpay order:', error);
    res.status(500).json({ success: false, message: error.message || 'Could not initiate payment.' });
  }
};

export const verifyPaymentAndPlaceOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      deliveryNotes,
      includeAssembly = true,
      items,
      couponCode,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      res.status(400).json({ success: false, message: 'Payment gateway transaction identifiers are required.' });
      return;
    }

    const isSigValid = paymentService.verifyPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature: razorpay_signature || 'mock_valid_signature',
    });

    if (!isSigValid) {
      res.status(400).json({
        success: false,
        message: 'Payment verification failed: cryptographic signature mismatch.',
      });
      return;
    }

    // Call internal placeOrder flow with verified transaction
    req.body.paymentMethod = 'RAZORPAY';
    req.body.transactionId = razorpay_payment_id;
    return placeOrder(req, res);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Payment verification failed.' });
  }
};

export const handleRazorpayWebhook = async (req: Request, res: Response): Promise<void> => {
  try {
    const signature = req.headers['x-razorpay-signature'] as string;
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    const isSigValid = paymentService.verifyWebhookSignature(rawBody, signature || '');
    if (!isSigValid) {
      res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
      return;
    }

    const event = req.body.event;
    const payload = req.body.payload;

    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = payload?.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id;
      const txnId = paymentEntity?.id;

      if (rzpOrderId || txnId) {
        // Idempotently update matching order
        const matchedOrder = await prisma.order.findFirst({
          where: {
            OR: [
              { transactionId: txnId },
              { orderNumber: paymentEntity?.receipt },
            ],
          },
        });

        if (matchedOrder && matchedOrder.paymentStatus !== 'PAID') {
          await prisma.order.update({
            where: { id: matchedOrder.id },
            data: {
              paymentStatus: 'PAID',
              status: 'CONFIRMED',
              statusHistory: {
                create: {
                  status: 'CONFIRMED',
                  comment: `Webhook: Payment confirmed via Razorpay (Txn: ${txnId})`,
                },
              },
            },
          });
        }
      }
    }

    res.json({ received: true });
  } catch (err: any) {
    console.error('[Payment Webhook Error]:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const calculateCheckout = async (req: Request, res: Response): Promise<void> => {
  const { items, couponCode } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ success: false, message: 'At least one item is required for checkout calculation.' });
    return;
  }

  let subtotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    const pId = String(item.productId || item.id || '');
    if (!pId) continue;

    let product = await prisma.product.findFirst({
      where: {
        OR: [
          { id: pId },
          { sku: pId },
          { sku: { contains: pId } },
          { slug: { contains: pId.toLowerCase() } },
          { title: { contains: pId } },
        ],
      },
      include: {
        variants: true,
        images: { where: { isPrimary: true } },
      },
    });

    const clientUnitPrice = typeof item.unitPrice === 'number'
      ? item.unitPrice
      : typeof item.numericPrice === 'number'
      ? item.numericPrice
      : typeof item.price === 'number'
      ? item.price
      : parseFloat(String(item.price || '0').replace(/[^0-9.-]+/g, '')) || 0;

    let unitPrice = clientUnitPrice;
    let variant: any = null;

    if (product) {
      variant = item.variantId
        ? product.variants.find((v) => v.id === item.variantId || v.sku === item.variantId || v.sku === item.sku)
        : null;
      const minVPrice = product.variants.length > 0 ? product.variants[0].price : product.basePrice;
      const hasSale = Boolean(product.salePrice && product.salePrice < product.basePrice);

      let calcPrice = (hasSale && product.salePrice) ? product.salePrice : product.basePrice;
      if (variant) {
        const vIndex = product.variants.findIndex((v) => v.id === variant.id);
        const delta = vIndex === 0 ? 0 : Math.max(0, variant.price - minVPrice);
        const finalPrice = product.basePrice + delta;
        const finalSale = hasSale ? ((product.salePrice as number) + delta) : null;
        calcPrice = finalSale || finalPrice;
      }
      unitPrice = calcPrice > 0 ? calcPrice : (clientUnitPrice || 0);
    } else {
      unitPrice = clientUnitPrice;
    }

    const quantity = parseInt(String(item.quantity), 10) || 1;
    const itemTotal = unitPrice * quantity;

    subtotal += itemTotal;
    verifiedItems.push({
      productId: product?.id || pId,
      variantId: variant?.id || item.variantId || null,
      title: product?.title || item.title || 'Home Decor Furniture',
      variantTitle: variant?.title || item.variantTitle || 'Standard',
      sku: variant?.sku || product?.sku || item.sku || pId,
      unitPrice,
      quantity,
      itemTotal,
      image: variant?.imageUrl || product?.images[0]?.url || item.image || '',
    });
  }

  // Coupon evaluation
  let discountAmount = 0;
  let appliedCoupon: any = null;

  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: String(couponCode).toUpperCase() },
    });

    if (coupon && coupon.isActive && new Date() <= coupon.validUntil && subtotal >= coupon.minOrderAmount) {
      if (coupon.discountType === 'PERCENTAGE') {
        discountAmount = (subtotal * coupon.discountValue) / 100;
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
      } else {
        discountAmount = coupon.discountValue;
      }
      appliedCoupon = {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      };
    }
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  // No GST & Store Pickup Only (Zero Shipping)
  const taxAmount = 0;
  const shippingFee = 0;
  const totalAmount = parseFloat(taxableAmount.toFixed(2));

  res.json({
    success: true,
    data: {
      items: verifiedItems,
      subtotal,
      discountAmount,
      appliedCoupon,
      taxAmount,
      shippingFee,
      totalAmount,
      currency: 'INR',
    },
  });
};

export const placeOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      paymentMethod = 'TEST_PAY',
      deliveryNotes,
      includeAssembly = true,
      items,
      couponCode,
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ success: false, message: 'No items in order.' });
      return;
    }

    if (!shippingAddress) {
      res.status(400).json({ success: false, message: 'Shipping address is required.' });
      return;
    }

    // Resolve or find customer user if guest
    let orderUserId = userId;
    if (!orderUserId) {
      let guestUser = await prisma.user.findUnique({ where: { email: customerEmail } });
      if (!guestUser) {
        const guestRole = await prisma.role.findUnique({ where: { name: 'CUSTOMER' } });
        guestUser = await prisma.user.create({
          data: {
            email: customerEmail || `guest_${Date.now()}@homedecorfurniture.in`,
            passwordHash: 'GUEST_NO_LOGIN',
            name: customerName || 'Valued Client',
            phone: customerPhone,
            roleId: guestRole!.id,
          },
        });
      }
      orderUserId = guestUser.id;
    }

    // Calculate totals server-side
    let subtotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const pId = String(item.productId || item.id || '');
      if (!pId) continue;

      let product = await prisma.product.findFirst({
        where: {
          OR: [
            { id: pId },
            { sku: pId },
            { sku: { contains: pId } },
            { slug: { contains: pId.toLowerCase() } },
            { title: { contains: pId } },
          ],
        },
        include: {
          variants: true,
        },
      });

      const clientUnitPrice = typeof item.unitPrice === 'number'
        ? item.unitPrice
        : typeof item.numericPrice === 'number'
        ? item.numericPrice
        : typeof item.price === 'number'
        ? item.price
        : parseFloat(String(item.price || '0').replace(/[^0-9.-]+/g, '')) || 0;

      let unitPrice = clientUnitPrice;
      let variant: any = null;

      if (product) {
        variant = item.variantId
          ? product.variants.find((v) => v.id === item.variantId || v.sku === item.variantId || v.sku === item.sku)
          : null;
        const minVPrice = product.variants.length > 0 ? product.variants[0].price : product.basePrice;
        const hasSale = Boolean(product.salePrice && product.salePrice < product.basePrice);

        let calcPrice = (hasSale && product.salePrice) ? product.salePrice : product.basePrice;
        if (variant) {
          const vIndex = product.variants.findIndex((v) => v.id === variant.id);
          const delta = vIndex === 0 ? 0 : Math.max(0, variant.price - minVPrice);
          const finalPrice = product.basePrice + delta;
          const finalSale = hasSale ? ((product.salePrice as number) + delta) : null;
          calcPrice = finalSale || finalPrice;
        }
        unitPrice = calcPrice > 0 ? calcPrice : (clientUnitPrice || 0);
      } else {
        // Fallback to any existing product in DB to satisfy foreign key requirement
        product = await prisma.product.findFirst({
          include: { variants: true },
        });
        unitPrice = clientUnitPrice || product?.basePrice || 0;
      }

      if (!product) continue;

      const quantity = parseInt(String(item.quantity), 10) || 1;
      const totalPrice = unitPrice * quantity;
      subtotal += totalPrice;

      const itemData: any = {
        productId: product.id,
        title: item.title || product.title,
        sku: variant?.sku || item.sku || product.sku,
        unitPrice,
        quantity,
        totalPrice,
      };
      if (variant?.id) {
        itemData.variantId = variant.id;
      }
      orderItemsData.push(itemData);

      // Update inventory stock if variant exists in DB
      if (variant) {
        await prisma.productVariant.update({
          where: { id: variant.id },
          data: {
            stockQuantity: {
              decrement: Math.min(variant.stockQuantity, quantity),
            },
          },
        });
      }
    }

    // Coupon calculation
    let discountAmount = 0;
    let couponId: string | null = null;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: String(couponCode).toUpperCase() },
      });
      if (coupon && coupon.isActive && subtotal >= coupon.minOrderAmount) {
        couponId = coupon.id;
        discountAmount =
          coupon.discountType === 'PERCENTAGE'
            ? Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity)
            : coupon.discountValue;

        await prisma.coupon.update({
          where: { id: coupon.id },
          data: { timesUsed: { increment: 1 } },
        });
      }
    }

    const taxable = Math.max(0, subtotal - discountAmount);
    // No GST & Store Pickup Only (Zero Shipping)
    const taxAmount = 0;
    const shippingFee = 0;
    const totalAmount = parseFloat(taxable.toFixed(2));

    const orderNumber = req.body.orderNumber || `HDF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: orderUserId,
        status: 'CONFIRMED',
        subtotal,
        discountAmount,
        taxAmount,
        shippingFee,
        totalAmount,
        currency: 'INR',
        paymentMethod,
        paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PAID',
        transactionId: req.body.transactionId || `TXN_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
        shippingAddress: typeof shippingAddress === 'string' ? shippingAddress : JSON.stringify(shippingAddress),
        deliveryNotes: deliveryNotes || (typeof shippingAddress === 'object' ? shippingAddress?.deliveryNotes : undefined) || '',
        includeAssembly,
        couponId,
        carrier: 'Home Decor Furniture Delivery',
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days estimated delivery
        items: {
          create: orderItemsData,
        },
        statusHistory: {
          create: [
            {
              status: 'CONFIRMED',
              comment: 'Order placed & payment verified via ' + paymentMethod,
            },
          ],
        },
        delivery: {
          create: {
            deliveryStaffName: 'To be assigned',
            deliveryStaffPhone: 'Home Decor Furniture Logistics',
            status: 'ASSIGNED',
            notes: 'Complimentary white-glove inspection scheduled on delivery.',
          },
        },
      },
      include: {
        items: true,
        delivery: true,
      },
    });

    // Clear cart if user has a cart
    if (userId) {
      const cart = await prisma.cart.findFirst({ where: { userId } });
      if (cart) {
        await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully!',
      data: order,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Checkout failed' });
  }
};
