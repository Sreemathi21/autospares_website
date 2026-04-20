const prisma = require('../config/db');

const getDashboardStats = async (req, res) => {
  try {
    const totalProducts = await prisma.product.count();
    
    // Low stock products
    const lowStockProducts = await prisma.product.findMany({
      where: { stock: { lt: 5 } },
      take: 10
    });

    const totalOrders = await prisma.order.count();
    
    const orders = await prisma.order.findMany({
      select: { totalAmount: true }
    });
    const totalSales = orders.reduce((acc, curr) => acc + curr.totalAmount, 0);

    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { orderItems: true }
    });

    res.json({
      totalProducts,
      lowStockProducts,
      totalOrders,
      totalSales,
      recentOrders
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getDashboardStats };
