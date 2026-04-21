const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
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
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  items: {
    type: [cartItemSchema],
    default: []
  },
}, {
  timestamps: true,
});

// ===============================
// منع تكرار المنتجات في السلة
// ===============================
cartSchema.pre('save', function () {
  const products = this.items.map(item => item.product.toString());
  const uniqueProducts = new Set(products);

  if (products.length !== uniqueProducts.size) {
    throw new Error('Duplicate products in cart are not allowed');
  }
});

// ===============================
// Populate تلقائي (آمن بدون next)
// ===============================
cartSchema.pre(/^find/, function () {
  this.populate({
    path: 'items.product',
    select: 'name price image stock_quantity'
  });
});

// ===============================
// حساب السعر الكلي
// ===============================
cartSchema.virtual('totalPrice').get(function () {
  return this.items.reduce((total, item) => {
    const price = item.product?.price || 0;
    return total + item.quantity * price;
  }, 0);
});

// ===============================
// تفعيل virtuals
// ===============================
cartSchema.set('toJSON', { virtuals: true });
cartSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Cart', cartSchema);