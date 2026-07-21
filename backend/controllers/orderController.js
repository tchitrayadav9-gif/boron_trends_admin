import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get list of orders with filters and search
export const getOrders = async (req, res) => {
  try {
    const { 
      status, 
      city, 
      district, 
      state, 
      startDate, 
      endDate, 
      search, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build query conditions
    const where = {};

    if (status) {
      where.status = status;
    }

    if (city) {
      where.customerCity = { contains: city, mode: 'insensitive' };
    }
    if (district) {
      where.customerDistrict = { contains: district, mode: 'insensitive' };
    }
    if (state) {
      where.customerState = { contains: state, mode: 'insensitive' };
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerMobile: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Sorting
    const orderBy = {};
    if (sortBy === 'finalTotal') {
      orderBy.finalTotal = sortOrder;
    } else {
      orderBy.createdAt = sortOrder;
    }

    // Execute queries
    const [orders, totalCount] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          items: true
        }
      }),
      prisma.order.count({ where })
    ]);

    return res.json({
      orders,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / take)
    });
  } catch (error) {
    console.error('Get orders error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// Get single order by ID with timeline history and item details
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: {
                sku: true,
                images: {
                  where: { isPrimary: true },
                  take: 1
                }
              }
            }
          }
        },
        statusHistory: {
          include: {
            admin: {
              select: {
                email: true,
                role: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    return res.json(order);
  } catch (error) {
    console.error('Get order by ID error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// ACCEPT ORDER: CONFIRMED
export const acceptOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.admin.id;

    // Validate order exists and is in correct state
    const order = await prisma.order.findUnique({
      where: { id }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (order.status !== 'PENDING_WHATSAPP_CONFIRMATION') {
      return res.status(400).json({ 
        message: `Order cannot be accepted. Current status is ${order.status}` 
      });
    }

    // Update using transaction
    const updatedOrder = await prisma.$transaction(async (tx) => {
      // 1. Update order status
      const updated = await tx.order.update({
        where: { id },
        data: {
          status: 'CONFIRMED'
        }
      });

      // 2. Create history entry
      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          previousStatus: 'PENDING_WHATSAPP_CONFIRMATION',
          newStatus: 'CONFIRMED',
          changedByAdminId: adminId,
          reason: 'Order accepted by administrator.'
        }
      });

      return updated;
    });

    return res.json({
      message: `Order ${order.orderNumber} accepted successfully.`,
      order: updatedOrder
    });
  } catch (error) {
    console.error('Accept order error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// REJECT ORDER
export const rejectOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = req.admin.id;

    if (!reason) {
      return res.status(400).json({ message: 'Rejection reason is required.' });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Only pending/unconfirmed orders can be rejected
    if (order.status !== 'PENDING_WHATSAPP_CONFIRMATION' && order.status !== 'CONFIRMED') {
      return res.status(400).json({ 
        message: `Order in status '${order.status}' cannot be rejected.` 
      });
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      // 1. Update order details
      const updated = await tx.order.update({
        where: { id },
        data: {
          status: 'REJECTED',
          rejectedAt: new Date(),
          rejectionReason: reason
        }
      });

      // 2. Restore stock for each item
      for (const item of order.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId }
        });

        if (variant) {
          const newStock = variant.stock + item.quantity;
          
          // Update variant stock
          await tx.productVariant.update({
            where: { id: variant.id },
            data: { stock: newStock }
          });

          // Log inventory movement
          await tx.inventoryLog.create({
            data: {
              productId: item.productId,
              variantId: item.variantId,
              previousStock: variant.stock,
              quantityChange: item.quantity,
              newStock,
              actionType: 'ADD',
              reason: `Order ${order.orderNumber} Rejected. Restoring stock. Reason: ${reason}`,
              adminId
            }
          });
        }
      }

      // 3. Write status history
      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          previousStatus: order.status,
          newStatus: 'REJECTED',
          changedByAdminId: adminId,
          reason: `Rejected: ${reason}`
        }
      });

      return updated;
    });

    return res.json({
      message: `Order ${order.orderNumber} has been rejected. Stock restored.`,
      order: updatedOrder
    });
  } catch (error) {
    console.error('Reject order error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// CANCEL ORDER
export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = req.admin.id;

    if (!reason) {
      return res.status(400).json({ message: 'Cancellation reason is required.' });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Delivered or already cancelled/rejected orders cannot be cancelled
    if (['DELIVERED', 'CANCELLED', 'REJECTED'].includes(order.status)) {
      return res.status(400).json({ 
        message: `Order in status '${order.status}' cannot be cancelled.` 
      });
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      // 1. Update order details
      const updated = await tx.order.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancelledBy: 'ADMIN',
          cancellationReason: reason
        }
      });

      // 2. Restore stock for each item
      for (const item of order.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId }
        });

        if (variant) {
          const newStock = variant.stock + item.quantity;

          // Update variant stock
          await tx.productVariant.update({
            where: { id: variant.id },
            data: { stock: newStock }
          });

          // Log inventory movement
          await tx.inventoryLog.create({
            data: {
              productId: item.productId,
              variantId: item.variantId,
              previousStock: variant.stock,
              quantityChange: item.quantity,
              newStock,
              actionType: 'ADD',
              reason: `Order ${order.orderNumber} Cancelled by Admin. Restoring stock. Reason: ${reason}`,
              adminId
            }
          });
        }
      }

      // 3. Write status history
      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          previousStatus: order.status,
          newStatus: 'CANCELLED',
          changedByAdminId: adminId,
          reason: `Cancelled: ${reason}`
        }
      });

      return updated;
    });

    return res.json({
      message: `Order ${order.orderNumber} cancelled successfully. Stock restored.`,
      order: updatedOrder
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// UPDATE ORDER STATUS (General Flow)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const adminId = req.admin.id;

    const validStatuses = [
      'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid target status: ${status}` });
    }

    const order = await prisma.order.findUnique({
      where: { id }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Block logic checks
    if (order.status === 'DELIVERED') {
      return res.status(400).json({ message: 'Delivered orders cannot have status changes.' });
    }
    if (order.status === 'CANCELLED' || order.status === 'REJECTED') {
      return res.status(400).json({ message: `Cannot update a ${order.status.toLowerCase()} order.` });
    }

    // Validate state flow order
    const statusPriority = {
      PENDING_WHATSAPP_CONFIRMATION: 0,
      CONFIRMED: 1,
      PROCESSING: 2,
      PACKED: 3,
      SHIPPED: 4,
      OUT_FOR_DELIVERY: 5,
      DELIVERED: 6
    };

    if (statusPriority[status] < statusPriority[order.status]) {
      return res.status(400).json({ 
        message: `Invalid transition from ${order.status} backwards to ${status}.` 
      });
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id },
        data: { status }
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          previousStatus: order.status,
          newStatus: status,
          changedByAdminId: adminId,
          reason: `Status updated to ${status.toLowerCase().replace(/_/g, ' ')}.`
        }
      });

      return updated;
    });

    return res.json({
      message: `Status of order ${order.orderNumber} changed to ${status}.`,
      order: updatedOrder
    });
  } catch (error) {
    console.error('Update status error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
