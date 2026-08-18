const db = require('../config/database');

function generateOrderNumber() {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${dateStr}-${randomSuffix}`;
}

function createOrder(req, res) {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      paymentMethod,
      items,
      discount = 0
    } = req.body;

    if (!customerName || !customerEmail || !shippingAddress || !city || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide all required shipping and item details' });
    }

    // Calculate subtotal from products in DB for security
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const prod = db.prepare('SELECT id, name, price, image, stock FROM products WHERE id = ?').get(item.id);
      if (!prod) {
        return res.status(400).json({ success: false, message: `Product #${item.id} is no longer available` });
      }
      const qty = parseInt(item.quantity) || 1;
      const itemTotal = prod.price * qty;
      subtotal += itemTotal;

      validatedItems.push({
        product_id: prod.id,
        product_name: prod.name,
        product_image: prod.image,
        price: prod.price,
        quantity: qty,
        total: itemTotal
      });
    }

    const shippingFee = subtotal > 150 ? 0 : 15.0; // Free shipping over $150
    const tax = +(subtotal * 0.08).toFixed(2); // 8% sales tax
    const total = +(subtotal + shippingFee + tax - discount).toFixed(2);
    const orderNumber = generateOrderNumber();
    const userId = req.user ? req.user.id : null;

    // Use transaction for atomic insert
    const insertOrderTx = db.transaction(() => {
      const orderStmt = db.prepare(`
        INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_phone,
          shipping_address, city, payment_method, subtotal, shipping_fee, tax, discount, total, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const orderResult = orderStmt.run(
        orderNumber,
        userId,
        customerName.trim(),
        customerEmail.trim(),
        customerPhone ? customerPhone.trim() : null,
        shippingAddress.trim(),
        city.trim(),
        paymentMethod || 'Credit Card',
        subtotal,
        shippingFee,
        tax,
        discount,
        total,
        'Confirmed'
      );

      const orderId = orderResult.lastInsertRowid;

      const itemStmt = db.prepare(`
        INSERT INTO order_items (
          order_id, product_id, product_name, product_image, price, quantity, total
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const vItem of validatedItems) {
        itemStmt.run(
          orderId,
          vItem.product_id,
          vItem.product_name,
          vItem.product_image,
          vItem.price,
          vItem.quantity,
          vItem.total
        );
      }

      return { orderId, orderNumber };
    });

    const result = insertOrderTx();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: {
        orderId: result.orderId,
        orderNumber: result.orderNumber,
        customerName,
        customerEmail,
        shippingAddress,
        city,
        paymentMethod: paymentMethod || 'Credit Card',
        subtotal,
        shippingFee,
        tax,
        discount,
        total,
        status: 'Confirmed',
        items: validatedItems,
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Server error while processing order' });
  }
}

function getUserOrders(req, res) {
  try {
    const userId = req.user.id;
    const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(userId);

    const ordersWithItems = orders.map(order => {
      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
      return {
        ...order,
        items
      };
    });

    res.json({
      success: true,
      orders: ordersWithItems
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve orders' });
  }
}

function getOrderByNumber(req, res) {
  try {
    const { orderNumber } = req.params;
    const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);

    res.json({
      success: true,
      order: {
        ...order,
        items
      }
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve order details' });
  }
}

module.exports = {
  createOrder,
  getUserOrders,
  getOrderByNumber
};
