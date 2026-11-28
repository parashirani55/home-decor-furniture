import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const listProducts = async (req: Request, res: Response): Promise<void> => {
  const {
    search,
    category,
    material,
    minPrice,
    maxPrice,
    isFeatured,
    isBestseller,
    isNewArrival,
    sort,
    page = '1',
    limit = '20',
  } = req.query;

  const where: any = { isActive: true };

  if (search) {
    const q = String(search);
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { sku: { contains: q } },
      { material: { contains: q } },
      { woodType: { contains: q } },
    ];
  }

  if (category) {
    const catStr = String(category);
    where.category = {
      OR: [{ id: catStr }, { slug: catStr }],
    };
  }

  if (material) {
    where.material = String(material).toUpperCase();
  }

  if (minPrice || maxPrice) {
    where.basePrice = {};
    if (minPrice) where.basePrice.gte = parseFloat(String(minPrice));
    if (maxPrice) where.basePrice.lte = parseFloat(String(maxPrice));
  }

  if (isFeatured === 'true') where.isFeatured = true;
  if (isBestseller === 'true') where.isBestseller = true;
  if (isNewArrival === 'true') where.isNewArrival = true;

  let orderBy: any = { createdAt: 'desc' };
  const isPriceAsc = sort === 'price_asc' || sort === 'asc' || sort === 'price_low_high';
  const isPriceDesc = sort === 'price_desc' || sort === 'desc' || sort === 'price_high_low';
  const isTitleAsc = sort === 'title' || sort === 'name_asc';

  if (isPriceAsc) orderBy = { basePrice: 'asc' };
  if (isPriceDesc) orderBy = { basePrice: 'desc' };
  if (isTitleAsc) orderBy = { title: 'asc' };

  const isAll = limit === 'all' || limit === '-1';
  const pageNum = parseInt(String(page), 10) || 1;
  const take = isAll ? undefined : (parseInt(String(limit), 10) || 20);
  const skip = isAll ? undefined : (pageNum - 1) * take!;

  const total = await prisma.product.count({ where });
  const products = await prisma.product.findMany({
    where,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { displayOrder: 'asc' } },
      variants: { where: { isActive: true }, orderBy: { price: 'asc' } },
      reviews: {
        where: { isApproved: true },
        select: { rating: true },
      },
    },
    orderBy,
    ...(skip !== undefined ? { skip } : {}),
    ...(take !== undefined ? { take } : {}),
  });

  const formatted = products.map((p) => {
    const totalReviews = p.reviews.length;
    const avgRating = totalReviews > 0 ? p.reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews : 5.0;
    const primaryImage = p.images.find((img) => img.isPrimary)?.url || p.images[0]?.url || '';
    const minVPrice = p.variants.length > 0 ? p.variants[0].price : p.basePrice;
    const hasSale = Boolean(p.salePrice && p.salePrice < p.basePrice);

    const variants = p.variants.map((v, idx) => {
      const delta = idx === 0 ? 0 : Math.max(0, v.price - minVPrice);
      const finalPrice = p.basePrice + delta;
      const finalSale = hasSale ? ((p.salePrice as number) + delta) : null;
      return {
        ...v,
        price: finalPrice,
        salePrice: finalSale,
      };
    });

    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      sku: p.sku,
      shortDescription: p.shortDescription,
      description: p.description,
      basePrice: p.basePrice,
      salePrice: p.salePrice,
      material: p.material,
      woodType: p.woodType,
      finish: p.finish,
      dimensions: p.dimensions,
      weightKg: p.weightKg,
      warrantyYears: p.warrantyYears,
      isFeatured: p.isFeatured,
      isBestseller: p.isBestseller,
      isNewArrival: p.isNewArrival,
      category: p.category,
      image: primaryImage,
      images: p.images.map((img) => img.url),
      rating: parseFloat(avgRating.toFixed(1)),
      reviewCount: totalReviews,
      variants,
    };
  });

  if (isPriceAsc) {
    formatted.sort((a, b) => {
      const getPrice = (p: any) => {
        if (p.salePrice && p.salePrice > 0) return p.salePrice;
        if (p.variants && p.variants.length > 0) {
          const vPrices = p.variants.map((v: any) => v.salePrice || v.price).filter((n: number) => !isNaN(n) && n > 0);
          if (vPrices.length > 0) return Math.min(...vPrices);
        }
        return p.basePrice || Number.MAX_SAFE_INTEGER;
      };
      const diff = getPrice(a) - getPrice(b);
      if (diff !== 0) return diff;
      return (a.title || '').localeCompare(b.title || '');
    });
  } else if (isPriceDesc) {
    formatted.sort((a, b) => {
      const getPrice = (p: any) => {
        if (p.salePrice && p.salePrice > 0) return p.salePrice;
        if (p.variants && p.variants.length > 0) {
          const vPrices = p.variants.map((v: any) => v.salePrice || v.price).filter((n: number) => !isNaN(n) && n > 0);
          if (vPrices.length > 0) return Math.max(...vPrices);
        }
        return p.basePrice || 0;
      };
      const diff = getPrice(b) - getPrice(a);
      if (diff !== 0) return diff;
      return (a.title || '').localeCompare(b.title || '');
    });
  }

  res.json({
    success: true,
    total,
    page: isAll ? 1 : pageNum,
    totalPages: isAll ? 1 : Math.ceil(total / (take || 1)),
    limit: isAll ? total : take,
    data: formatted,
  });
};

export const getProductByIdOrSlug = async (req: Request, res: Response): Promise<void> => {
  const { identifier } = req.params;
  const cleanId = decodeURIComponent(identifier || '').trim();
  const altSlug1 = cleanId.replace(/^home-decor-/i, 'varina-');
  const altSlug2 = cleanId.replace(/^varina-/i, 'home-decor-');
  const altSlug3 = cleanId.replace(/^homedecore-/i, 'home-decor-');

  const conditions: any[] = [
    { id: cleanId },
    { slug: cleanId },
    { slug: altSlug1 },
    { slug: altSlug2 },
    { slug: altSlug3 },
    { sku: cleanId },
    { sku: cleanId.replace(/^VAR-/i, 'HDF-') },
    { sku: cleanId.replace(/^HDF-/i, 'VAR-') },
  ];

  const codeMatch = cleanId.match(/(\d{4})/);
  if (codeMatch) {
    conditions.push({ sku: { contains: codeMatch[1] } });
    conditions.push({ slug: { contains: codeMatch[1] } });
  }

  const product = await prisma.product.findFirst({
    where: {
      OR: conditions,
    },
    include: {
      category: true,
      images: { orderBy: { displayOrder: 'asc' } },
      variants: { where: { isActive: true }, orderBy: { price: 'asc' } },
      reviews: {
        where: { isApproved: true },
        include: { user: { select: { name: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found.' });
    return;
  }

  const totalReviews = product.reviews.length;
  const avgRating = totalReviews > 0 ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews : 5.0;
  const primaryImage = product.images.find((img) => img.isPrimary)?.url || product.images[0]?.url || '';
  const minVPrice = product.variants.length > 0 ? product.variants[0].price : product.basePrice;
  const hasSale = Boolean(product.salePrice && product.salePrice < product.basePrice);

  const variants = product.variants.map((v, idx) => {
    const delta = idx === 0 ? 0 : Math.max(0, v.price - minVPrice);
    const finalPrice = product.basePrice + delta;
    const finalSale = hasSale ? ((product.salePrice as number) + delta) : null;
    return {
      ...v,
      price: finalPrice,
      salePrice: finalSale,
    };
  });

  res.json({
    success: true,
    data: {
      ...product,
      variants,
      image: primaryImage,
      images: product.images.map((img) => img.url),
      rating: parseFloat(avgRating.toFixed(1)),
      reviewCount: totalReviews,
    },
  });
};

export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      title,
      slug,
      sku,
      shortDescription,
      description,
      basePrice,
      salePrice,
      material,
      woodType,
      finish,
      dimensions,
      weightKg,
      warrantyYears,
      careInstructions,
      assemblyRequired,
      assemblyNotes,
      isCustomizable,
      categoryId,
      isFeatured,
      isBestseller,
      isNewArrival,
      isActive,
      stockQuantity,
      images = [],
      variants = [],
    } = req.body;

    const generatedSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const generatedSku = sku || `VAR-PRD-${Math.floor(1000 + Math.random() * 9000)}`;

    let targetCategoryId = categoryId;
    if (!targetCategoryId) {
      const firstCat = await prisma.category.findFirst({ select: { id: true } });
      if (firstCat) {
        targetCategoryId = firstCat.id;
      } else {
        const defaultCat = await prisma.category.create({
          data: {
            name: 'Artisan Living',
            slug: 'artisan-living',
            description: 'Handcrafted solid wood luxury furniture',
          },
        });
        targetCategoryId = defaultCat.id;
      }
    }

    const product = await prisma.product.create({
      data: {
        title,
        slug: generatedSlug,
        sku: generatedSku,
        shortDescription,
        description,
        basePrice: parseFloat(basePrice),
        salePrice: salePrice ? parseFloat(salePrice) : null,
        material: material || 'SAAGWOOD',
        woodType: woodType || '100% Solid Aged Saagwood',
        finish: finish || 'Walnut Satin',
        dimensions,
        weightKg: weightKg ? parseFloat(weightKg) : null,
        warrantyYears: warrantyYears ? parseInt(warrantyYears, 10) : 5,
        careInstructions,
        assemblyRequired: assemblyRequired !== undefined ? Boolean(assemblyRequired) : true,
        assemblyNotes: assemblyNotes || 'Assisted vehicle loading & inspection at Rajkot workshop (No Delivery)',
        isCustomizable: isCustomizable !== undefined ? Boolean(isCustomizable) : true,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        categoryId: targetCategoryId,
        isFeatured: Boolean(isFeatured),
        isBestseller: Boolean(isBestseller),
        isNewArrival: Boolean(isNewArrival),
        images: {
          create: images.map((url: string, index: number) => ({
            url,
            isPrimary: index === 0,
            displayOrder: index,
          })),
        },
      },
    });

    // Create variants if provided
    if (variants.length > 0) {
      for (const v of variants) {
        await prisma.productVariant.create({
          data: {
            productId: product.id,
            sku: v.sku || `${product.sku}-V${Math.floor(100 + Math.random() * 900)}`,
            title: v.title || 'Standard',
            size: v.size,
            color: v.color,
            finish: v.finish,
            price: parseFloat(v.price || basePrice),
            salePrice: v.salePrice ? parseFloat(v.salePrice) : null,
            stockQuantity: parseInt(v.stockQuantity || '10', 10),
            imageUrl: images[0] || null,
          },
        });
      }
    } else {
      // Default single variant
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          sku: `${product.sku}-STD`,
          title: 'Standard',
          price: parseFloat(basePrice),
          salePrice: salePrice ? parseFloat(salePrice) : null,
          stockQuantity: stockQuantity ? parseInt(String(stockQuantity), 10) : 10,
          imageUrl: images[0] || null,
        },
      });
    }

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'CREATE_PRODUCT',
        resource: 'Product',
        resourceId: product.id,
        details: JSON.stringify({ title: product.title, sku: product.sku }),
      },
    });

    const fullProduct = await prisma.product.findUnique({
      where: { id: product.id },
      include: { images: true, variants: true, category: true },
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: fullProduct,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to create product' });
  }
};

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
      include: { variants: true, images: true },
    });

    if (!existingProduct) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }

    const data: any = {};
    if (updates.title) data.title = updates.title;
    if (updates.slug) data.slug = updates.slug;
    if (updates.sku) data.sku = updates.sku;
    if (updates.shortDescription !== undefined) data.shortDescription = updates.shortDescription;
    if (updates.description) data.description = updates.description;
    if (updates.basePrice !== undefined) data.basePrice = parseFloat(updates.basePrice);
    if (updates.salePrice !== undefined) data.salePrice = updates.salePrice ? parseFloat(updates.salePrice) : null;
    if (updates.material) data.material = updates.material;
    if (updates.woodType) data.woodType = updates.woodType;
    if (updates.finish) data.finish = updates.finish;
    if (updates.dimensions) data.dimensions = updates.dimensions;
    if (updates.weightKg !== undefined) data.weightKg = updates.weightKg ? parseFloat(updates.weightKg) : null;
    if (updates.assemblyRequired !== undefined) data.assemblyRequired = Boolean(updates.assemblyRequired);
    if (updates.assemblyNotes !== undefined) data.assemblyNotes = updates.assemblyNotes;
    if (updates.isCustomizable !== undefined) data.isCustomizable = Boolean(updates.isCustomizable);
    if (updates.warrantyYears !== undefined) data.warrantyYears = parseInt(String(updates.warrantyYears), 10);
    if (updates.careInstructions !== undefined) data.careInstructions = updates.careInstructions;
    if (updates.categoryId) data.categoryId = updates.categoryId;
    if (updates.isFeatured !== undefined) data.isFeatured = Boolean(updates.isFeatured);
    if (updates.isBestseller !== undefined) data.isBestseller = Boolean(updates.isBestseller);
    if (updates.isNewArrival !== undefined) data.isNewArrival = Boolean(updates.isNewArrival);
    if (updates.isActive !== undefined) data.isActive = Boolean(updates.isActive);

    // 1. Update Product record
    await prisma.product.update({
      where: { id },
      data,
    });

    // 2. Synchronize Images if provided
    if (Array.isArray(updates.images) && updates.images.length > 0) {
      await prisma.productImage.deleteMany({ where: { productId: id } });
      await prisma.productImage.createMany({
        data: updates.images.map((url: string, index: number) => ({
          productId: id,
          url,
          isPrimary: index === 0,
          displayOrder: index,
        })),
      });
    }

    // 3. Synchronize Variants Price, Sale Price & Image
    const effectiveBase = data.basePrice !== undefined ? data.basePrice : existingProduct.basePrice;
    const effectiveSale = data.salePrice !== undefined ? data.salePrice : existingProduct.salePrice;
    const hasSale = Boolean(effectiveSale !== null && effectiveSale !== undefined && effectiveSale < effectiveBase);
    const primaryImg = updates.images?.[0] || existingProduct.images[0]?.url || null;

    if (existingProduct.variants.length > 0) {
      // Find minimum variant price as the base reference
      const sortedVariants = [...existingProduct.variants].sort((a, b) => a.price - b.price);
      const minVariantPrice = sortedVariants[0].price;

      for (const v of existingProduct.variants) {
        const delta = Math.max(0, v.price - minVariantPrice);
        const newPrice = delta === 0 ? effectiveBase : (effectiveBase + delta);
        const newSalePrice = hasSale ? ((effectiveSale as number) + delta) : null;

        await prisma.productVariant.update({
          where: { id: v.id },
          data: {
            price: newPrice,
            salePrice: newSalePrice,
            ...(primaryImg ? { imageUrl: primaryImg } : {}),
          },
        });
      }
    } else {
      // Create standard variant if none existed
      await prisma.productVariant.create({
        data: {
          productId: id,
          sku: `${data.sku || existingProduct.sku}-STD`,
          title: 'Standard',
          price: effectiveBase,
          salePrice: hasSale ? effectiveSale : null,
          stockQuantity: 10,
          imageUrl: primaryImg,
        },
      });
    }

    // 4. Synchronize Inventory Stock if provided
    if (updates.stockQuantity !== undefined) {
      const invStock = parseInt(String(updates.stockQuantity), 10);
      if (!isNaN(invStock)) {
        await prisma.productVariant.updateMany({
          where: { productId: id },
          data: { stockQuantity: invStock },
        });
        const invItem = await prisma.inventoryItem.findFirst({ where: { productId: id } });
        if (invItem) {
          await prisma.inventoryItem.update({
            where: { id: invItem.id },
            data: { quantityAvailable: invStock },
          });
        }
      }
    }

    // 5. Fetch fresh full product
    const fullProduct = await prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { displayOrder: 'asc' } },
        variants: { where: { isActive: true }, orderBy: { price: 'asc' } },
        category: true,
        reviews: { where: { isApproved: true } },
      },
    });

    const totalReviews = fullProduct?.reviews.length || 0;
    const avgRating = totalReviews > 0 ? fullProduct!.reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews : 5.0;
    const primaryImage = fullProduct?.images.find((img) => img.isPrimary)?.url || fullProduct?.images[0]?.url || '';

    const minV = fullProduct?.variants?.[0]?.price || fullProduct?.basePrice || 0;
    const prodSale = fullProduct?.salePrice;
    const hasProdSale = Boolean(prodSale && prodSale < (fullProduct?.basePrice || 0));

    const formattedVariants = (fullProduct?.variants || []).map((v, idx) => {
      const delta = idx === 0 ? 0 : Math.max(0, v.price - minV);
      return {
        ...v,
        price: (fullProduct?.basePrice || 0) + delta,
        salePrice: hasProdSale ? ((prodSale as number) + delta) : null,
      };
    });

    res.json({
      success: true,
      message: 'Product updated and synchronized successfully',
      data: {
        ...fullProduct,
        image: primaryImage,
        variants: formattedVariants,
        rating: parseFloat(avgRating.toFixed(1)),
        reviewCount: totalReviews,
      },
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to update product' });
  }
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  // Soft delete by setting isActive: false to preserve historical orders
  await prisma.product.update({
    where: { id },
    data: { isActive: false },
  });

  res.json({ success: true, message: 'Product archived successfully' });
};
