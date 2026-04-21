const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  image: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: 0,
    set: v => Math.round(v * 100) / 100
  },
  stock_quantity: {
    type: Number,
    required: [true, 'Product stock quantity is required'],
    min: 0,
    default: 0,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId, // مرجع لنموذج Category
    ref: 'Category',
    required: [true, 'Product category is required'],
  },
  // حقول إضافية منطقية (ليست في المخطط ولكن ضرورية لمشروع حقيقي)
  // size: { type: String },
  // color: { type: String },
}, {
  timestamps: true,
});

const Product = mongoose.model('Product', productSchema);
module.exports = Product;