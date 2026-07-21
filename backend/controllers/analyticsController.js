import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET Order Analytics
export const getOrderAnalytics = async (req, res) => {
  try {
    const totalOrders = await prisma.order.count();
    
    // Status counts
    const statusCounts = await prisma.order.groupBy({
      by: ['status'],
      _count: { _all: true }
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

    const deliveredCount = statusMap['DELIVERED'] || 0;
    const cancelledCount = statusMap['CANCELLED'] || 0;
    const rejectedCount = statusMap['REJECTED'] || 0;
    const totalCancelledOrRejected = cancelledCount + rejectedCount;

    const cancellationRate = totalOrders > 0 ? (totalCancelledOrRejected / totalOrders) * 100 : 0;
    const deliveryCompletionRate = totalOrders > 0 ? (deliveredCount / totalOrders) * 100 : 0;

    // Average order value (delivered)
    const avgSum = await prisma.order.aggregate({
      where: { status: 'DELIVERED' },
      _avg: { finalTotal: true }
    });

    const averageOrderValue = avgSum._avg.finalTotal ? parseFloat(avgSum._avg.finalTotal) : 0;

    // Orders by date (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const ordersByDayRaw = await prisma.order.findMany({
      where: {
        createdAt: { gte: thirtyDaysAgo }
      },
      select: {
        createdAt: true,
        finalTotal: true,
        status: true
      }
    });

    const dailyMap = {};
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split('T')[0];
      dailyMap[dateString] = { count: 0, revenue: 0 };
    }

    ordersByDayRaw.forEach(order => {
      const dateString = order.createdAt.toISOString().split('T')[0];
      if (dailyMap[dateString] !== undefined) {
        dailyMap[dateString].count += 1;
        if (order.status === 'DELIVERED') {
          dailyMap[dateString].revenue += parseFloat(order.finalTotal);
        }
      }
    });

    const dailyStats = Object.keys(dailyMap).map(date => ({
      date,
      count: dailyMap[date].count,
      revenue: dailyMap[date].revenue
    })).reverse();

    return res.json({
      totalOrders,
      statusCounts: statusMap,
      cancellationRate,
      deliveryCompletionRate,
      averageOrderValue,
      dailyStats
    });
  } catch (error) {
    console.error('Order analytics error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET Revenue Analytics
export const getRevenueAnalytics = async (req, res) => {
  try {
    const { range = '30days' } = req.query;
    
    let gteDate = new Date();
    if (range === '7days') {
      gteDate.setDate(gteDate.getDate() - 7);
    } else if (range === '30days') {
      gteDate.setDate(gteDate.getDate() - 30);
    } else if (range === 'thismonth') {
      gteDate = new Date(gteDate.getFullYear(), gteDate.getMonth(), 1);
    } else if (range === 'thisyear') {
      gteDate = new Date(gteDate.getFullYear(), 0, 1);
    } else {
      gteDate.setDate(gteDate.getDate() - 30);
    }

    const deliveredOrders = await prisma.order.findMany({
      where: {
        status: 'DELIVERED',
        createdAt: { gte: gteDate }
      },
      select: {
        createdAt: true,
        finalTotal: true
      },
      orderBy: { createdAt: 'asc' }
    });

    const revenueMap = {};
    
    if (range === 'thisyear') {
      deliveredOrders.forEach(o => {
        const month = o.createdAt.toLocaleString('default', { month: 'short' });
        revenueMap[month] = (revenueMap[month] || 0) + parseFloat(o.finalTotal);
      });
    } else {
      deliveredOrders.forEach(o => {
        const dateStr = o.createdAt.toISOString().split('T')[0];
        revenueMap[dateStr] = (revenueMap[dateStr] || 0) + parseFloat(o.finalTotal);
      });
    }

    const revenueData = Object.keys(revenueMap).map(key => ({
      label: key,
      revenue: revenueMap[key]
    }));

    // Summary cards
    const totalDeliveredSum = await prisma.order.aggregate({
      where: { status: 'DELIVERED' },
      _sum: { finalTotal: true }
    });
    const totalDeliveredRevenue = totalDeliveredSum._sum.finalTotal ? parseFloat(totalDeliveredSum._sum.finalTotal) : 0;

    const startOfToday = new Date();
    startOfToday.setHours(0,0,0,0);
    const todaySum = await prisma.order.aggregate({
      where: { status: 'DELIVERED', createdAt: { gte: startOfToday } },
      _sum: { finalTotal: true }
    });
    const todayRevenue = todaySum._sum.finalTotal ? parseFloat(todaySum._sum.finalTotal) : 0;

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0,0,0,0);
    const weekSum = await prisma.order.aggregate({
      where: { status: 'DELIVERED', createdAt: { gte: startOfWeek } },
      _sum: { finalTotal: true }
    });
    const weeklyRevenue = weekSum._sum.finalTotal ? parseFloat(weekSum._sum.finalTotal) : 0;

    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const monthSum = await prisma.order.aggregate({
      where: { status: 'DELIVERED', createdAt: { gte: startOfMonth } },
      _sum: { finalTotal: true }
    });
    const monthlyRevenue = monthSum._sum.finalTotal ? parseFloat(monthSum._sum.finalTotal) : 0;

    return res.json({
      totalDeliveredRevenue,
      todayRevenue,
      weeklyRevenue,
      monthlyRevenue,
      chartData: revenueData
    });
  } catch (error) {
    console.error('Revenue analytics error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET Product Analytics
export const getProductAnalytics = async (req, res) => {
  try {
    const deliveredItems = await prisma.orderItem.findMany({
      where: {
        order: { status: 'DELIVERED' }
      },
      select: {
        productId: true,
        productName: true,
        productSku: true,
        quantity: true,
        lineTotal: true
      }
    });

    const productMap = {};
    deliveredItems.forEach(item => {
      if (!productMap[item.productId]) {
        productMap[item.productId] = {
          productId: item.productId,
          name: item.productName,
          sku: item.productSku,
          unitsSold: 0,
          revenue: 0
        };
      }
      productMap[item.productId].unitsSold += item.quantity;
      productMap[item.productId].revenue += parseFloat(item.lineTotal);
    });

    const sortedProducts = Object.values(productMap)
      .sort((a, b) => b.unitsSold - a.unitsSold);

    const bestSellers = sortedProducts.slice(0, 5);

    const categoriesContributionRaw = await prisma.product.findMany({
      where: {
        orderItems: {
          some: { order: { status: 'DELIVERED' } }
        }
      },
      select: {
        categoryId: true,
        category: { select: { name: true } },
        orderItems: {
          where: { order: { status: 'DELIVERED' } },
          select: { lineTotal: true }
        }
      }
    });

    const categoryMap = {};
    categoriesContributionRaw.forEach(p => {
      const catId = p.categoryId;
      const catName = p.category.name;
      const revenue = p.orderItems.reduce((acc, curr) => acc + parseFloat(curr.lineTotal), 0);

      if (!categoryMap[catId]) {
        categoryMap[catId] = { name: catName, value: 0 };
      }
      categoryMap[catId].value += revenue;
    });

    const categoryContribution = Object.values(categoryMap);

    return res.json({
      bestSellers,
      categoryContribution,
      totalProductCount: await prisma.product.count({ where: { status: 'ACTIVE' } })
    });
  } catch (error) {
    console.error('Product analytics error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET Location Analytics
export const getLocationAnalytics = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { status: 'DELIVERED' },
      select: {
        customerCity: true,
        customerDistrict: true,
        customerState: true,
        finalTotal: true
      }
    });

    const locationMap = {};

    orders.forEach(o => {
      const city = o.customerCity ? o.customerCity.trim() : 'Unknown';
      const district = o.customerDistrict ? o.customerDistrict.trim() : 'Unknown';
      const state = o.customerState ? o.customerState.trim() : 'Unknown';
      
      const key = `${city}, ${district}`;

      if (!locationMap[key]) {
        locationMap[key] = {
          city,
          district,
          state,
          ordersCount: 0,
          revenue: 0
        };
      }
      locationMap[key].ordersCount += 1;
      locationMap[key].revenue += parseFloat(o.finalTotal);
    });

    const locationData = Object.values(locationMap)
      .sort((a, b) => b.revenue - a.revenue);

    return res.json(locationData);
  } catch (error) {
    console.error('Location analytics error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
