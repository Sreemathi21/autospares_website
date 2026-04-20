const prisma = require('../config/db');

const getOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        orderItems: { include: { product: true } }
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        orderItems: { include: { product: true } }
      }
    });
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ error: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      customerAddress,
      orderItems, // [{ productId, quantity, price }]
      totalAmount,
      stripePaymentId
    } = req.body;

    // Check stock before creating order
    for (const item of orderItems) {
      const product = await prisma.product.findUnique({ where: { id: item.productId }});
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({ error: `Not enough stock for product ${product?.name || item.productId}` });
      }
    }

    // Use transaction for order creation and stock updates
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          customerName,
          customerEmail,
          customerPhone,
          customerAddress,
          totalAmount,
          userId: req.user ? req.user.id : null,
          status: 'PAID', // Assuming paid via stripe checkout flow
          stripePaymentId,
          orderItems: {
            create: orderItems.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price
            }))
          }
        }
      });

      for (const item of orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });

        await tx.inventoryLog.create({
          data: {
            productId: item.productId,
            type: 'SUBTRACT',
            quantity: item.quantity,
            reason: `Order placed: ${newOrder.id}`
          }
        });
      }

      return newOrder;
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status }
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: {
        orderItems: { include: { product: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getOrders, getOrderById, createOrder, updateOrderStatus, getMyOrders };
