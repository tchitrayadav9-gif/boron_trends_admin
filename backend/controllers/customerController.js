import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get list of customers with search and aggregated order metrics
export const getCustomers = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = {
      status: 'ACTIVE'
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { mobileNumber: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [users, totalCount] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        skip,
        take,
        include: {
          orders: {
            where: { status: 'DELIVERED' },
            select: { finalTotal: true }
          },
          _count: {
            select: { orders: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where })
    ]);

    // Format customers to calculate total spending
    const formattedCustomers = users.map(user => {
      const totalSpending = user.orders.reduce((acc, curr) => acc + parseFloat(curr.finalTotal), 0);
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        mobileNumber: user.mobileNumber,
        status: user.status,
        createdAt: user.createdAt,
        totalOrders: user._count.orders,
        totalSpending
      };
    });

    return res.json({
      customers: formattedCustomers,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / take)
    });
  } catch (error) {
    console.error('Get customers error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// Get single customer details with order history and address lists
export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await prisma.user.findUnique({
      where: { id },
      include: {
        addresses: true,
        orders: {
          orderBy: { createdAt: 'desc' },
          include: {
            items: true
          }
        }
      }
    });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    // Calculate metrics
    const deliveredOrders = customer.orders.filter(o => o.status === 'DELIVERED');
    const totalSpending = deliveredOrders.reduce((acc, curr) => acc + parseFloat(curr.finalTotal), 0);
    const cancelledCount = customer.orders.filter(o => o.status === 'CANCELLED' || o.status === 'REJECTED').length;

    return res.json({
      profile: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        mobileNumber: customer.mobileNumber,
        status: customer.status,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt
      },
      addresses: customer.addresses,
      orders: customer.orders,
      metrics: {
        totalOrders: customer.orders.length,
        deliveredOrdersCount: deliveredOrders.length,
        cancelledOrdersCount: cancelledCount,
        totalSpending
      }
    });
  } catch (error) {
    console.error('Get customer by ID error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
