const express = require('express');
const router = express.Router();
const { getOrders, getOrderById, createOrder, updateOrderStatus, getMyOrders } = require('../controllers/orderController');
const { protect, admin, optionalAuth } = require('../middleware/auth');

router.route('/myorders')
  .get(protect, getMyOrders);

router.route('/')
  .post(optionalAuth, createOrder)
  .get(protect, admin, getOrders);

router.route('/:id')
  .get(protect, admin, getOrderById);

router.route('/:id/status')
  .put(protect, admin, updateOrderStatus);

module.exports = router;
