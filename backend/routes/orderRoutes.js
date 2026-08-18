const express = require('express');
const router = express.Router();
const { createOrder, getUserOrders, getOrderByNumber } = require('../controllers/orderController');
const { authMiddleware, optionalAuth } = require('../middleware/authMiddleware');

router.post('/', optionalAuth, createOrder);
router.get('/my-orders', authMiddleware, getUserOrders);
router.get('/:orderNumber', getOrderByNumber);

module.exports = router;
