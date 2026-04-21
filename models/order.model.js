const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
  },
  price_at_purchase: {
    type: Number,
    required: true,
    min: 0,
    immutable: true
  },
});

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  total_price: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      message: 'Invalid order status'
    },
    default: 'pending',
  },
  items: [orderItemSchema],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// 🔥 Indexes
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

// 🔥 Calculate total price
orderSchema.pre('save', function (next) {
  if (!this.items || this.items.length === 0) {
    this.total_price = 0;
    return next();
  }

  this.total_price = this.items.reduce((total, item) => {
    return total + (item.quantity * item.price_at_purchase);
  }, 0);

  next();
});

// 🔥 Populate
orderSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'items.product',
    select: 'name price image'
  }).populate({
    path: 'user',
    select: 'name email'
  });

  next();
});

// 🔥 Virtual
orderSchema.virtual('totalItems').get(function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

module.exports = mongoose.model('Order', orderSchema);