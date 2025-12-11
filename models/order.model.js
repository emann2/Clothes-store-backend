
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
    },
    total: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    
    customerName: { type: String, required: true },
    phoneNumber: { type: String, required: true },

    
    shippingAddress: {
      type: String,
      required: true,
    },

    items: [orderItemSchema],

    status: {
      type: String,
      enum: ['pending', 'preparing', 'shipping', 'delivered', 'cancelled'],
      default: 'pending',
    },

    orderTotal: {
      type: Number,
      default: 0,
    },

    cancelledBy: {
      type: String,
      enum: ['user', 'admin', null],
      default: null,
    },
    cancelReason: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

orderSchema.pre('save', function (next) {
  this.items.forEach((item) => {
    item.total = item.quantity * item.price;
  });
  this.orderTotal = this.items.reduce((acc, item) => acc + item.total, 0);
  next();
});

module.exports = mongoose.model('Order', orderSchema);
