
const Order = require('../models/order.model');
const Cart = require('../models/cart.model');
const Product = require('../models/products.models');
const User = require('../models/users.models');



exports.createOrderFromCart = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    
    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart || !cart.items.length) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

  
    const {
      customerName,    
      phoneNumber,     
      shippingAddress, 
    } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    const finalName = customerName || user.username;
    const finalPhone = phoneNumber || user.phoneNumber;

    
    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);
      if (!product || product.isDeleted || !product.isActivated) {
        return res.status(400).json({
          message: `Product not available: ${item.product.name}`,
        });
      }

      if (product.stock === 0) {
        return res.status(400).json({
          message: `Product out of stock: ${product.name}`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Not enough stock for product: ${product.name}. Available: ${product.stock}`,
        });
      }
    }

    
    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);
      product.stock -= item.quantity;
      await product.save();
    }

  
    const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
      price: item.price, 
    }));

    
    const order = await Order.create({
      user: userId,
      customerName: finalName,
      phoneNumber: finalPhone,
      shippingAddress,
      items: orderItems,
      status: 'pending',
    });

    
    cart.items = [];
    cart.cartTotal = 0;
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};



exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.product')
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


exports.cancelMyOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({ _id: orderId, user: req.user._id }).populate('items.product');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    
    if (order.status === 'cancelled') {
      return res.status(400).json({
        message: 'Order is already cancelled',
      });
    }


    if (!['pending', 'preparing'].includes(order.status)) {
      return res.status(400).json({
        message: 'You can only cancel pending or preparing orders',
      });
    }

    for (const item of order.items) {
      const product = await Product.findById(item.product._id);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }

    order.status = 'cancelled';
    order.cancelledBy = 'user';
    order.cancelReason = req.body.cancelReason || null;
    await order.save();

    res.json({ success: true, message: 'Order cancelled', order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};



exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'username email')
      .populate('items.product')
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};



exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const allowedStatuses = ['pending', 'preparing', 'shipping', 'delivered', 'cancelled'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findById(orderId).populate('items.product');
    if (!order) return res.status(404).json({ message: 'Order not found' });


    if (order.status === 'cancelled') {
      return res.status(400).json({ 
        message: 'Cannot modify a cancelled order' 
      });
    }

    
    if (order.status === 'delivered') {
      return res.status(400).json({ 
        message: 'Cannot modify a delivered order' 
      });
    }

    
    if (status === 'cancelled') {
      
      for (const item of order.items) {
        const product = await Product.findById(item.product._id);
        if (product) {
          product.stock += item.quantity;
          await product.save();
        }
      }
      order.cancelledBy = 'admin';
      order.cancelReason = req.body.cancelReason || null;
    }

    order.status = status;
    await order.save();

    res.json({ success: true, message: 'Order status updated', order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
