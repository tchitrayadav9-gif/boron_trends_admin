import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getSummary = async (req, res) => {
  try {
    // 1. Fetch total counts
    const totalOrders = await prisma.order.count();
    
    // Split orders count by status
    const statusCounts = await prisma.order.groupBy({
      by: ['status'],
      _count: {
        _all: true
      }
    });

    const statusMap = {
      PENDING_WHATSAPP_CONFIRMATION: 0,
      CONFIRMED: 0,
      PROCESSING: 0,
      PACKED: 0,
      SHIPPED: 0,
      OUT_FOR_DELIVERY: 0,
      DELIVERED: 0,
      REJECTED: 0,
      CANCELLED: 0
    };

    statusCounts.forEach(item => {
      statusMap[item.status] = item._count._all;
    });

    // 2. Fetch total revenue (status = DELIVERED)
    const revenueSum = await prisma.order.aggregate({
      where: { status: 'DELIVERED' },
      _sum: {
        finalTotal: true
      }
    });
    const totalRevenue = revenueSum._sum.finalTotal ? parseFloat(revenueSum._sum.finalTotal) : 0;

    // Today's revenue
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const todayRevenueSum = await prisma.order.aggregate({
      where: {
        status: 'DELIVERED',
        updatedAt: {
          gte: startOfToday,
          lte: endOfToday
        }
      },
      _sum: {
        finalTotal: true
      }
    });
    const todayRevenue = todayRevenueSum._sum.finalTotal ? parseFloat(todayRevenueSum._sum.finalTotal) : 0;

    // 3. Fetch product counts and low stock
    const totalProducts = await prisma.product.count({
      where: { status: { not: 'INACTIVE' } }
    });
    
    // Out of stock and Low Stock variants count
    // Low stock threshold default = 5
    const outOfStockCount = await prisma.productVariant.count({
      where: { stock: 0, status: 'ACTIVE' }
    });
    
    const lowStockCount = await prisma.productVariant.count({
      where: {
        stock: {
          gt: 0,
          lte: 5
        },
        status: 'ACTIVE'
      }
    });

    // 4. Total Customers
    const totalCustomers = await prisma.user.count({
      where: { status: 'ACTIVE' }
    });

    return res.json({
      totalOrders,
      statusCounts: statusMap,
      totalRevenue,
      todayRevenue,
      totalCustomers,
      totalProducts,
      lowStockProducts: lowStockCount,
      outOfStockProducts: outOfStockCount
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

export const getRecentOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                images: {
                  where: { isPrimary: true },
                  take: 1
                }
              }
            }
          }
        }
      }
    });
    return res.json(orders);
  } catch (error) {
    console.error('Recent orders error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

export const getLowStock = async (req, res) => {
  try {
    const lowStockVariants = await prisma.productVariant.findMany({
      where: {
        stock: {
          lte: 5
        },
        status: 'ACTIVE'
      },
      include: {
        product: {
          select: {
            name: true,
            images: {
              where: { isPrimary: true },
              take: 1
            }
          }
        }
      },
      orderBy: { stock: 'asc' }
    });
    return res.json(lowStockVariants);
  } catch (error) {
    console.error('Low stock fetch error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
