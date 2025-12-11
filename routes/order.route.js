// routes/order.routes.js
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth.middleware');
const {
  createOrderFromCart,
  getMyOrders,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/order.controller');

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access forbidden' });
    }
    next();
  };
};


router.post('/', authenticate, createOrderFromCart);

router.get('/my-orders', authenticate, getMyOrders);

router.patch('/cancel/:orderId', authenticate, cancelMyOrder);

router.get('/', authenticate, authorize('admin'), getAllOrders);

router.patch('/:orderId/status', authenticate, authorize('admin'), updateOrderStatus);

module.exports = router;
