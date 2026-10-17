import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const listInventory = async (req: Request, res: Response): Promise<void> => {
  const { warehouseId, lowStockOnly, page = '1', limit = '20' } = req.query;

  const where: any = {};
  if (warehouseId) where.warehouseId = String(warehouseId);

  const isAll = limit === 'all' || limit === '-1';
  const pageNum = parseInt(String(page), 10) || 1;
  const take = isAll ? undefined : (parseInt(String(limit), 10) || 20);
  const skip = isAll ? undefined : (pageNum - 1) * take!;

  const total = await prisma.inventoryItem.count({ where });
  const inventory = await prisma.inventoryItem.findMany({
    where,
    include: {
      product: {
        select: { id: true, title: true, sku: true, material: true },
      },
      variant: {
        select: { id: true, title: true, sku: true, size: true, finish: true, stockQuantity: true },
      },
      warehouse: {
        select: { id: true, name: true, code: true, city: true },
      },
    },
    orderBy: { updatedAt: 'desc' },
    ...(skip !== undefined ? { skip } : {}),
    ...(take !== undefined ? { take } : {}),
  });

  const formatted = inventory.map((inv) => ({
    id: inv.id,
    productId: inv.productId,
    productTitle: inv.product.title,
    productSku: inv.product.sku,
    material: inv.product.material,
    variantId: inv.variantId,
    variantTitle: inv.variant?.title || 'Standard',
    variantSku: inv.variant?.sku || inv.product.sku,
    finish: inv.variant?.finish,
    warehouse: inv.warehouse.name,
    warehouseCode: inv.warehouse.code,
    warehouseCity: inv.warehouse.city,
    quantityAvailable: inv.quantityAvailable,
    quantityReserved: inv.quantityReserved,
    lowStockThreshold: inv.lowStockThreshold,
    isLowStock: inv.quantityAvailable <= inv.lowStockThreshold,
  }));

  const results = lowStockOnly === 'true' ? formatted.filter((f) => f.isLowStock) : formatted;

  res.json({
    success: true,
    total,
    page: isAll ? 1 : pageNum,
    totalPages: isAll ? 1 : Math.ceil(total / (take || 1)),
    limit: isAll ? total : take,
    count: results.length,
    lowStockCount: formatted.filter((f) => f.isLowStock).length,
    data: results,
  });
};

export const adjustStock = async (req: Request, res: Response): Promise<void> => {
  const { inventoryId, type, quantity, reason } = req.body;
  // type: "INWARD" | "OUTWARD" | "ADJUSTMENT"

  if (!inventoryId || !type || quantity === undefined || !reason) {
    res.status(400).json({
      success: false,
      message: 'inventoryId, type, quantity, and reason are required.',
    });
    return;
  }

  const inventory = await prisma.inventoryItem.findUnique({
    where: { id: inventoryId },
    include: { product: true, variant: true },
  });

  if (!inventory) {
    res.status(404).json({ success: false, message: 'Inventory item not found.' });
    return;
  }

  const changeQty = parseInt(String(quantity), 10);
  let newQuantity = inventory.quantityAvailable;

  if (type === 'INWARD') {
    newQuantity += changeQty;
  } else if (type === 'OUTWARD') {
    newQuantity = Math.max(0, newQuantity - changeQty);
  } else if (type === 'ADJUSTMENT') {
    newQuantity = changeQty;
  }

  // Update inventory item
  const updated = await prisma.inventoryItem.update({
    where: { id: inventoryId },
    data: { quantityAvailable: newQuantity },
  });

  // Also update variant stockQuantity if variant exists
  if (inventory.variantId) {
    await prisma.productVariant.update({
      where: { id: inventory.variantId },
      data: { stockQuantity: newQuantity },
    });
  }

  // Record in StockMovement ledger
  const movement = await prisma.stockMovement.create({
    data: {
      warehouseId: inventory.warehouseId,
      sku: inventory.variant?.sku || inventory.product.sku,
      type,
      quantity: changeQty,
      reason,
      createdBy: req.user?.email || 'admin',
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user?.id,
      action: 'STOCK_ADJUSTMENT',
      resource: 'InventoryItem',
      resourceId: inventoryId,
      details: JSON.stringify({ type, changeQty, newQuantity, reason }),
    },
  });

  res.json({
    success: true,
    message: `Stock successfully updated. New quantity: ${newQuantity}`,
    data: { updated, movement },
  });
};

export const listStockMovements = async (req: Request, res: Response): Promise<void> => {
  const movements = await prisma.stockMovement.findMany({
    include: {
      warehouse: { select: { name: true, code: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  res.json({ success: true, count: movements.length, data: movements });
};

export const listWarehouses = async (req: Request, res: Response): Promise<void> => {
  const warehouses = await prisma.warehouse.findMany({
    where: { isActive: true },
    include: {
      _count: { select: { inventoryItems: true } },
    },
  });

  res.json({ success: true, data: warehouses });
};
