const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Foods', 'Electronics', 'Clothes', 'Beauty Products', 'Others']
  },
  quantityStock: {
    type: Number,
    required: true,
    min: 0
  },
  mrp: {
    type: Number,
    required: true,
    min: 0
  },
  sellingPrice: {
    type: Number,
    required: true,
    min: 0
  },
  brandName: {
    type: String,
    required: true,
    trim: true
  },
  images: [{
    url: String,
    publicId: String
  }],
  exchangeEligible: {
    type: String,
    enum: ['Yes', 'No'],
    default: 'Yes'
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);