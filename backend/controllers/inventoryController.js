import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get all inventory variants with pagination, search, and low-stock filter
export const getInventory = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = {
      status: 'ACTIVE'
    };

    if (status === 'OUT_OF_STOCK') {
      where.stock = 0;
    } else if (status === 'LOW_STOCK') {
      where.stock = { gt: 0, lte: 5 };
    } else if (status === 'IN_STOCK') {
      where.stock = { gt: 5 };
    }

    if (search) {
      where.OR = [
        { sku: { contains: search, mode: 'insensitive' } },
        { product: { name: { contains: search, mode: 'insensitive' } } }
      ];
    }

    const [variants, totalCount] = await prisma.$transaction([
      prisma.productVariant.findMany({
        where,
        skip,
        take,
        include: {
          product: {
            select: {
              name: true,
              sku: true,
              images: {
                where: { isPrimary: true },
                take: 1
              }
            }
          }
        },
        orderBy: [
          { product: { name: 'asc' } },
          { size: 'asc' }
        ]
      }),
      prisma.productVariant.count({ where })
    ]);

    // Format results to include text status
    const formattedVariants = variants.map(v => {
      let stockStatus = 'IN STOCK';
      if (v.stock === 0) {
        stockStatus = 'OUT OF STOCK';
      } else if (v.stock <= 5) {
        stockStatus = 'LOW STOCK';
      }

      return {
        ...v,
        stockStatus,
        productName: v.product.name,
        productSku: v.product.sku,
        primaryImage: v.product.images[0]?.url || null
      };
    });

    return res.json({
      inventory: formattedVariants,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / take)
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// Quick update variant stock
export const updateVariantStock = async (req, res) => {
  try {
    const { variantId } = req.params;
    const { stock } = req.body;
    const adminId = req.admin.id;

    if (stock === undefined || stock === null || isNaN(stock)) {
      return res.status(400).json({ message: 'Stock must be a valid number.' });
    }

    const stockNum = parseInt(stock);
    if (stockNum < 0) {
      return res.status(400).json({ message: 'Stock cannot be negative.' });
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId }
    });

    if (!variant) {
      return res.status(404).json({ message: 'Variant not found.' });
    }

    const updatedVariant = await prisma.$transaction(async (tx) => {
      const updated = await tx.productVariant.update({
        where: { id: variantId },
        data: { stock: stockNum }
      });

      // Log movement
      await tx.inventoryLog.create({
        data: {
          productId: variant.productId,
          variantId,
          previousStock: variant.stock,
          quantityChange: stockNum - variant.stock,
          newStock: stockNum,
          actionType: 'SET',
          reason: 'Manual stock update from Inventory management',
          adminId
        }
      });

      return updated;
    });

    return res.json({
      message: 'Stock updated successfully.',
      variant: updatedVariant
    });
  } catch (error) {
    console.error('Update variant stock error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// Adjust variant stock (SET, ADD, REMOVE)
export const adjustVariantStock = async (req, res) => {
  try {
    const { variantId } = req.params;
    const { actionType, quantity, reason } = req.body;
    const adminId = req.admin.id;

    if (!actionType || quantity === undefined || isNaN(quantity)) {
      return res.status(400).json({ message: 'Action type and quantity are required.' });
    }

    const qty = parseInt(quantity);
    if (qty < 0) {
      return res.status(400).json({ message: 'Quantity cannot be negative. Use actionType REMOVE to subtract.' });
    }

    if (!['SET', 'ADD', 'REMOVE'].includes(actionType)) {
      return res.status(400).json({ message: 'Invalid action type. Must be SET, ADD, or REMOVE.' });
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId }
    });

    if (!variant) {
      return res.status(404).json({ message: 'Variant not found.' });
    }

    let newStock = variant.stock;
    let qtyChange = 0;

    if (actionType === 'SET') {
      newStock = qty;
      qtyChange = qty - variant.stock;
    } else if (actionType === 'ADD') {
      newStock = variant.stock + qty;
      qtyChange = qty;
    } else if (actionType === 'REMOVE') {
      newStock = variant.stock - qty;
      qtyChange = -qty;
    }

    if (newStock < 0) {
      return res.status(400).json({ message: `Cannot remove stock. Transaction would result in negative stock (${newStock}).` });
    }

    const updatedVariant = await prisma.$transaction(async (tx) => {
      const updated = await tx.productVariant.update({
        where: { id: variantId },
        data: { stock: newStock }
      });

      await tx.inventoryLog.create({
        data: {
          productId: variant.productId,
          variantId,
          previousStock: variant.stock,
          quantityChange: qtyChange,
          newStock,
          actionType,
          reason: reason || 'Inventory adjustment',
          adminId
        }
      });

      return updated;
    });

    return res.json({
      message: 'Inventory adjusted successfully.',
      variant: updatedVariant
    });
  } catch (error) {
    console.error('Adjust stock error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET inventory logs
export const getInventoryLogs = async (req, res) => {
  try {
    const { variantId, page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = {};
    if (variantId) {
      where.variantId = variantId;
    }

    const [logs, totalCount] = await prisma.$transaction([
      prisma.inventoryLog.findMany({
        where,
        skip,
        take,
        include: {
          product: { select: { name: true } },
          variant: { select: { color: true, size: true, sku: true } },
          admin: { select: { email: true } }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.inventoryLog.count({ where })
    ]);

    return res.json({
      logs,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / take)
    });
  } catch (error) {
    console.error('Get inventory logs error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
