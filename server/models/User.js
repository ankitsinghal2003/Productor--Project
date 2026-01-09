const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: false, 
    unique: true,
    sparse: true, 
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true,
    unique: true,
    sparse: true
  },
  name: {
    type: String,
    trim: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// Ensure we always have at least an email or a phone
userSchema.pre('validate', function () {
  if (!this.email && !this.phone) {
    // Throwing here works with promise-based validate/save flows
    throw new Error('Email or phone is required');
  }
});

module.exports = mongoose.model('User', userSchema);